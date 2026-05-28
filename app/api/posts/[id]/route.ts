import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getSession } from "@/lib/session";
import { isAllowedAffiliateUrl, isValidImageUrl } from "@/lib/validators";
import { sanitizeText, sanitizeTitle } from "@/lib/security";
import { slugify } from "@/lib/slugify";
import { getPostById, getPostStats } from "@/lib/posts";
import type { Post, PostStatus } from "@/lib/types";

export const runtime = "nodejs";

function appUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

async function authorizeOwn(id: string) {
  const session = await getSession();
  if (!session) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const post = await getPostById(id);
  if (!post || post.status === "deleted") {
    return { error: NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 }) };
  }
  if (post.userId !== session.userId) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session, post };
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const auth = await authorizeOwn(params.id);
  if ("error" in auth) return auth.error;
  const stats = await getPostStats(auth.post.id);
  return NextResponse.json({ post: { ...auth.post, stats } });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await authorizeOwn(params.id);
  if ("error" in auth) return auth.error;
  const post = auth.post;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const next: Post = { ...post };

  if (typeof body.affiliateUrl === "string") {
    const url = body.affiliateUrl.trim();
    if (!isAllowedAffiliateUrl(url)) {
      return NextResponse.json({ error: "Affiliate URL tidak valid" }, { status: 400 });
    }
    next.affiliateUrl = url;
  }
  if (typeof body.title === "string") {
    const t = sanitizeTitle(body.title);
    if (!t) return NextResponse.json({ error: "Judul wajib diisi" }, { status: 400 });
    next.title = t;
  }
  if (typeof body.description === "string") {
    next.description = sanitizeText(body.description);
  }
  if (typeof body.imageUrl === "string") {
    const u = body.imageUrl.trim();
    if (!isValidImageUrl(u)) {
      return NextResponse.json({ error: "Image URL tidak valid" }, { status: 400 });
    }
    next.imageUrl = u;
  }

  if (typeof body.status === "string") {
    const s = body.status as PostStatus;
    if (s === "active" || s === "disabled") {
      next.status = s;
    } else {
      return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
    }
  }

  if (typeof body.slug === "string") {
    const newSlug = slugify(body.slug);
    if (!newSlug) {
      return NextResponse.json({ error: "Slug tidak valid" }, { status: 400 });
    }
    if (newSlug !== post.slug) {
      const existing = await redis.get<string>(keys.postSlug(newSlug));
      if (existing) {
        return NextResponse.json({ error: "Slug sudah dipakai" }, { status: 409 });
      }
      const reserved = await redis.set(keys.postSlug(newSlug), post.id, { nx: true });
      if (!reserved) {
        return NextResponse.json({ error: "Slug sudah dipakai" }, { status: 409 });
      }
      await redis.del(keys.postSlug(post.slug));
      next.slug = newSlug;
      next.publicUrl = `${appUrl()}/p/${newSlug}`;
    }
  }

  next.updatedAt = new Date().toISOString();
  await redis.set(keys.post(post.id), next);
  return NextResponse.json({ post: next });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await authorizeOwn(params.id);
  if ("error" in auth) return auth.error;
  const post = auth.post;
  const updated: Post = { ...post, status: "deleted", updatedAt: new Date().toISOString() };
  await redis.set(keys.post(post.id), updated);
  await redis.del(keys.postSlug(post.slug));
  return NextResponse.json({ ok: true });
}
