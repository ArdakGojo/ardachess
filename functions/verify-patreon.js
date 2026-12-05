/**
 * Server-side Patreon API v2 Membership Verifier (Tier 30175615 — MasterChess PRO).
 * IMPORTANT: Set PATREON_ACCESS_TOKEN as a server/Firebase Function environment secret.
 * NEVER hardcode your Patreon Creator Access Token in public frontend JavaScript!
 *
 * Example (Firebase Functions):
 *   firebase functions:secrets:set PATREON_ACCESS_TOKEN
 */
const PATREON_PRO_TIER_ID = "30175615";

async function verifyPatreonMemberByEmail(email, campaignId) {
  const token = process.env.PATREON_ACCESS_TOKEN;
  if (!token) {
    throw new Error("PATREON_ACCESS_TOKEN environment variable is not set.");
  }
  if (!email || !campaignId) {
    return { isPro: false, reason: "missing_email_or_campaign" };
  }

  const url =
    `https://www.patreon.com/api/oauth2/v2/campaigns/${encodeURIComponent(campaignId)}/members` +
    `?include=currently_entitled_tiers&fields%5Bmember%5D=email,patron_status`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    return { isPro: false, reason: `patreon_http_${res.status}` };
  }

  const json = await res.json();
  const target = String(email).trim().toLowerCase();
  const members = Array.isArray(json.data) ? json.data : [];

  for (const m of members) {
    const mEmail = String(m.attributes?.email || "").trim().toLowerCase();
    const status = m.attributes?.patron_status;
    const tiers = (m.relationships?.currently_entitled_tiers?.data || []).map((t) => String(t.id));
    if (mEmail === target && status === "active_patron" && tiers.includes(PATREON_PRO_TIER_ID)) {
      return { isPro: true, tierId: PATREON_PRO_TIER_ID, status };
    }
  }
  return { isPro: false, reason: "not_active_pro_patron" };
}

module.exports = { verifyPatreonMemberByEmail, PATREON_PRO_TIER_ID };
