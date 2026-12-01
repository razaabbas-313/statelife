// Public: POST /api/track { slug, sid, type, meta }  -- called by the demo page (sendBeacon / fetch keepalive).
// Only whitelisted event types are accepted; metadata is sanitised and size-limited. Bots are ignored.
import { db, handle, send, fail, body } from "./_lib.js";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|skype|curl|wget|python|headless|lighthouse|pingdom|monitor/i;
const TYPES = new Set(["view", "leave", "section"]);
const str = (v, n) => String(v ?? "").slice(0, n);
const int = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

function cleanMeta(type, m = {}) {
  if (type === "leave") return { secs: int(m.secs, 600), scroll: int(m.scroll, 100) };
  if (type === "section") return { id: str(m.id, 40) };
  if (type === "view") return { device: str(m.device, 12), ref: str(m.ref, 80), w: int(m.w, 10000), lang: str(m.lang, 12), tz: str(m.tz, 40) };
  return { label: str(m.label, 80) }; // act_*
}

export default handle(async (req, res) => {
  if (req.method !== "POST") return fail(res, 405, "Method not allowed.");
  if (BOT.test(req.headers["user-agent"] || "")) return send(res, 202, { ok: true });

  const b = body(req);
  const type = str(b.type, 30);
  const slug = str(b.slug, 61);
  if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) return fail(res, 400, "Bad slug.");
  if (!TYPES.has(type) && !/^act_[a-z0-9_]{1,24}$/.test(type)) return fail(res, 400, "Bad event.");

  const { error } = await db().rpc("record_event", {
    p_slug: slug, p_session: str(b.sid, 64), p_type: type, p_meta: cleanMeta(type, b.meta),
  });
  if (error) throw error;
  send(res, 202, { ok: true });
});
