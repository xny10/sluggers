import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { isValidEmail, isStrongEnoughPassword } from "@/lib/validators";
import { sanitizeTitle } from "@/lib/security";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import { registerLimiter, tryLimit } from "@/lib/ratelimit";
import type { User } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = sanitizeTitle(body?.name ?? "");
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!name) return NextResponse.json({ error: "Nama wajib diisi" }, { status: 400 });
  if (!isValidEmail(email)) return NextResponse.json({ error: "Email tidak valid" }, { status: 400 });
  if (!isStrongEnoughPassword(password)) {
    return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });
  }

  const limit = await tryLimit(registerLimiter, `email:${email}`);
  if (!limit.ok) {
    return NextResponse.json({ error: "Terlalu banyak percobaan, coba lagi nanti" }, { status: 429 });
  }

  const existingId = await redis.get<string>(keys.userEmail(email));
  if (existingId) {
    return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
  }

  const userId = `usr_${nanoid(12)}`;
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: userId,
    email,
    name,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  // setnx for email index to avoid race
  const reserved = await redis.set(keys.userEmail(email), userId, { nx: true });
  if (!reserved) {
    return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
  }

  await redis.set(keys.user(userId), user);

  const token = await createSessionToken({ userId, email });
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
}
