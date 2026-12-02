// Tokenless YouTube feed: reads the channel's public RSS and returns latest videos.
// No API key or token required. Cached at the edge.
const CHANNEL_ID = "UC8jkFiuUmbgQDQbQ_r1nwrQ";
// Video IDs to keep out of the feed (e.g. sponsored clips).
const EXCLUDE = new Set(["qratYo0o5uc", "AJrJeF1aXO8"]);

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").trim();

export default async function handler(req, res) {
  try {
    const r = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
      { headers: { "User-Agent": "Mozilla/5.0" } }
    );
    if (!r.ok) throw new Error("rss " + r.status);
    const xml = await r.text();
    const items = [];
    const re = /<entry>[\s\S]*?<yt:videoId>(.*?)<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<\/entry>/g;
    let m;
    while ((m = re.exec(xml)) && items.length < 12) {
      if (EXCLUDE.has(m[1])) continue;
      items.push({ id: m[1], title: decode(m[2]) });
    }
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ items });
  } catch (e) {
    res.status(200).json({ items: [] });
  }
}
