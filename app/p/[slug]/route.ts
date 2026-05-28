import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { UAParser } from "ua-parser-js";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import { getPostBySlug } from "@/lib/posts";
import { isSocialCrawler } from "@/lib/crawler";
import { escapeHtml } from "@/lib/security";
import type { ClickEvent } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function notFound() {
  return new NextResponse("Not Found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

function ogHtml(post: {
  title: string;
  description: string;
  imageUrl: string;
  publicUrl: string;
}) {
  const t = escapeHtml(post.title);
  const d = escapeHtml(post.description);
  const img = escapeHtml(post.imageUrl);
  const url = escapeHtml(post.publicUrl);
  return `<!DOCTYPE html>
<html lang="id">
  <head>
    <title>${t}</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:image" content="${img}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />
    <meta name="twitter:image" content="${img}" />
  </head>
  <body>
    <h1>${t}</h1>
    <p>${d}</p>
    <img src="${img}" alt="${t}" />
  </body>
</html>`;
}

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const slug = decodeURIComponent(params.slug || "");
  const post = await getPostBySlug(slug);
  if (!post || post.status !== "active") return notFound();

  const userAgent = req.headers.get("user-agent") || "";
  const referrer = req.headers.get("referer") || "";

  if (isSocialCrawler(userAgent)) {
    // Crawler view: return OG HTML, no redirect, no click event
    redis.incr(keys.postCrawlerViews(post.id)).catch(() => {});
    return new NextResponse(ogHtml(post), {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=300, s-maxage=300",
      },
    });
  }

  // Human user: log click then 302 to affiliate URL
  try {
    const ua = new UAParser(userAgent).getResult();
    const event: ClickEvent = {
      id: `evt_${nanoid(12)}`,
      postId: post.id,
      ownerUserId: post.userId,
      eventType: "click",
      referrer: referrer.slice(0, 500),
      device: ua.device.type || "desktop",
      browser: ua.browser.name || "Unknown",
      os: ua.os.name || "Unknown",
      createdAt: new Date().toISOString(),
    };

    await Promise.all([
      redis.set(keys.event(event.id), event),
      redis.lpush(keys.postEvents(post.id), event.id),
      redis.ltrim(keys.postEvents(post.id), 0, 999),
      redis.incr(keys.postClicks(post.id)),
      redis.incr(keys.userTotalClicks(post.userId)),
    ]);
  } catch (err) {
    // Don't block redirect on logging failure
    console.error("[click-log]", err);
  }

  return NextResponse.redirect(post.affiliateUrl, 302);
}
