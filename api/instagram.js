// Instagram feed. Works with either token type:
//  - an Instagram-login token  (graph.instagram.com/me/media), or
//  - a Facebook / System User token with instagram_basic, which never expires
//    (graph.facebook.com -> Page -> instagram_business_account -> media).
// Token is read from IG_ACCESS_TOKEN (set in Vercel) and never reaches the
// browser. Optionally set IG_BUSINESS_ID to skip Page discovery.
const GRAPH = "https://graph.facebook.com/v21.0";
const FIELDS = "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp";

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
  if (!token) { res.status(200).json({ items: [], error: "no_token" }); return; }
  const tk = encodeURIComponent(token);
  const cache = () => res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");

  try {
    // Path A — Instagram-login token
    const aRes = await fetch(`https://graph.instagram.com/me/media?fields=${FIELDS}&limit=9&access_token=${tk}`);
    const a = await aRes.json();
    if (Array.isArray(a.data)) { cache(); res.status(200).json({ items: mapItems(a.data), via: "ig" }); return; }

    // Path B — Facebook / System User token: find the IG business account via a Page
    let igId = process.env.IG_BUSINESS_ID && process.env.IG_BUSINESS_ID.trim();
    if (!igId) {
      const accRes = await fetch(`${GRAPH}/me/accounts?fields=instagram_business_account{id}&access_token=${tk}`);
      const acc = await accRes.json();
      if (acc.error) {
        res.status(200).json({ items: [], error: "accounts_error", detail: acc.error.message, code: acc.error.code, igDetail: a.error && a.error.message, tok_len: token.length });
        return;
      }
      const page = (acc.data || []).find((p) => p.instagram_business_account);
      igId = page && page.instagram_business_account.id;
      if (!igId) { res.status(200).json({ items: [], error: "no_ig_account", igDetail: a.error && a.error.message, tok_len: token.length }); return; }
    }

    const mRes = await fetch(`${GRAPH}/${igId}/media?fields=${FIELDS}&limit=9&access_token=${tk}`);
    const j = await mRes.json();
    if (!Array.isArray(j.data)) {
      res.status(200).json({ items: [], error: "media_error", detail: j.error && j.error.message, code: j.error && j.error.code });
      return;
    }
    cache();
    res.status(200).json({ items: mapItems(j.data), via: "fb" });
  } catch (e) {
    res.status(200).json({ items: [], error: "fetch_failed" });
  }
}
