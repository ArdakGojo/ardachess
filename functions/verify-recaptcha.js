/**
 * Server-side Google reCAPTCHA v2 verification endpoint (Firebase Cloud Function / Node/Express).
 * IMPORTANT: Set RECAPTCHA_SECRET_KEY as a server environment variable — NEVER put the secret key in frontend JS!
 *
 * Example (Firebase Functions):
 *   firebase functions:secrets:set RECAPTCHA_SECRET_KEY
 */
async function verifyRecaptchaToken(token, remoteIp) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    throw new Error("RECAPTCHA_SECRET_KEY environment variable is not set on the server.");
  }
  if (!token) {
    return { success: false, error: "missing-input-response" };
  }

  const params = new URLSearchParams();
  params.append("secret", secret);
  params.append("response", token);
  if (remoteIp) params.append("remoteip", remoteIp);

  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString()
  });

  const data = await res.json();
  const score = typeof data.score === "number" ? data.score : null;
  return {
    success: !!data.success && (score === null || score >= 0.5),
    score,
    action: data.action || null,
    hostname: data.hostname || null,
    challenge_ts: data.challenge_ts || null,
    errors: data["error-codes"] || []
  };
}

module.exports = { verifyRecaptchaToken };
