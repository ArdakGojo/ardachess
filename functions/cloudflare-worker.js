/**
 * MasterChess Cloudflare Worker API Proxy
 * Deploy on Cloudflare Workers (free tier: 100,000 requests/day!)
 *
 * Routes:
 *   POST /api/verify-patreon   -> Live Patreon API v2 check (Tier 30175615 + Free Trial)
 *   POST /api/verify-recaptcha -> Live Google reCAPTCHA v3 verification
 *
 * Add these Secrets in Cloudflare Worker Settings -> Variables and Secrets:
 *   PATREON_ACCESS_TOKEN  (Secret) -> Your Patreon Creator Access Token
 *   RECAPTCHA_SECRET_KEY  (Secret) -> Your Google reCAPTCHA v3 Secret Key
 *   PATREON_CAMPAIGN_ID   (Optional Plaintext) -> Auto-detected if omitted
 */

const PATREON_TIER_ID = "30175615";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

async function getCampaignId(token, env) {
  if (env.PATREON_CAMPAIGN_ID) return env.PATREON_CAMPAIGN_ID;
  const r = await fetch("https://www.patreon.com/api/oauth2/v2/campaigns", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!r.ok) return null;
  const data = await r.json();
  return data?.data?.[0]?.id ? String(data.data[0].id) : null;
}

async function handleVerifyPatreon(request, env) {
  const token = env.PATREON_ACCESS_TOKEN;
  if (!token) {
    return jsonResponse({ isPro: false, configured: false, reason: "PATREON_ACCESS_TOKEN secret not set" }, 500);
  }

  let body = {};
  try { body = await request.json(); } catch (e) {}
  const email = String(body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return jsonResponse({ isPro: false, reason: "Invalid email" }, 400);
  }

  const campaignId = await getCampaignId(token, env);
  if (!campaignId) {
    return jsonResponse({ isPro: false, configured: true, reason: "Could not load Patreon campaign" }, 502);
  }

  let nextUrl =
    `https://www.patreon.com/api/oauth2/v2/campaigns/${encodeURIComponent(campaignId)}/members` +
    `?include=currently_entitled_tiers&fields%5Bmember%5D=email,patron_status,full_name&page%5Bcount%5D=100`;

  let pages = 0;
  while (nextUrl && pages < 10) {
    pages++;
    const r = await fetch(nextUrl, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) {
      return jsonResponse({ isPro: false, configured: true, reason: `Patreon HTTP ${r.status}` }, 502);
    }
    const json = await r.json();
    const members = Array.isArray(json.data) ? json.data : [];
    for (const m of members) {
      const mEmail = String(m.attributes?.email || "").trim().toLowerCase();
      const status = m.attributes?.patron_status;
      const tiers = (m.relationships?.currently_entitled_tiers?.data || []).map((t) => String(t.id));
      if (mEmail === email && status === "active_patron" && (tiers.includes(PATREON_TIER_ID) || tiers.length > 0)) {
        return jsonResponse({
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

  return jsonResponse({ isPro: false, configured: true, reason: "No active Patreon PRO membership found for this email" });
}

async function handleVerifyRecaptcha(request, env) {
  const secret = env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    return jsonResponse({ success: false, configured: false, reason: "RECAPTCHA_SECRET_KEY secret not set" }, 500);
  }

  let body = {};
  try { body = await request.json(); } catch (e) {}
  const token = String(body.token || "");
  if (!token) return jsonResponse({ success: false, reason: "Missing token" }, 400);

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
  return jsonResponse({
    success: !!d.success && (score === null || score >= 0.5),
    score,
    action: d.action || null,
    configured: true
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/api/verify-patreon") {
      return handleVerifyPatreon(request, env);
    }
    if (request.method === "POST" && url.pathname === "/api/verify-recaptcha") {
      return handleVerifyRecaptcha(request, env);
    }

    return jsonResponse({ ok: true, service: "MasterChess API Proxy Worker" });
  }
};
