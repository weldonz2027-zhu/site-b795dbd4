// Shared helpers of the site's API (backend/contact.mjs).
const EMAIL_LIKE = /^[^@\s@]+@[^@\s]+\.[^@\s]+$/;

/** A JSON answer; API answers are never cached. */
export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
}

/** A string field, trimmed and cut to `max` characters. */
export function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * The key a per-visitor rate limit counts on. QA's browsers share one address, so their requests carry
 * x-shipsite-qa-visit naming the visit (owner-accounts.md): the limit keys on it when it is present.
 */
export function visitorKeyOf(request) {
  const visit = request.headers.get("x-shipsite-qa-visit");
  if (visit && visit.length <= 64) return `qa:${visit}`;
  const address = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return `ip:${address}`;
}

export function isEmail(value) {
  return EMAIL_LIKE.test(value);
}
