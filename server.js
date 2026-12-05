/**
 * MasterChess Full-Stack Static + API Server
 * - Serves MasterChess on http://localhost:5173 & LAN (0.0.0.0:5173)
 * - POST /api/verify-patreon   -> Live Patreon API v2 check (Tier 30175615 + Free Trial)
 * - POST /api/verify-recaptcha -> Live Google reCAPTCHA v3 verification
 *
 * Set secrets in environment variables (or local .env file — never commit .env!):
 *   PATREON_ACCESS_TOKEN=...
 *   RECAPTCHA_SECRET_KEY=...
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

// Load local .env if present (simple zero-dependency parser)
const envPath = path.join(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

const PORT = parseInt(process.env.PORT || "5173", 10);
const PATREON_TIER_ID = "30175615";
let cachedCampaignId = process.env.PATREON_CAMPAIGN_ID || null;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm"
};

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) req.destroy();
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); }
      catch (e) { resolve({}); }
    });
    req.on("error", () => resolve({}));
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(obj));
}

async function getPatreonCampaignId(token) {
  if (cachedCampaignId) return cachedCampaignId;
  const r = await fetch("https://www.patreon.com/api/oauth2/v2/campaigns", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!r.ok) return null;
  const j = await r.json();
  const id = j?.data?.[0]?.id || null;
  if (id) cachedCampaignId = String(id);
  return cachedCampaignId;
}

async function handleVerifyPatreon(req, res) {
  const token = process.env.PATREON_ACCESS_TOKEN;
  if (!token) {
    return sendJson(res, 200, { isPro: false, configured: false, reason: "PATREON_ACCESS_TOKEN not configured on server" });
  }
  const body = await readJsonBody(req);
  const email = String(body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return sendJson(res, 400, { isPro: false, reason: "Invalid email" });
  }

  try {
    const campaignId = await getPatreonCampaignId(token);
    if (!campaignId) {
      return sendJson(res, 200, { isPro: false, configured: true, reason: "Could not fetch Patreon campaign ID (check token permissions)" });
    }

    let nextUrl =
      `https://www.patreon.com/api/oauth2/v2/campaigns/${encodeURIComponent(campaignId)}/members` +
      `?include=currently_entitled_tiers&fields%5Bmember%5D=email,patron_status,full_name&page%5Bcount%5D=100`;

    let pages = 0;
    while (nextUrl && pages < 10) {
      pages++;
      const r = await fetch(nextUrl, { headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) {
        return sendJson(res, 200, { isPro: false, configured: true, reason: `Patreon API HTTP ${r.status}` });
      }
      const json = await r.json();
      const members = Array.isArray(json.data) ? json.data : [];
      for (const m of members) {
        const mEmail = String(m.attributes?.email || "").trim().toLowerCase();
        const status = m.attributes?.patron_status;
        const tiers = (m.relationships?.currently_entitled_tiers?.data || []).map((t) => String(t.id));
        if (mEmail === email && status === "active_patron" && (tiers.includes(PATREON_TIER_ID) || tiers.length > 0)) {
          return sendJson(res, 200, {
            isPro: true,
            configured: true,
            tierId: tiers.includes(PATREON_TIER_ID) ? PATREON_TIER_ID : tiers[0],
            status,
            patronName: m.attributes?.full_name || ""
          });
        }
      }
      nextUrl = json?.links?.next || null;
    }

    return sendJson(res, 200, { isPro: false, configured: true, reason: "No active Patreon membership found for this email" });
  } catch (err) {
    return sendJson(res, 500, { isPro: false, reason: err.message || "Patreon API error" });
  }
}

async function handleVerifyRecaptcha(req, res) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return sendJson(res, 200, { success: true, configured: false });
  }
  const body = await readJsonBody(req);
  const token = String(body.token || "");
  if (!token) return sendJson(res, 400, { success: false, reason: "Missing token" });

  try {
    const params = new URLSearchParams();
    params.append("secret", secret);
    params.append("response", token);
    const r = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString()
    });
    const d = await r.json();
    const score = typeof d.score === "number" ? d.score : null;
    return sendJson(res, 200, { success: !!d.success && (score === null || score >= 0.5), score, configured: true });
  } catch (err) {
    return sendJson(res, 500, { success: false, reason: err.message });
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  if (req.method === "POST" && urlPath === "/api/verify-patreon") {
    return handleVerifyPatreon(req, res);
  }
  if (req.method === "POST" && urlPath === "/api/verify-recaptcha") {
    return handleVerifyRecaptcha(req, res);
  }

  // Block serving .env or server-only files to browsers!
  if (urlPath.includes(".env") || urlPath.startsWith("/functions/") || urlPath === "/server.js") {
    res.writeHead(403, { "Content-Type": "text/plain" });
    return res.end("Forbidden");
  }

  let filePath = path.join(process.cwd(), urlPath === "/" ? "index.html" : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(process.cwd(), "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`MasterChess Server running:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  const ifs = os.networkInterfaces();
  for (const name of Object.keys(ifs)) {
    for (const net of ifs[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        console.log(`  Network: http://${net.address}:${PORT} (${name})`);
      }
    }
  }
  console.log(`  Patreon API v2: ${process.env.PATREON_ACCESS_TOKEN ? "CONFIGURED ✓" : "Waiting for PATREON_ACCESS_TOKEN in .env"}`);
});
