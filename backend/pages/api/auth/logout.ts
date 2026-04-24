// pages/api/logout.ts
import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { serialize } from "cookie";
import { prisma } from "../../../lib/prisma";


// ----------------- Prisma setup -----------------

const SESSION_COOKIE = "session";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const token = req.cookies[SESSION_COOKIE];
    if (token) {
      // Delete session from DB
      await prisma.sessions.deleteMany({ where: { token } });
    }

    // Clear the cookie
    res.setHeader(
      "Set-Cookie",
      serialize(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      })
    );

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    await prisma.$disconnect();
  }
}