import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { isValidEmail } from "@/lib/validators";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import { loginLimiter, tryLimit } from "@/lib/ratelimit";
import type { User } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  }
  if (!password) {
    return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  }

  const limit = await tryLimit(loginLimiter, `email:${email}`);
  if (!limit.ok) {
    return NextResponse.json({ error: "Terlalu banyak percobaan, coba lagi nanti" }, { status: 429 });
  }

  const userId = await redis.get<string>(keys.userEmail(email));
  if (!userId) {
    return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  }

  const user = await redis.get<User>(keys.user(userId));
  if (!user) {
    return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
  }

  const token = await createSessionToken({ userId: user.id, email: user.email });
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
}
