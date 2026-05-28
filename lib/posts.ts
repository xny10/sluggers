import { redis } from "./redis";
import { keys } from "./keys";
import type { Post } from "./types";

export async function getPostById(id: string): Promise<Post | null> {
  if (!id) return null;
  const post = await redis.get<Post>(keys.post(id));
  return post ?? null;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (!slug) return null;
  const id = await redis.get<string>(keys.postSlug(slug));
  if (!id) return null;
  return await getPostById(id);
}

export async function getUserPosts(userId: string): Promise<Post[]> {
  const ids = (await redis.lrange<string>(keys.userPosts(userId), 0, -1)) || [];
  if (ids.length === 0) return [];
  const items = await Promise.all(ids.map((id) => getPostById(id)));
  return items.filter((p): p is Post => !!p && p.status !== "deleted");
}

export async function getPostStats(postId: string) {
  const [clicks, crawlerViews] = await Promise.all([
    redis.get<number>(keys.postClicks(postId)),
    redis.get<number>(keys.postCrawlerViews(postId)),
  ]);
  return {
    clicks: clicks ?? 0,
    crawlerViews: crawlerViews ?? 0,
  };
}
