// Lightweight, privacy-respecting engagement tracking for personalised demo links.
// Sends: one `view` per page load, `leave` summaries (time on page + scroll depth), `section` reached,
// and `act_*` clicks (WhatsApp / call / email / form / plan finder). No form content is ever sent.
// Does nothing on the generic demo (no lead) or when the admin is previewing (window.__NOTRACK__).
const lead = typeof window !== "undefined" ? window.__LEAD__ : null;
const enabled = !!(lead && lead.slug) && !window.__NOTRACK__ && !/[?&]notrack=1/.test(location.search);

let sid = "";
try { sid = sessionStorage.getItem("sid") || ""; } catch {}
if (!sid) {
  sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  try { sessionStorage.setItem("sid", sid); } catch {}
}

function post(type, meta = {}) {
  if (!enabled) return;
  const payload = JSON.stringify({ slug: lead.slug, sid, type, meta });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }))) return;
  } catch {}
  try { fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }); } catch {}
}

export const track = (type, label) => post(type, label ? { label } : {});

export function startTracking() {
  if (!enabled) return;

  let ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname : "direct"; } catch { ref = "direct"; }
  post("view", {
    device: matchMedia("(max-width: 700px)").matches ? "mobile" : matchMedia("(max-width: 1100px)").matches ? "tablet" : "desktop",
    ref, w: innerWidth, lang: navigator.language || "", tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
  });

  // ---- time on page (visible time only) + max scroll depth ----
  let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
  let pending = 0, maxScroll = 0, sentScroll = 0;
  const measureScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) maxScroll = Math.max(maxScroll, Math.min(100, Math.round(((scrollY || 0) / h) * 100)));
  };
  addEventListener("scroll", measureScroll, { passive: true });
  const flush = () => {
    if (visibleSince) { pending += (Date.now() - visibleSince) / 1000; visibleSince = Date.now(); }
    measureScroll();
    const secs = Math.round(pending);
    if (secs < 1 && maxScroll <= sentScroll) return;
    post("leave", { secs, scroll: maxScroll });
    pending -= secs; sentScroll = maxScroll;
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { flush(); visibleSince = 0; }
    else visibleSince = Date.now();
  });
  addEventListener("pagehide", flush);
  setInterval(() => document.visibilityState === "visible" && flush(), 30000);

  // ---- clicks that show buying intent ----
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href], [data-wa-demo], [data-hero-goal]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (/wa\.me|whatsapp/i.test(href) || a.hasAttribute("data-wa-demo")) post("act_whatsapp");
    else if (href.startsWith("tel:")) post("act_call");
    else if (href.startsWith("mailto:")) post("act_email");
    else if (a.hasAttribute("data-hero-goal")) post("act_finder", { label: a.dataset.heroGoal });
  }, true);

  // ---- which sections they actually reached ----
  if ("IntersectionObserver" in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting && !seen.has(en.target.id)) { seen.add(en.target.id); post("section", { id: en.target.id }); io.unobserve(en.target); }
    }), { threshold: 0.35 });
    ["solutions", "takaful", "finder", "advisor", "how", "premium", "faq", "contact"].forEach((id) => {
      const el = document.getElementById(id); if (el) io.observe(el);
    });
  }
}
