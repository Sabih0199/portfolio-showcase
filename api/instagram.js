// Instagram feed (optional). Returns recent posts when a working token is set
// in the IG_ACCESS_TOKEN env var; otherwise returns an empty list so the page
// falls back to the "Follow on Instagram" button. The token never reaches the
// browser. Supports an Instagram-login token or a Facebook token whose
// Instagram Business account is reachable through a connected Page.
const GRAPH = "https://graph.facebook.com/v21.0";
const FIELDS = "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp";
const empty = (res) => { res.status(200).json({ items: [] }); };

const mapItems = (data) =>
  data
    .map((m) => ({
      id: m.id,
      permalink: m.permalink,
      type: m.media_type,
      img: m.media_type === "VIDEO" ? (m.thumbnail_url || m.media_url) : m.media_url,
      caption: (m.caption || "").replace(/\s+/g, " ").slice(0, 120),
    }))
    .filter((m) => m.img && m.permalink);

export default async function handler(req, res) {
  let token = process.env.IG_ACCESS_TOKEN;
  if (token) token = token.trim().replace(/^["']|["']$/g, "").trim();
  if (!token) return empty(res);
  const tk = encodeURIComponent(token);

  try {
    // Instagram-login token
    const a = await (await fetch(`https://graph.instagram.com/me/media?fields=${FIELDS}&limit=9&access_token=${tk}`)).json();
    if (Array.isArray(a.data)) {
      res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
      return res.status(200).json({ items: mapItems(a.data) });
    }

    // Facebook token: Instagram Business account via a connected Page
    let igId = process.env.IG_BUSINESS_ID && process.env.IG_BUSINESS_ID.trim();
    if (!igId) {
      const acc = await (await fetch(`${GRAPH}/me/accounts?fields=instagram_business_account{id}&access_token=${tk}`)).json();
      const page = (acc.data || []).find((p) => p.instagram_business_account);
      igId = page && page.instagram_business_account.id;
      if (!igId) return empty(res);
    }
    const j = await (await fetch(`${GRAPH}/${igId}/media?fields=${FIELDS}&limit=9&access_token=${tk}`)).json();
    if (!Array.isArray(j.data)) return empty(res);
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
    res.status(200).json({ items: mapItems(j.data) });
  } catch (e) {
    empty(res);
  }
}
