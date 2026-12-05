// api/update.js
const GITHUB_RAW_URL =
  "https://raw.githubusercontent.com/byzdennx/myflix-app/main/update.json";

const FALLBACK_URL =
  "https://github.com/byzdennx/myflix-app/releases/download/v2/apk-release.apk";

module.exports = async function handler(req, res) {
  // CORS biar bisa di-fetch dari app mana pun
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  // Cache 60 detik di edge Vercel, biar hemat request ke GitHub
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    const ghRes = await fetch(GITHUB_RAW_URL, {
      headers: {
        "User-Agent": "myflix-update-checker",
        Accept: "application/json",
      },
      // cache fetch di level runtime (opsional)
      // @ts-ignore
      cache: "no-store",
    });

    if (!ghRes.ok) {
      throw new Error(`GitHub raw HTTP ${ghRes.status}`);
    }

    const json = await ghRes.json();

    // Validasi: harus ada field "url" dan string
    if (!json || typeof json.url !== "string" || !json.url.startsWith("http")) {
      throw new Error("Field 'url' tidak valid di update.json GitHub");
    }

    // Kembalikan HANYA { url: "..." } — persis seperti permintaan
    return res.status(200).json({ url: json.url });
  } catch (err) {
    // Fallback: tetap return URL default supaya app tidak crash
    return res.status(200).json({
      url: FALLBACK_URL,
      _fallback: true,
      _error: err.message,
    });
  }
};
