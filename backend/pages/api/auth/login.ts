import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { serialize } from "cookie";
import { prisma } from "../../../lib/prisma";
import { logger } from "../../../lib/logger";


// ----------------- Rate limiter -----------------
type RateEntry = { count: number; resetAt: number };
const WINDOW_MS = 60_000; // 1 minute
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, RateEntry>();

function checkRateLimit(ip: string, email: string): boolean {
  const key = `${ip}:${email}`;
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return false;
  }

  entry.count++;
  return true;
}

function clearRateLimit(ip: string, email: string) {
  attempts.delete(`${ip}:${email}`);
}

// ----------------- Prisma setup -----------------

const SESSION_COOKIE = "session";
const SESSION_TTL_DAYS = 7;
const start = Date.now();
const requestId = randomBytes(8).toString("hex");

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const start = Date.now();
  const requestId = randomBytes(8).toString("hex");

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
    req.socket.remoteAddress ||
    "unknown";

  let statusCode = 200;

  const safeStatus = (code: number) => {
    statusCode = code;
    return res.status(code);
  };

  try {
    if (req.method !== "POST") {
      return safeStatus(405).json({ error: "Method not allowed" });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      logger.info({
        type: "request",
        requestId,
        path: req.url,
        method: req.method,
        email,
        ip,
        status: 400,
        duration: Date.now() - start,
        error: "missing_fields",
      });

      return safeStatus(400).json({ error: "email and password are required" });
    }

    const user = await prisma.users.findUnique({ where: { email } });

    if (!user) {
      logger.info({
        type: "request",
        requestId,
        path: req.url,
        method: req.method,
        email,
        ip,
        status: 401,
        duration: Date.now() - start,
        error: "user_not_found",
      });

      return safeStatus(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      logger.info({
        type: "request",
        requestId,
        path: req.url,
        method: req.method,
        email,
        ip,
        userId: user.id,
        status: 401,
        duration: Date.now() - start,
        error: "wrong_password",
      });

      return safeStatus(401).json({ error: "Invalid credentials" });
    }

    const token = randomBytes(32).toString("hex");

    const expiresAt = new Date(
      Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
    );

    await prisma.sessions.create({
      data: { user_id: user.id, token, expires_at: expiresAt },
    });

    res.setHeader(
      "Set-Cookie",
      serialize(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
      })
    );

    logger.info({
      type: "request",
      requestId,
      path: req.url,
      method: req.method,
      email,
      ip,
      userId: user.id,
      status: 200,
      duration: Date.now() - start,
      result: "success",
    });

    return safeStatus(200).json({ id: user.id });

  } catch (err: any) {
    logger.error({
      type: "request",
      requestId,
      path: req.url,
      method: req.method,
      ip,
      status: 500,
      duration: Date.now() - start,
      error: err.message,
    });

    return safeStatus(500).json({ error: "Internal server error" });
  }
}


/*
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
    req.socket.remoteAddress ||
    "unknown";

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    // ----------------- Rate limiting -----------------
    if (!checkRateLimit(ip, email)) {
      return res.status(429).json({ error: "Too many login attempts. Try again later." });
    }

    // ----------------- Find user -----------------
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // ----------------- Check password -----------------
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // ----------------- Clear rate limit on success -----------------
    clearRateLimit(ip, email);

    // ----------------- Optional: single session per user -----------------
    // await prisma.sessions.deleteMany({ where: { user_id: user.id } });

    // ----------------- Create session -----------------
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

    await prisma.sessions.create({
      data: { user_id: user.id, token, expires_at: expiresAt },
    });

    // ----------------- Set HttpOnly cookie -----------------
    res.setHeader(
      "Set-Cookie",
      serialize(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
      })
    );

    return res.status(200).json({ id: user.id });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  } finally {
    await prisma.$disconnect();
  }
}*/
