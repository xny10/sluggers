import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getUserPosts, getPostStats } from "@/lib/posts";

export const runtime = "nodejs";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await getUserPosts(session.userId);
  const totalUserClicks = (await redis.get<number>(keys.userTotalClicks(session.userId))) ?? 0;
  let activeCount = 0;
  let totalClicks = 0;
  let bestPost: { id: string; title: string; clicks: number } | null = null;

  for (const post of posts) {
    if (post.status === "active") activeCount += 1;
    const stats = await getPostStats(post.id);
    totalClicks += stats.clicks;
    if (!bestPost || stats.clicks > bestPost.clicks) {
      bestPost = { id: post.id, title: post.title, clicks: stats.clicks };
    }
  }

  return NextResponse.json({
    totalPosts: posts.length,
    activePosts: activeCount,
    totalClicks,
    totalUserClicks,
    bestPost,
  });
}
