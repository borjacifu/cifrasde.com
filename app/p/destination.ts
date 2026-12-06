const platforms = ["instagram", "facebook", "youtube", "tiktok", "x"] as const;
const sources: Record<string, string> = { ig: "instagram", fb: "facebook", yt: "youtube", tt: "tiktok", twitter: "x" };

function platform(request: Request) {
  const query = new URL(request.url).searchParams;
  const raw = (query.get("utm_source") || query.get("platform") || "").toLowerCase();
  const name = Object.hasOwn(sources, raw) ? sources[raw] : raw;
  if (platforms.some(p => p === name)) return name;
  const ref = URL.parse(request.headers.get("referer") || "")?.hostname;
  if (!ref) return;
  for (const [domain, value] of [
    ["instagram.com", "instagram"], ["facebook.com", "facebook"], ["tiktok.com", "tiktok"],
    ["youtube.com", "youtube"], ["youtu.be", "youtube"], ["x.com", "x"], ["twitter.com", "x"], ["t.co", "x"],
  ]) if (ref === domain || ref.endsWith("." + domain)) return value;
}

export function destination(
  row: { target_url: string; utm?: Record<string, string> | null },
  slug: string, request: Request, hosts: Set<string>,
) {
  const url = URL.parse(row.target_url);
  if (!url || url.protocol !== "https:" || !hosts.has(url.hostname) ||
      url.username || url.password || url.port) return null;
  url.searchParams.set("utm_source", platform(request) || row.utm?.utm_source || "rrss");
  url.searchParams.set("utm_medium", row.utm?.utm_medium || "social");
  url.searchParams.set("utm_campaign", row.utm?.utm_campaign || slug);
  return url;
}
