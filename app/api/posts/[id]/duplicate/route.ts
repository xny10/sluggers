import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getSession } from "@/lib/session";
import { generateUniqueSlug } from "@/lib/slugify";
import { getPostById } from "@/lib/posts";
import type { Post } from "@/lib/types";

export const runtime = "nodejs";

function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const original = await getPostById(params.id);
  if (!original || original.status === "deleted") {
    return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
  }
  if (original.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const slug = await generateUniqueSlug(original.title);
  const id = `post_${nanoid(12)}`;
  const now = new Date().toISOString();
  const copy: Post = {
    ...original,
    id,
    slug,
    publicUrl: `${appUrl()}/p/${slug}`,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const reserved = await redis.set(keys.postSlug(slug), id, { nx: true });
  if (!reserved) {
    return NextResponse.json({ error: "Gagal generate slug, coba lagi" }, { status: 500 });
  }
  await redis.set(keys.post(id), copy);
  await redis.lpush(keys.userPosts(session.userId), id);
  return NextResponse.json({ post: copy });
}
