// pages/api/auth/[id].ts
import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prisma } from "../../../lib/prisma";
import { requireAuth } from "../../../lib/auth"; // твоя функция авторизации


export default async function handler(req: NextApiRequest, res: NextApiResponse) 
{
  if (req.method !== "PUT" && req.method !== "DELETE") {
    return res.status(405).end();
  }

  // 1️⃣ Авторизация
  const authUser = await requireAuth(req, res);
  if (!authUser) return;

  // 2️⃣ Определяем, кого меняем
  const param = req.query.id;
  let targetUserId: number;

  if (param === "me") {
    targetUserId = authUser.id;
  } else {
    targetUserId = Number(param);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ error: "Invalid user id" });
    }

    // 3️⃣ Если меняем не себя — только admin
    if (authUser.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
  }

  try {
    if (req.method === "PUT") {
      const { username, email, role } = req.body;
    
      if (!username || !email) {
        return res.status(400).json({ error: "username and email are required" });
      }
    
      const existingUser = await prisma.users.findUnique({
        where: { id: targetUserId },
      });
      if (!existingUser) {
        return res.status(404).json({ error: "User not found" });
      }
    
      const duplicate = await prisma.users.findFirst({
        where: {
          OR: [{ username }, { email }],
          NOT: { id: targetUserId },
        },
      });
      if (duplicate) {
        return res.status(409).json({ error: "Email or username already in use" });
      }
    
      // ✅ ВОТ ТУТ главное
      const data: any = {
        username,
        email,
      };
    
      if (authUser.role === "admin" && role !== undefined) {
        data.role = role;
      }
    
      const updatedUser = await prisma.users.update({
        where: { id: targetUserId },
        data,
      });
    
      return res.status(200).json({
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
      });
    }

    if (req.method === "DELETE") {
      const existingUser = await prisma.users.findUnique({
        where: { id: targetUserId },
      });
      if (!existingUser) {
        return res.status(404).json({ error: "User not found" });
      }

      await prisma.users.delete({ where: { id: targetUserId } });
      return res.status(204).end();
    }

    return res.status(405).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    await prisma.$disconnect();
  }
}