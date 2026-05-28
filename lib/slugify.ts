import { redis } from "./redis";
import { keys } from "./keys";

export function slugify(input: string): string {
  return String(input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || "post";
}

export async function generateUniqueSlug(base: string): Promise<string> {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let i = 1;
  // Try base, base-2, base-3, ... up to 50 attempts
  // Then fallback to base-<timestamp>
  while (i <= 50) {
    const existing = await redis.get<string>(keys.postSlug(candidate));
    if (!existing) return candidate;
    i += 1;
    candidate = `${baseSlug}-${i}`;
  }
  return `${baseSlug}-${Date.now()}`;
}
