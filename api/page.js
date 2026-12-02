// GET /<slug>  (rewritten here by vercel.json)
// Serves the demo's index.html with:
//   * personalised <title> / Open Graph tags (so the WhatsApp/Facebook link preview shows the lead's name)
//   * the lead's public details inlined as window.__LEAD__ (no flash, no extra request)
//   * window.__NOTRACK__ when the admin is signed in, so previewing a link never counts as a lead view
import { db, isAdmin, publicLead } from "./_lib.js";

let shell; // built index.html, cached for the life of this function instance
async function getShell(req) {
  if (shell) return shell;
  const proto = req.headers["x-forwarded-proto"] || "https";
  const r = await fetch(`${proto}://${req.headers["x-forwarded-host"] || req.headers.host}/index.html`);
  if (!r.ok) throw new Error("Could not load index.html");
  return (shell = await r.text());
}

const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const BS = String.fromCharCode(92); // backslash; keeps the JSON safe to inline in a <script>
const LS = new RegExp("[" + String.fromCharCode(0x2028, 0x2029) + "]", "g");
const escJson = (o) => JSON.stringify(o).replace(/</g, BS + "u003c").replace(LS, (c) => BS + "u" + c.charCodeAt(0).toString(16));

const setMeta = (html, key, value) =>
  html.replace(new RegExp(`(<meta\\s+(?:property|name)="${key}"\\s+content=")[^"]*(")`), (_, a, b) => a + escAttr(value) + b);

export function personalise(html, lead, { origin, noTrack }) {
  const first = lead.name.split(/\s+/)[0];
  const title = `${lead.name} | Your personal advisor website`;
  const desc = `A website concept prepared for ${lead.name}${lead.city ? " of " + lead.city : ""}: a modern home for your insurance & Takaful advisory practice. Open ${first}'s demo.`;
  const url = `${origin}/${lead.slug}`;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(title)}</title>`);
  html = setMeta(html, "description", desc);
  html = setMeta(html, "og:title", `A website prepared for ${lead.name}`);
  html = setMeta(html, "og:description", desc);
  html = setMeta(html, "og:url", url);
  // Link-preview picture: the lead's own photo when there is one, else the family photo
  const photo = lead.photo_url || "";
  const image = photo.startsWith("data:") ? `${origin}/api/photo?slug=${lead.slug}` : photo || `${origin}/hero-family.jpg`;
  html = setMeta(html, "og:image", image);
  html = setMeta(html, "twitter:card", photo ? "summary" : "summary_large_image");
  const boot = `<script>window.__LEAD__=${escJson(publicLead(lead))};${noTrack ? "window.__NOTRACK__=true;" : ""}</script>`;
  return html.replace("</head>", `${boot}\n</head>`);
}

const notFound = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Link not found</title>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#EFF6FC;color:#172B4D;text-align:center;padding:24px">
<div><h1 style="font-size:1.6rem;margin:0 0 8px">This link isn't active</h1><p style="margin:0;color:#4a5b78">Please check the link you were sent, or contact MarsevTech for a fresh one.</p></div></body>`;

export default async function handler(req, res) {
  try {
    const slug = String(req.query?.slug || "").toLowerCase();
    const proto = req.headers["x-forwarded-proto"] || "https";
    const origin = `${proto}://${req.headers["x-forwarded-host"] || req.headers.host}`;

    let lead = null;
    if (/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) {
      const { data, error } = await db().from("leads").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      lead = data;
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (!lead) { res.setHeader("Cache-Control", "no-store"); return res.status(404).send(notFound); }

    const html = personalise(await getShell(req), lead, { origin, noTrack: isAdmin(req) });
    // Private cache only: the page differs per lead and per viewer (admin vs lead).
    res.setHeader("Cache-Control", "private, no-cache");
    res.status(200).send(html);
  } catch (e) {
    console.error(e);
    res.status(500).setHeader("Content-Type", "text/plain").send("Something went wrong. Please try again shortly.");
  }
}
