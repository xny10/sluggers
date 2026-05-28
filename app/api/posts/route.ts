import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getSession } from "@/lib/session";
import { isAllowedAffiliateUrl, isValidImageUrl } from "@/lib/validators";
import { sanitizeText, sanitizeTitle } from "@/lib/security";
import { generateUniqueSlug, slugify } from "@/lib/slugify";
import { createPostLimiter, tryLimit } from "@/lib/ratelimit";
import { getUserPosts, getPostStats } from "@/lib/posts";
import type { Post } from "@/lib/types";

export const runtime = "nodejs";

function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await getUserPosts(session.userId);
  const items = await Promise.all(
    posts.map(async (p) => ({ ...p, stats: await getPostStats(p.id) }))
  );
  return NextResponse.json({ posts: items });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = await tryLimit(createPostLimiter, `user:${session.userId}`);
  if (!limit.ok) {
    return NextResponse.json({ error: "Terlalu banyak request, coba lagi nanti" }, { status: 429 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const affiliateUrl = String(body?.affiliateUrl ?? "").trim();
  const title = sanitizeTitle(body?.title ?? "");
  const description = sanitizeText(body?.description ?? "");
  const imageUrl = String(body?.imageUrl ?? "").trim();
  const slugInput = String(body?.slug ?? "").trim();

  if (!isAllowedAffiliateUrl(affiliateUrl)) {
    return NextResponse.json({ error: "Affiliate URL harus dari shopee.co.id, s.shopee.co.id, atau shope.ee" }, { status: 400 });
  }
  if (!title) return NextResponse.json({ error: "Judul wajib diisi" }, { status: 400 });
  if (!isValidImageUrl(imageUrl)) {
    return NextResponse.json({ error: "Image URL harus HTTPS dan diakhiri .jpg/.jpeg/.png/.webp" }, { status: 400 });
  }

  const baseSlug = slugInput ? slugify(slugInput) : "";
  let slug: string;
  if (baseSlug) {
    const taken = await redis.get<string>(keys.postSlug(baseSlug));
    if (taken) {
      return NextResponse.json({ error: "Slug sudah dipakai, ganti yang lain" }, { status: 409 });
    }
    slug = baseSlug;
  } else {
    slug = await generateUniqueSlug(title);
  }

  const id = `post_${nanoid(12)}`;
  const now = new Date().toISOString();
  const post: Post = {
    id,
    userId: session.userId,
    slug,
    affiliateUrl,
    title,
    description,
    imageUrl,
    publicUrl: `${appUrl()}/p/${slug}`,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  // Reserve slug atomically
  const reserved = await redis.set(keys.postSlug(slug), id, { nx: true });
  if (!reserved) {
    return NextResponse.json({ error: "Slug sudah dipakai, ganti yang lain" }, { status: 409 });
  }

  await redis.set(keys.post(id), post);
  await redis.lpush(keys.userPosts(session.userId), id);

  return NextResponse.json({ post });
}
