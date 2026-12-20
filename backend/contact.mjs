// The site's own API: the contact form and the measurement kit's events. Imported by worker.mjs; storage is the
// D1 database bound as DB (migrations/0001_contact.sql, migrations/0002_events.sql).
import { json, text, visitorKeyOf } from "./contact-utils.mjs";

const LIMITS = { shipsite_contact_messages: 5, shipsite_events: 120 };
const HIDDEN = ["name", "email", "message", "path", "visitorKey"];

export async function rateLimited(db, table, key, now) {
  if (!db) return false;
  try {
    const since = new Date(now - 3600_000).toISOString();
    const column = table === "shipsite_events" ? "visitor_key" : "json_extract(payload, '$.visitorKey')";
    const row = await db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?1 AND created_at > ?2`).bind(key, since).first();
    return (row?.n || 0) >= LIMITS[table];
  } catch { return false; }
}

/** POST /api/_site/contact — the contact page's form (data-shipsite-contact). The row's shape is owner-accounts.md's: the Studio inbox reads it. */
export async function handleContact(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400); }
  const fields = body && typeof body === "object" ? body : {};
  const name = text(fields.name, 80);
  const email = text(fields.email, 160);
  const message = text(fields.message, 4000).replace(/\s+/g, " ").trim();
  if (!message) return json({ error: "message_required" }, 400);
  if (fields.email && !/^[^@\s@]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "bad_email" }, 400);
  const path = text(fields.path, 200) || "/contact/";
  const visitorKey = visitorKeyOf(request);
  if (await rateLimited(env.DB, "shipsite_contact_messages", visitorKey, Date.now())) return json({ error: "rate_limited" }, 429);
  const payload = { name, email, message, path, visitorKey };
  for (const [key, value] of Object.entries(fields)) {
    if (HIDDEN.includes(key)) continue;
    if (typeof value === "string" && value.trim()) payload[key.slice(0, 40)] = value.trim().slice(0, 500);
  }
  await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?1, ?2, ?3, ?4)")
    .bind(`msg_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`, path, JSON.stringify(payload), new Date().toISOString()).run();
  return json({ received: true, ok: true });
}

/** POST /api/_site/events — the measurement kit's events (lib/shipsite-events.ts): one object or { events: [...] }. */
export async function handleEvents(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
  if (!env.DB) return json({ ok: true, stored: 0 });
  let body;
  try { body = await request.json(); } catch { return json({ ok: true, stored: 0 }); }
  const list = Array.isArray(body) ? body : Array.isArray(body?.events) ? body.events : [body];
  const visitorKey = visitorKeyOf(request);
  let stored = 0;
  for (const item of list.slice(0, 20)) {
    const name = typeof item?.name === "string" ? item.name.trim() : "";
    if (!/^[a-z_]{1,60}$/.test(name)) continue;
    const occurred = typeof item?.occurred_at === "string" && !Number.isNaN(Date.parse(item.occurred_at)) ? item.occurred_at : new Date().toISOString();
    const sid = typeof item?.sid === "string" ? item.sid.slice(0, 64) : null;
    try {
      await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, created_at, sid, visitor_key) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)")
        .bind(`evt_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`, name, text(item?.path, 200), JSON.stringify(item?.props ?? {}).slice(0, 4000), occurred, sid, visitorKey).run();
      stored += 1;
    } catch { /* a bad row never blocks the rest */ }
  }
  return json({ ok: true, stored }, 201);
}
