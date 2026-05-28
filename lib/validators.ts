export function isAllowedAffiliateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;

    const allowedDomains = ["shopee.co.id", "s.shopee.co.id", "shope.ee"];

    return allowedDomains.some(
      (domain) => parsed.hostname === domain || parsed.hostname.endsWith("." + domain)
    );
  } catch {
    return false;
  }
}

export function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return /\.(jpg|jpeg|png|webp)(\?.*)?$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  if (typeof email !== "string") return false;
  if (email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isStrongEnoughPassword(password: string): boolean {
  return typeof password === "string" && password.length >= 8 && password.length <= 200;
}
