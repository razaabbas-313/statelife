// Shared helpers for the serverless API (files starting with "_" are not exposed as routes).
import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

/* ----------------------------------------------------------- database */
let _db;
export function db() {
  if (_db) return _db;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Server is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  _db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return _db;
}

/* ----------------------------------------------------------- responses */
export const send = (res, status, body) => {
  res.status(status).setHeader("Cache-Control", "no-store").json(body);
};
export const fail = (res, status, message) => send(res, status, { error: message });

export function handle(fn) {
  return async (req, res) => {
    try { await fn(req, res); }
    catch (e) {
      console.error(e);
      fail(res, 500, e?.message?.startsWith("Server is not configured") ? e.message : "Something went wrong on the server.");
    }
  };
}

export function body(req) {
  const b = req.body;
  if (!b) return {};
  if (typeof b === "string") { try { return JSON.parse(b); } catch { return {}; } }
  return b;
}

/* ----------------------------------------------------------- admin auth */
const COOKIE = "adm";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const secret = () => {
  const s = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("Server is not configured: set ADMIN_PASSWORD.");
  return s;
};
const sign = (payload) => crypto.createHmac("sha256", secret()).update(payload).digest("hex");
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export const checkPassword = (pw) => !!process.env.ADMIN_PASSWORD && safeEq(sha(pw), sha(process.env.ADMIN_PASSWORD));
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");

export function sessionCookie(req) {
  const exp = Date.now() + MAX_AGE * 1000;
  const v = `${exp}.${sign(String(exp))}`;
  const secure = /^https/.test(req.headers["x-forwarded-proto"] || "") ? "; Secure" : "";
  return `${COOKIE}=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${MAX_AGE}${secure}`;
}
export const clearCookie = () => `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;

export function isAdmin(req) {
  try {
    const m = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
    if (!m) return false;
    const [exp, sig] = m[1].split(".");
    return !!exp && !!sig && Number(exp) > Date.now() && safeEq(sig, sign(exp));
  } catch { return false; }
}
export function requireAdmin(req, res) {
  if (isAdmin(req)) return true;
  fail(res, 401, "Please sign in.");
  return false;
}

/* ----------------------------------------------------------- lead helpers */
const RESERVED = new Set(["admin", "api", "assets", "login", "static", "public", "index", "favicon", "robots", "sitemap", "demo", "preview"]);

export function slugify(name) {
  let s = String(name || "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/g, "");
  if (s.length < 2) s = "lead";
  if (RESERVED.has(s)) s += "-site";
  return s;
}

/** Returns a slug no existing lead uses: ali-raza, ali-raza-2, ali-raza-3 ... */
export async function uniqueSlug(name, taken = new Set()) {
  const base = slugify(name);
  const { data, error } = await db().from("leads").select("slug").like("slug", `${base}%`);
  if (error) throw error;
  const used = new Set([...(data || []).map((r) => r.slug), ...taken]);
  if (!used.has(base)) return base;
  for (let i = 2; i < 1000; i++) if (!used.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${crypto.randomBytes(3).toString("hex")}`;
}

/** "0300-1234567" / "+92 300 1234567" / "923001234567" -> "923001234567". Returns "" if unusable. */
export function normaliseWhatsapp(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("0092")) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = "92" + d.slice(1);
  else if (d.startsWith("3") && d.length === 10) d = "92" + d;
  return d.length >= 10 && d.length <= 15 ? d : "";
}
export function displayPhone(wa) {
  const m = String(wa || "").match(/^92(3\d{2})(\d{7})$/);
  return m ? `+92 ${m[1]} ${m[2]}` : wa ? `+${wa}` : "";
}

const clip = (v, n) => String(v ?? "").trim().slice(0, n);
const httpUrl = (v) => { const s = clip(v, 500); return /^https?:\/\/\S+$/i.test(s) ? s : ""; };
// A photo is either a web link or a small image uploaded from the dashboard (stored inline as base64).
const photoValue = (v) => {
  const s = String(v ?? "").trim();
  if (!s.startsWith("data:")) return httpUrl(s);
  return s.length <= 150000 && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(s) ? s : "";
};
const emailOk =(v) => { const s = clip(v, 120); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : ""; };

/** Validates + normalises user input. Returns { value } or { error }. */
export function cleanLead(input, { partial = false } = {}) {
  const out = {};
  if (!partial || "name" in input) {
    const name = clip(input.name, 80);
    if (name.length < 2) return { error: "Name is required (at least 2 characters)." };
    out.name = name;
  }
  if (!partial || "whatsapp" in input) {
    const raw = clip(input.whatsapp || input.phone, 30);
    const wa = normaliseWhatsapp(raw);
    if (raw && !wa) return { error: "WhatsApp / phone number looks invalid." };
    out.whatsapp = wa;
    out.phone = displayPhone(wa);
  }
  if (!partial || "city" in input) out.city = clip(input.city, 60);
  if (!partial || "email" in input) {
    const e = clip(input.email, 120);
    if (e && !emailOk(e)) return { error: "Email address looks invalid." };
    out.email = e;
  }
  if (!partial || "photo_url" in input) out.photo_url = photoValue(input.photo_url);
  if (!partial || "notes" in input) out.notes = clip(input.notes, 1000);
  if ("status" in input) {
    if (!["new", "sent", "replied", "won", "lost"].includes(input.status)) return { error: "Invalid status." };
    out.status = input.status;
    if (input.status === "sent") out.sent_at = new Date().toISOString();
  }
  return { value: out };
}

/** The only lead fields that are ever exposed to the public demo page. */
export const publicLead = (l) => ({
  slug: l.slug, name: l.name, city: l.city || "", whatsapp: l.whatsapp || "",
  phone: l.phone || "", email: l.email || "", photo: l.photo_url || "",
});
