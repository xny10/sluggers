import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getPostById, getPostStats } from "@/lib/posts";
import type { ClickEvent } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await getPostById(params.id);
  if (!post || post.status === "deleted") {
    return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 });
  }
  if (post.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const stats = await getPostStats(post.id);
  const eventIds = (await redis.lrange<string>(keys.postEvents(post.id), 0, 49)) || [];
  const events = (await Promise.all(eventIds.map((id) => redis.get<ClickEvent>(keys.event(id))))).filter(
    (e): e is ClickEvent => !!e
  );

  return NextResponse.json({ post, stats, events });
}
