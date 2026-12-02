// Instagram feed via the Instagram Graph API (Instagram Login).
// Reads a long-lived token from the IG_ACCESS_TOKEN env var (set in Vercel) —
// the token is never stored in the repo or sent to the browser.
// Media URLs from Instagram's CDN are short-lived, so this is cached only
// briefly and re-fetched to keep fresh URLs.
export default async function handler(req, res) {
  let token = process.env.IG_ACCESS_TOKEN;
  if (token) token = token.trim().replace(/^["']|["']$/g, "").trim();
  if (!token) {
    res.status(200).json({ items: [], error: "no_token" });
    return;
  }
  try {
    const fields = "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp";
    const url = `https://graph.instagram.com/me/media?fields=${fields}&limit=9&access_token=${encodeURIComponent(token)}`;
    const r = await fetch(url);
    const j = await r.json();
    if (!Array.isArray(j.data)) {
      res.status(200).json({ items: [], error: j.error ? "api_error" : "no_data", detail: j.error ? (j.error.message || j.error.type || "") : "", code: j.error && j.error.code });
      return;
    }
    const items = j.data
      .map((m) => ({
        id: m.id,
        permalink: m.permalink,
        type: m.media_type,
        img: m.media_type === "VIDEO" ? (m.thumbnail_url || m.media_url) : m.media_url,
        caption: (m.caption || "").replace(/\s+/g, " ").slice(0, 120),
      }))
      .filter((m) => m.img && m.permalink);
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
    res.status(200).json({ items });
  } catch (e) {
    res.status(200).json({ items: [], error: "fetch_failed" });
  }
}
