// pages/api/users.ts
import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prisma } from "../../../lib/prisma";
import { requireAuth } from "../../../lib/auth"; // твоя функция авторизации

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Только GET метод разрешён
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Проверка авторизации
    const user = await requireAuth(req, res);
    if (!user) return; // requireAuth уже отправит ответ 401, если не авторизован

    // Проверка роли
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const users = await prisma.users.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,        // ← added role
        created_at: true,
      },
    });

    return res.status(200).json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    await prisma.$disconnect();
  }
}