import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getSession } from "@/lib/session";
import { getPostById } from "@/lib/posts";
import type { Post, PostStatus } from "@/lib/types";

export const runtime = "nodejs";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const status = body?.status as PostStatus;
  if (status !== "active" && status !== "disabled") {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  const post = await getPostById(params.id);
  if (!post || post.status === "deleted") {
    return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
  }
  if (post.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated: Post = { ...post, status, updatedAt: new Date().toISOString() };
  await redis.set(keys.post(post.id), updated);
  return NextResponse.json({ post: updated });
}
