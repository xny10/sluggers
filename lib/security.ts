export function sanitizeText(input = ""): string {
  return String(input)
    .replace(/<[^>]*>?/gm, "")
    .trim()
    .slice(0, 300);
}

export function sanitizeTitle(input = ""): string {
  return String(input)
    .replace(/<[^>]*>?/gm, "")
    .trim()
    .slice(0, 120);
}

export function escapeHtml(str = ""): string {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
