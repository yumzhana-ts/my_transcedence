// pages/api/auth/me.ts
import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prisma } from "../../../lib/prisma";
import { requireAuth } from "../../../lib/auth"; // твоя функция авторизации

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse
  ) {
	if (req.method !== "GET") {
	  return res.status(405).end();
	}
  
	const authUser = await requireAuth(req, res);
	if (!authUser) return;
  
	const user = await prisma.users.findUnique({
	  where: { id: authUser.id },
	  select: {
		id: true,
		username: true,
		email: true,
		role: true,
		created_at: true,
	  },
	});
  
	if (!user) {
	  return res.status(404).json({ error: "User not found" });
	}
  
	return res.status(200).json(user);
  }