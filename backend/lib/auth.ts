import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "./prisma";

/*import type { NextApiRequest, NextApiResponse } from "next";

export function requireApiKey(req: NextApiRequest, res: NextApiResponse) {
  const key = req.headers["x-api-key"];
  if (key !== process.env.API_KEY) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}*/

export async function requireAuth(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies.session;

  if (!token) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }

  const session = await prisma.sessions.findFirst({
    where: {
      token,
      expires_at: { gt: new Date() }, // только активные сессии
    },
    include: { users: true }, // имя relation в модели
  });

  if (!session) {
    res.status(401).json({ error: "Invalid or expired session" });
    return null;
  }

  return session.users; // вернёт объект пользователя
}