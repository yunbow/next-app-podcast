import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { logger } from "@/lib/logger";
import { registerSchema } from "@/features/auth/schema";
import { checkRateLimit, getClientIp } from "@/lib/api/rate-limit";

function generateUsername(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let suffix = "";
  for (let i = 0; i < 10; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `user_${suffix}`;
}

async function generateUniqueUsername(): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const username = generateUsername();
    const existing = await prisma.user.findUnique({ where: { username } });
    if (!existing) return username;
  }
  return `user_${Date.now()}`;
}

export async function POST(request: NextRequest) {
  // Auth-specific rate limit: stricter than the global API limit
  const ip = getClientIp(request);
  const { success } = await checkRateLimit(ip, {
    maxRequests: 10,
    prefix: "ratelimit:auth:register",
  });
  if (!success) {
    return NextResponse.json(
      { error: "リクエストが多すぎます。しばらく待ってから再試行してください。" },
      { status: 429 },
    );
  }

  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);
    const { name, email, password } = validatedData;

    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: "このメールアドレスは既に登録されています" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const username = await generateUniqueUsername();

    await prisma.user.create({
      data: {
        username,
        name,
        email,
        password: hashedPassword,
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues?.[0]?.message || "入力内容に誤りがあります" },
        { status: 400 },
      );
    }

    logger.error({ error }, "Registration failed");
    return NextResponse.json({ error: "登録に失敗しました" }, { status: 500 });
  }
}
