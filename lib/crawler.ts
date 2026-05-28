export function isSocialCrawler(userAgent = ""): boolean {
  const ua = userAgent.toLowerCase();

  return (
    ua.includes("facebookexternalhit") ||
    ua.includes("facebot") ||
    ua.includes("meta-externalagent") ||
    ua.includes("twitterbot") ||
    ua.includes("linkedinbot") ||
    ua.includes("whatsapp") ||
    ua.includes("telegrambot") ||
    ua.includes("slackbot") ||
    ua.includes("discordbot") ||
    ua.includes("pinterest") ||
    ua.includes("skypeuripreview")
  );
}
