import "../styles/tokens.css";
import "./admin.css";

/* ============================ helpers ============================ */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ORIGIN = location.origin;
const linkOf = (l) => `${ORIGIN}/${l.slug}`;
const shortLink = (l) => `${location.host}/${l.slug}`;
const initials = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const I = {
  copy: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  ext: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  trash: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  plus: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>',
  down: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 10l6 6 6-6M4 20h16"/></svg>',
  wa: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200c-1.500 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.100-.6.800-.8 1-.3.200-.6.100a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.800 11.900 11.900 0 0 0 4.600 4c1.700.7 2.400.8 3.200.7a2.700 2.700 0 0 0 1.800-1.300 2.200 2.200 0 0 0 .2-1.300c-.1-.1-.3-.2-.5-.3z"/></svg>',
  logo: '<svg viewBox="0 0 64 64"><path d="M32 8 50 15v14c0 11-7.500 19.500-18 23C21.500 48.500 14 40 14 29V15z" fill="#0757A6" stroke="#D3A34D" stroke-width="3"/><path d="M23 31l6 6 12-14" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200);
}
async function copy(text, label = "Link copied") {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch {} ta.remove();
  }
  toast(label);
}
async function api(path, { method = "GET", data } = {}) {
  const r = await fetch(path, {
    method, credentials: "same-origin",
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  let j = {}; try { j = await r.json(); } catch {}
  if (r.status === 401 && path !== "/api/auth") { showLogin(); throw new Error("Signed out"); }
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j;
}

function ago(iso) {
  if (!iso) return "—";
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago";
  if (s < 604800) return Math.floor(s / 86400) + " d ago";
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
const dt = (iso) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
function dur(sec) {
  sec = Math.round(sec || 0);
  if (!sec) return "—";
  const m = Math.floor(sec / 60), s = sec % 60;
  return m ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

/* Engagement is derived from tracking; "status" is the manual pipeline you control. */
function engagement(l) {
  if (!l.views) return { key: "none", label: "Not opened", rank: 0 };
  if (l.actions > 0) return { key: "hot", label: "Hot", rank: 3 };
  if (l.total_seconds >= 45 || l.max_scroll >= 50) return { key: "engaged", label: "Engaged", rank: 2 };
  return { key: "opened", label: "Opened", rank: 1 };
}
const STATUSES = [["new", "New"], ["sent", "Link sent"], ["replied", "Replied"], ["won", "Won"], ["lost", "Lost"]];
const ACT = { act_whatsapp: "Tapped WhatsApp", act_call: "Tapped Call", act_email: "Tapped Email", act_form: "Submitted the consultation form", act_finder: "Used the plan finder", act_illustration: "Generated a policy illustration" };
const SECTION = { solutions: "Insurance Solutions", takaful: "Tayyab Takaful", finder: "Plan Finder", advisor: "About Advisor", how: "How It Works", premium: "Premium info", faq: "FAQs", contact: "Contact form" };

/* ============================ state ============================ */
const S = { leads: [], daily: {}, q: "", filter: "all", status: "all", sort: "activity", loaded: false };
const TEMPLATE_KEY = "msgTemplate";
const DEFAULT_TEMPLATE = "Assalam-o-Alaikum {first}! 👋\nI've prepared a personalised website concept for you — it already has your name and details on it:\n{link}\nHave a look and tell me what you think.";
const getTemplate = () => { try { return localStorage.getItem(TEMPLATE_KEY) || DEFAULT_TEMPLATE; } catch { return DEFAULT_TEMPLATE; } };
const fillTemplate = (l) => getTemplate().replaceAll("{first}", l.name.trim().split(/\s+/)[0]).replaceAll("{name}", l.name).replaceAll("{link}", linkOf(l));
const waSendUrl = (l) => `https://wa.me/${l.whatsapp}?text=${encodeURIComponent(fillTemplate(l))}`;

/* ============================ login ============================ */
function showLogin() {
  clearInterval(showLogin.poll);
  $("#root").innerHTML = `
  <main class="login"><form class="login-card" id="login" autocomplete="on">
    <div class="logo">${I.logo}</div>
    <h1>Lead Demos</h1>
    <p class="muted" style="margin:0 0 18px">Sign in to create personalised demo links and track your leads.</p>
    <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required autofocus /></div>
    <p class="err" id="login-err" role="alert"></p>
    <button class="btn btn-primary btn-block" id="login-btn">Sign in</button>
  </form></main>`;
  $("#login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("#login-btn"); b.disabled = true; b.textContent = "Signing in…";
    try { await api("/api/auth", { method: "POST", data: { password: $("#pw").value } }); boot(); }
    catch (err) { $("#login-err").textContent = err.message; b.disabled = false; b.textContent = "Sign in"; $("#pw").select(); }
  });
}

/* ============================ dashboard shell ============================ */
function shell() {
  $("#root").innerHTML = `
  <header class="top"><div class="top-in">
    <div class="brand"><div class="logo">${I.logo}</div><div><strong>Lead Demos</strong><small>Personalised website links &amp; tracking</small></div></div>
    <button class="btn btn-ghost hide-sm" data-act="template">Message</button>
    <button class="btn btn-ghost" data-act="import">${I.up}<span class="hide-sm">Import CSV</span></button>
    <button class="btn btn-gold" data-act="new">${I.plus}New lead</button>
    <button class="btn btn-ghost" data-act="logout">Sign out</button>
  </div></header>
  <div class="wrap">
    <section class="kpis" id="kpis" aria-label="Summary"></section>
    <section class="insights"><div class="card" id="funnel"></div><div class="card" id="daily"></div></section>
    <div class="toolbar">
      <input class="search" id="q" type="search" placeholder="Search name, city, number…" aria-label="Search leads" />
      <div class="chips" id="chips" role="group" aria-label="Engagement filter"></div>
      <select id="statusf" aria-label="Pipeline status"><option value="all">All statuses</option>${STATUSES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
      <select id="sort" aria-label="Sort"><option value="activity">Latest activity</option><option value="created">Newest created</option><option value="views">Most views</option><option value="time">Most time spent</option><option value="name">Name A–Z</option></select>
      <button class="btn btn-ghost" data-act="export" style="margin-left:auto">${I.down}<span class="hide-sm">Export</span></button>
    </div>
    <div class="tbl-card"><div class="tbl-scroll" id="table"></div></div>
  </div>`;
  $("#q").addEventListener("input", (e) => { S.q = e.target.value; renderTable(); });
  $("#statusf").addEventListener("change", (e) => { S.status = e.target.value; renderTable(); });
  $("#sort").addEventListener("change", (e) => { S.sort = e.target.value; renderTable(); });
}

/* ============================ rendering ============================ */
function renderStats() {
  const L = S.leads, n = L.length;
  const sent = L.filter((l) => l.status !== "new").length;
  const opened = L.filter((l) => l.views > 0).length;
  const engaged = L.filter((l) => engagement(l).rank >= 2).length;
  const hot = L.filter((l) => l.actions > 0).length;
  const withTime = L.filter((l) => l.total_seconds > 0);
  const avg = withTime.length ? withTime.reduce((a, l) => a + l.total_seconds, 0) / withTime.length : 0;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "—");
  const views = L.reduce((a, l) => a + l.views, 0);

  $("#kpis").innerHTML = [
    ["Total leads", n, `${sent} link${sent === 1 ? "" : "s"} sent`, ""],
    ["Opened", opened, `${pct(opened, n)} of leads`, ""],
    ["Total views", views, "page loads", ""],
    ["Engaged", engaged, "read for 45s+ or scrolled 50%+", ""],
    ["Hot leads", hot, "tapped WhatsApp / call / form", "hot"],
    ["Avg. time on site", dur(avg), "per opened lead", ""],
  ].map(([t, v, s, c]) => `<div class="kpi ${c}"><span>${t}</span><strong>${v}</strong><em>${s}</em></div>`).join("");

  const max = Math.max(1, n);
  const rows = [["Created", n], ["Link sent", sent], ["Opened", opened], ["Engaged", engaged], ["Hot", hot]];
  $("#funnel").innerHTML = `<h2>Lead funnel <small>${pct(hot, n)} reach “hot”</small></h2><div class="funnel">${rows.map(([t, v]) => `
    <div class="f-row"><span>${t}</span><div class="f-bar"><i style="width:${(v / max) * 100}%"></i></div><b>${v}</b></div>`).join("")}</div>`;

  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5); return d.toISOString().slice(0, 10); });
  const vals = days.map((d) => S.daily[d] || 0), top = Math.max(1, ...vals);
  $("#daily").innerHTML = `<h2>Views, last 14 days <small>${vals.reduce((a, b) => a + b, 0)} total</small></h2><div class="spark">${days.map((d, i) => `
    <div class="${vals[i] ? "" : "z"}" title="${d}: ${vals[i]} view${vals[i] === 1 ? "" : "s"}"><b>${vals[i] || ""}</b><i style="height:${(vals[i] / top) * 78 + (vals[i] ? 0 : 0)}%"></i><small>${new Date(d + "T12:00").getDate()}</small></div>`).join("")}</div>`;

  const counts = { all: n, none: 0, opened: 0, engaged: 0, hot: 0 };
  L.forEach((l) => counts[engagement(l).key]++);
  $("#chips").innerHTML = [["all", "All"], ["none", "Not opened"], ["opened", "Opened"], ["engaged", "Engaged"], ["hot", "Hot"]]
    .map(([k, t]) => `<button class="chip" data-chip="${k}" aria-pressed="${S.filter === k}">${t} · ${counts[k]}</button>`).join("");
}

function visible() {
  const q = S.q.trim().toLowerCase();
  let L = S.leads.filter((l) =>
    (S.filter === "all" || engagement(l).key === S.filter) &&
    (S.status === "all" || l.status === S.status) &&
    (!q || [l.name, l.city, l.whatsapp, l.email, l.slug].some((v) => (v || "").toLowerCase().includes(q))));
  const by = {
    activity: (a, b) => new Date(b.last_viewed_at || 0) - new Date(a.last_viewed_at || 0) || new Date(b.created_at) - new Date(a.created_at),
    created: (a, b) => new Date(b.created_at) - new Date(a.created_at),
    views: (a, b) => b.views - a.views,
    time: (a, b) => b.total_seconds - a.total_seconds,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return L.sort(by[S.sort]);
}

function renderTable() {
  const L = visible();
  if (!S.leads.length) {
    $("#table").innerHTML = `<div class="empty"><h3>No leads yet</h3><p>Add your first lead to generate a personalised demo link.</p><button class="btn btn-gold" data-act="new">${I.plus}New lead</button></div>`;
    return;
  }
  if (!L.length) { $("#table").innerHTML = `<div class="empty"><h3>No matches</h3><p>Try a different search or filter.</p></div>`; return; }
  $("#table").innerHTML = `<table><thead><tr>
    <th>Lead</th><th>Personal link</th><th>Pipeline</th><th>Engagement</th><th>Views</th><th>Time on site</th><th>Scrolled</th><th>Last seen</th></tr></thead><tbody>
    ${L.map((l) => { const e = engagement(l); return `
    <tr data-id="${l.id}" tabindex="0" aria-label="Open ${esc(l.name)}">
      <td class="c-who"><div class="who"><div class="av">${l.photo_url ? `<img src="${esc(l.photo_url)}" alt="" onerror="this.remove()">` : esc(initials(l.name))}</div><div><strong>${esc(l.name)}</strong><small>${esc([l.city, l.whatsapp && "+" + l.whatsapp].filter(Boolean).join(" · ") || "No contact details")}</small></div></div></td>
      <td class="c-link"><div class="linkcell"><code>${esc(shortLink(l))}</code>
        <button class="btn btn-ghost btn-sm" data-copy="${l.id}" title="Copy link" aria-label="Copy link for ${esc(l.name)}">${I.copy}</button>
        <a class="btn btn-ghost btn-sm" href="${esc(linkOf(l))}" target="_blank" rel="noopener" title="Preview (not counted as a view)" aria-label="Preview ${esc(l.name)}'s site">${I.ext}</a>
        <button class="btn btn-danger btn-sm" data-del="${l.id}" title="Delete lead" aria-label="Delete ${esc(l.name)}">${I.trash}</button></div></td>
      <td data-l="Pipeline"><select class="st" data-status="${l.id}" aria-label="Status for ${esc(l.name)}">${STATUSES.map(([v, t]) => `<option value="${v}" ${l.status === v ? "selected" : ""}>${t}</option>`).join("")}</select></td>
      <td data-l="Engagement"><span class="badge b-${e.key}">${e.label}</span>${l.last_action ? `<br><small class="muted">${esc(ACT[l.last_action] || "")}</small>` : ""}</td>
      <td data-l="Views" class="num">${l.views || "—"}</td>
      <td data-l="Time on site" class="num">${dur(l.total_seconds)}</td>
      <td data-l="Scrolled" class="num">${l.views ? `<span class="bar-mini"><i style="width:${l.max_scroll}%"></i></span>${l.max_scroll}%` : "—"}</td>
      <td data-l="Last seen" class="num" title="${l.last_viewed_at ? dt(l.last_viewed_at) : ""}">${ago(l.last_viewed_at)}</td>
    </tr>`; }).join("")}</tbody></table>`;
}

const renderAll = () => { renderStats(); renderTable(); };

/* ============================ data ============================ */
async function load(silent = true) {
  try {
    const { leads, daily } = await api("/api/leads");
    S.leads = leads; S.daily = daily; S.loaded = true;
    renderAll();
  } catch (e) { if (!silent) toast(e.message); }
}

/* ============================ modals ============================ */
function modal(html, cls = "") {
  closeModal();
  const el = document.createElement("div");
  el.className = "scrim"; el.id = "modal";
  el.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  el.addEventListener("mousedown", (e) => { if (e.target === el) closeModal(); });
  document.body.appendChild(el);
  el.querySelector("input,textarea,select,button")?.focus();
  return el;
}
const closeModal = () => $("#modal")?.remove();
addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeDrawer(); } });

const slugPreview = (n) => {
  const s = n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
  return s.length >= 2 ? s : "lead";
};

function leadForm(l = {}) {
  return `
  <div class="field"><label for="f-name">Full name</label><input id="f-name" required maxlength="80" placeholder="e.g. Ali Raza" value="${esc(l.name || "")}" /></div>
  <div class="grid2">
    <div class="field"><label for="f-wa">WhatsApp number</label><input id="f-wa" inputmode="tel" placeholder="0300 1234567" value="${esc(l.whatsapp ? "+" + l.whatsapp : "")}" /></div>
    <div class="field"><label for="f-city">City <span class="opt">(optional)</span></label><input id="f-city" maxlength="60" placeholder="Lahore" value="${esc(l.city || "")}" /></div>
  </div>
  <div class="field"><label for="f-email">Email <span class="opt">(optional)</span></label><input id="f-email" type="email" maxlength="120" value="${esc(l.email || "")}" /></div>
  <div class="field"><label for="f-photo-file">Profile photo <span class="opt">(optional — shown on the website and illustration PDF)</span></label>
    <div class="photo-pick">
      <span class="av lg" id="photo-pv">${l.photo_url ? `<img src="${esc(l.photo_url)}" alt="">` : "?"}</span>
      <input id="f-photo-file" type="file" accept="image/*" />
      <button type="button" class="btn btn-ghost btn-sm" data-photo-clear>Remove</button>
    </div>
    <input id="f-photo" type="hidden" value="${esc(l.photo_url || "")}" />
  </div>
  <div class="field"><label for="f-notes">Private notes <span class="opt">(never shown on the demo)</span></label><textarea id="f-notes" maxlength="1000">${esc(l.notes || "")}</textarea></div>`;
}
/* Photo upload: cropped to 4:5 and shrunk in the browser (about 20–40 KB) before saving. */
const shrinkPhoto = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const W = 360, H = 450, scale = Math.max(W / img.width, H / img.height);
    const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    x.drawImage(img, (W - img.width * scale) / 2, (H - img.height * scale) * 0.2, img.width * scale, img.height * scale);
    URL.revokeObjectURL(url);
    resolve(c.toDataURL("image/jpeg", 0.82));
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That file isn't a readable image.")); };
  img.src = url;
});
function setPhoto(value) {
  $("#f-photo").value = value;
  $("#photo-pv").innerHTML = value ? `<img src="${esc(value)}" alt="">` : "?";
}
document.addEventListener("change", async (e) => {
  if (e.target.id !== "f-photo-file" || !e.target.files[0]) return;
  try { setPhoto(await shrinkPhoto(e.target.files[0])); $("#lead-err").textContent = ""; }
  catch (err) { $("#lead-err").textContent = err.message; }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-photo-clear]")) return;
  setPhoto(""); $("#f-photo-file").value = "";
});

const readForm = () => ({
  name: $("#f-name").value, whatsapp: $("#f-wa").value, city: $("#f-city").value,
  email: $("#f-email").value, photo_url: $("#f-photo").value, notes: $("#f-notes").value,
});

function newLeadModal() {
  const el = modal(`<h2>New lead</h2><p class="muted small" style="margin:0 0 14px">Fill in what you know. The demo website is built around these details.</p>
    <form id="lead-form">${leadForm()}
    <p class="small muted" style="margin:-4px 0 6px">Link will be: <strong id="slug-pv">${esc(location.host)}/…</strong></p>
    <p class="err" id="lead-err" role="alert"></p>
    <div class="modal-actions"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="lead-save">Create demo link</button></div></form>`);
  $("#f-name", el).addEventListener("input", (e) => { $("#slug-pv").textContent = `${location.host}/${e.target.value.trim() ? slugPreview(e.target.value) : "…"}`; });
  $("#lead-form", el).addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("#lead-save"); b.disabled = true; b.textContent = "Creating…";
    try {
      const { lead } = await api("/api/leads", { method: "POST", data: readForm() });
      S.leads.unshift(lead); renderAll();
      sentModal(lead, true);
    } catch (err) { $("#lead-err").textContent = err.message; b.disabled = false; b.textContent = "Create demo link"; }
  });
}

/* Shown right after creating a lead: copy / preview / send via WhatsApp */
function sentModal(l, fresh = false) {
  modal(`<h2>${fresh ? "Demo link ready 🎉" : "Share with " + esc(l.name)}</h2>
    <p class="muted small" style="margin:0">${fresh ? `A personalised website for <strong>${esc(l.name)}</strong> is live at:` : "Personal link:"}</p>
    <div class="linkbox"><code>${esc(linkOf(l))}</code><button class="btn btn-ghost btn-sm" data-copy="${l.id}">${I.copy} Copy</button></div>
    <p class="sec-t" style="margin-top:14px">Message</p><div class="msg" id="msg-pv">${esc(fillTemplate(l))}</div>
    <div class="modal-actions">
      <button class="btn btn-ghost" data-copy-msg="${l.id}">Copy message</button>
      <a class="btn btn-ghost" href="${esc(linkOf(l))}" target="_blank" rel="noopener">${I.ext} Preview</a>
      ${l.whatsapp ? `<a class="btn btn-wa" data-send="${l.id}" href="${esc(waSendUrl(l))}" target="_blank" rel="noopener">${I.wa} Send on WhatsApp</a>` : `<button class="btn btn-wa" disabled title="Add a WhatsApp number to send directly">${I.wa} No number</button>`}
    </div>
    <p class="small muted" style="margin:10px 0 0">Previewing from this dashboard is not counted as a view. “Send on WhatsApp” marks the lead as <em>Link sent</em>.</p>`);
}

function templateModal() {
  modal(`<h2>Message template</h2><p class="muted small" style="margin:0 0 12px">Used by “Send on WhatsApp”. Use <code>{first}</code>, <code>{name}</code> and <code>{link}</code>. Saved in this browser.</p>
    <textarea id="tpl" rows="6" maxlength="800">${esc(getTemplate())}</textarea>
    <div class="modal-actions"><button class="btn btn-ghost" data-tpl-reset>Reset</button><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" data-tpl-save>Save</button></div>`);
}

/* ---------- CSV import ---------- */
function parseCSV(text) {
  const rows = []; let row = [], cur = "", q = false;
  text = text.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.some((v) => v.trim())) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((v) => v.trim())) rows.push(row);
  return rows;
}
const ALIASES = { name: ["name", "full name", "fullname", "agent", "advisor", "lead"], whatsapp: ["whatsapp", "phone", "mobile", "number", "contact", "cell", "whatsapp number"], city: ["city", "location", "town"], email: ["email", "e-mail", "mail"], photo_url: ["photo", "photo_url", "photo url", "image", "picture"], notes: ["notes", "note", "remarks", "comment"] };
function csvToRows(text) {
  const t = parseCSV(text);
  if (t.length < 2) return [];
  const head = t[0].map((h) => h.trim().toLowerCase());
  const idx = {}; for (const [k, names] of Object.entries(ALIASES)) idx[k] = head.findIndex((h) => names.includes(h));
  if (idx.name < 0) throw new Error("Couldn't find a “name” column in the first row.");
  return t.slice(1).map((r) => Object.fromEntries(Object.keys(ALIASES).map((k) => [k, idx[k] >= 0 ? (r[idx[k]] || "").trim() : ""])));
}
function importModal() {
  modal(`<h2>Import leads from CSV</h2>
    <p class="muted small" style="margin:0 0 12px">First row = column names. We look for <strong>name</strong> (required), <strong>whatsapp</strong>, city, email, photo, notes. Up to 500 rows. Excel: use <em>Save as → CSV</em>.</p>
    <label class="drop" id="drop" for="csv-file"><strong>Choose a CSV file</strong><br><span class="small muted">or drag it here</span><input id="csv-file" type="file" accept=".csv,text/csv" hidden /></label>
    <p class="small" style="margin:8px 0 0"><a href="#" data-sample>Download a sample file</a></p>
    <div id="imp-pv"></div><p class="err" id="imp-err" role="alert"></p>
    <div class="modal-actions"><button class="btn btn-ghost" data-close>Close</button><button class="btn btn-primary" id="imp-go" disabled>Import</button></div>`, "wide");
  const drop = $("#drop"); let rows = [];
  const onFile = async (file) => {
    $("#imp-err").textContent = "";
    try {
      rows = csvToRows(await file.text());
      if (!rows.length) throw new Error("No data rows found.");
      if (rows.length > 500) throw new Error(`File has ${rows.length} rows; import at most 500 at a time.`);
      $("#imp-pv").innerHTML = `<p class="sec-t">${rows.length} lead${rows.length === 1 ? "" : "s"} found — preview</p><div class="tbl-scroll"><table class="pv"><thead><tr><th>Name</th><th>WhatsApp</th><th>City</th><th>Email</th></tr></thead><tbody>${rows.slice(0, 6).map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(r.whatsapp)}</td><td>${esc(r.city)}</td><td>${esc(r.email)}</td></tr>`).join("")}</tbody></table></div>${rows.length > 6 ? `<p class="small muted">…and ${rows.length - 6} more</p>` : ""}`;
      $("#imp-go").disabled = false; $("#imp-go").textContent = `Import ${rows.length}`;
    } catch (e) { rows = []; $("#imp-pv").innerHTML = ""; $("#imp-err").textContent = e.message; $("#imp-go").disabled = true; }
  };
  $("#csv-file").addEventListener("change", (e) => e.target.files[0] && onFile(e.target.files[0]));
  ["dragover", "dragenter"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => e.dataTransfer.files[0] && onFile(e.dataTransfer.files[0]));
  $("#imp-go").addEventListener("click", async () => {
    const b = $("#imp-go"); b.disabled = true; b.textContent = "Importing…";
    try {
      const r = await api("/api/import", { method: "POST", data: { rows } });
      await load();
      $("#imp-pv").innerHTML = `<p class="sec-t">Done</p><p><strong>${r.created}</strong> lead${r.created === 1 ? "" : "s"} created with personal links.${r.skipped.length ? ` <strong>${r.skipped.length}</strong> skipped:` : ""}</p>${r.skipped.length ? `<ul class="small">${r.skipped.slice(0, 20).map((s) => `<li>Row ${s.row}${s.name ? " (" + esc(s.name) + ")" : ""}: ${esc(s.reason)}</li>`).join("")}</ul>` : ""}`;
      b.textContent = "Imported"; $("#drop").style.display = "none";
    } catch (e) { $("#imp-err").textContent = e.message; b.disabled = false; b.textContent = `Import ${rows.length}`; }
  });
}

/* ---------- CSV export ---------- */
function exportCSV() {
  const cols = ["name", "whatsapp", "city", "email", "link", "status", "views", "seconds_on_site", "max_scroll_pct", "actions", "last_seen", "notes"];
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [cols.join(","), ...S.leads.map((l) => [l.name, l.whatsapp, l.city, l.email, linkOf(l), l.status, l.views, l.total_seconds, l.max_scroll, l.actions, l.last_viewed_at || "", l.notes].map(q).join(","))];
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv" })), download: `leads-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click(); URL.revokeObjectURL(a.href);
}
function sampleCSV() {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["name,whatsapp,city,email\nAli Raza,0300 1234567,Lahore,ali@example.com\nSana Khan,0321 7654321,Karachi,\n"], { type: "text/csv" })), download: "leads-sample.csv" });
  a.click(); URL.revokeObjectURL(a.href);
}

/* ============================ lead drawer ============================ */
const closeDrawer = () => { $("#drawer")?.remove(); S.openId = null; };

async function openDrawer(id) {
  S.openId = id;
  $("#drawer")?.remove();
  const wrap = document.createElement("div");
  wrap.className = "drawer-wrap"; wrap.id = "drawer";
  wrap.addEventListener("mousedown", (e) => { if (e.target === wrap) closeDrawer(); });
  wrap.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true"><p class="muted">Loading…</p></aside>`;
  document.body.appendChild(wrap);
  try {
    const { lead, events } = await api(`/api/leads?id=${id}`);
    if (S.openId !== id) return;
    drawerBody(wrap.firstElementChild, lead, events);
  } catch (e) { closeDrawer(); toast(e.message); }
}

function evText(e) {
  const m = e.meta || {};
  if (e.type === "view") return [`Opened the website`, [m.device, m.ref && m.ref !== "direct" ? "via " + m.ref : m.ref === "direct" ? "direct" : ""].filter(Boolean).join(" · ")];
  if (e.type === "leave") return [`Spent ${dur(m.secs)} on the site`, `scrolled ${m.scroll || 0}%`];
  if (e.type === "section") return [`Looked at “${SECTION[m.id] || m.id}”`, ""];
  if (e.type.startsWith("act_")) return [ACT[e.type] || e.type, e.type === "act_finder" && m.label ? m.label : ""];
  return [e.type, ""];
}

function drawerBody(el, l, events) {
  const e = engagement(l);
  const sections = [...new Set(events.filter((x) => x.type === "section").map((x) => SECTION[x.meta?.id] || x.meta?.id))];
  const dev = events.find((x) => x.type === "view")?.meta || {};
  el.innerHTML = `
  <div class="drawer-head"><div class="av lg">${l.photo_url ? `<img src="${esc(l.photo_url)}" alt="" onerror="this.remove()">` : esc(initials(l.name))}</div>
    <div><h2 style="font-size:1.25rem">${esc(l.name)}</h2><span class="badge b-${e.key}">${e.label}</span></div>
    <button class="x" data-close-drawer aria-label="Close">×</button></div>
  <div class="linkbox"><code>${esc(linkOf(l))}</code><button class="btn btn-ghost btn-sm" data-copy="${l.id}">${I.copy}</button><a class="btn btn-ghost btn-sm" href="${esc(linkOf(l))}" target="_blank" rel="noopener" aria-label="Preview">${I.ext}</a></div>
  <div class="modal-actions" style="justify-content:flex-start;margin:0 0 4px">
    ${l.whatsapp ? `<a class="btn btn-wa" data-send="${l.id}" href="${esc(waSendUrl(l))}" target="_blank" rel="noopener">${I.wa} Send link</a>` : ""}
    ${l.whatsapp ? `<a class="btn btn-ghost" href="https://wa.me/${l.whatsapp}" target="_blank" rel="noopener">Open chat</a>` : ""}
    <button class="btn btn-ghost" data-edit="${l.id}">Edit</button>
    <button class="btn btn-danger" data-del="${l.id}">Delete</button>
  </div>
  <div class="mini-kpis"><div><b>${l.views}</b><span>Views</span></div><div><b>${dur(l.total_seconds)}</b><span>Time</span></div><div><b>${l.max_scroll}%</b><span>Scrolled</span></div><div><b>${l.actions}</b><span>Actions</span></div></div>
  <p class="sec-t" style="margin-top:6px">Details</p>
  <dl class="dl"><dt>WhatsApp</dt><dd>${l.whatsapp ? "+" + esc(l.whatsapp) : "—"}</dd><dt>City</dt><dd>${esc(l.city || "—")}</dd><dt>Email</dt><dd>${esc(l.email || "—")}</dd>
  <dt>Created</dt><dd>${dt(l.created_at)}</dd><dt>First opened</dt><dd>${l.first_viewed_at ? dt(l.first_viewed_at) : "—"}</dd><dt>Last seen</dt><dd>${l.last_viewed_at ? dt(l.last_viewed_at) : "—"}</dd>
  ${dev.device ? `<dt>Device</dt><dd>${esc(dev.device)}${dev.tz ? " · " + esc(dev.tz) : ""}</dd>` : ""}
  ${l.notes ? `<dt>Notes</dt><dd>${esc(l.notes)}</dd>` : ""}</dl>
  ${sections.length ? `<p class="sec-t">Sections viewed</p><p class="small">${sections.map(esc).join(" · ")}</p>` : ""}
  <p class="sec-t">Activity</p>
  ${events.length ? `<ul class="tl">${events.map((x) => { const [a, b] = evText(x); return `<li class="${x.type.startsWith("act_") ? "act" : ""}"><strong>${esc(a)}</strong>${b ? ` <span class="muted">— ${esc(b)}</span>` : ""}<time>${dt(x.created_at)}</time></li>`; }).join("")}</ul>` : `<p class="muted small">No activity yet. Once ${esc(l.name.split(" ")[0])} opens the link, everything they do shows up here.</p>`}`;
}

function editModal(l) {
  modal(`<h2>Edit ${esc(l.name)}</h2><p class="muted small" style="margin:0 0 14px">The link stays <strong>${esc(shortLink(l))}</strong>; the website updates instantly.</p>
    <form id="edit-form">${leadForm(l)}<p class="err" id="lead-err" role="alert"></p>
    <div class="modal-actions"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="lead-save">Save</button></div></form>`);
  $("#edit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("#lead-save"); b.disabled = true; b.textContent = "Saving…";
    try {
      const { lead } = await api(`/api/leads?id=${l.id}`, { method: "PATCH", data: readForm() });
      S.leads = S.leads.map((x) => (x.id === lead.id ? lead : x)); renderAll(); closeModal(); toast("Saved");
      if (S.openId === lead.id) openDrawer(lead.id);
    } catch (err) { $("#lead-err").textContent = err.message; b.disabled = false; b.textContent = "Save"; }
  });
}

async function setStatus(id, status) {
  const l = S.leads.find((x) => x.id === id); if (!l) return;
  const prev = l.status; l.status = status; renderStats();
  try { const { lead } = await api(`/api/leads?id=${id}`, { method: "PATCH", data: { status } }); Object.assign(l, lead); }
  catch (e) { l.status = prev; renderAll(); toast(e.message); }
}

/* ============================ events ============================ */
document.addEventListener("click", async (e) => {
  const t = e.target;
  const act = t.closest("[data-act]")?.dataset.act;
  if (act === "new") return newLeadModal();
  if (act === "import") return importModal();
  if (act === "template") return templateModal();
  if (act === "export") return exportCSV();
  if (act === "logout") { await api("/api/auth", { method: "DELETE" }).catch(() => {}); return showLogin(); }

  if (t.closest("[data-close]")) return closeModal();
  if (t.closest("[data-close-drawer]")) return closeDrawer();
  if (t.closest("[data-sample]")) { e.preventDefault(); return sampleCSV(); }

  const chip = t.closest("[data-chip]");
  if (chip) { S.filter = chip.dataset.chip; renderStats(); return renderTable(); }

  const cp = t.closest("[data-copy]");
  if (cp) { e.stopPropagation(); const l = S.leads.find((x) => x.id === cp.dataset.copy); return l && copy(linkOf(l)); }
  const cm = t.closest("[data-copy-msg]");
  if (cm) { const l = S.leads.find((x) => x.id === cm.dataset.copyMsg); return l && copy(fillTemplate(l), "Message copied"); }

  const send = t.closest("[data-send]");
  if (send) { const l = S.leads.find((x) => x.id === send.dataset.send); if (l && l.status === "new") setStatus(l.id, "sent"); return; } // let the link open

  if (t.closest("[data-tpl-save]")) { try { localStorage.setItem(TEMPLATE_KEY, $("#tpl").value.trim() || DEFAULT_TEMPLATE); } catch {} closeModal(); return toast("Template saved"); }
  if (t.closest("[data-tpl-reset]")) { $("#tpl").value = DEFAULT_TEMPLATE; return; }

  const ed = t.closest("[data-edit]");
  if (ed) { const l = S.leads.find((x) => x.id === ed.dataset.edit); return l && editModal(l); }
  const del = t.closest("[data-del]");
  if (del) {
    const l = S.leads.find((x) => x.id === del.dataset.del); if (!l) return;
    if (!confirm(`Delete ${l.name}? Their link will stop working and all tracking history is removed.`)) return;
    try { await api(`/api/leads?id=${l.id}`, { method: "DELETE" }); S.leads = S.leads.filter((x) => x.id !== l.id); closeDrawer(); renderAll(); toast("Lead deleted"); }
    catch (err) { toast(err.message); }
    return;
  }

  if (t.closest("select,a,button,input")) return;
  const row = t.closest("tr[data-id]");
  if (row) openDrawer(row.dataset.id);
});
document.addEventListener("change", (e) => { const s = e.target.closest("[data-status]"); if (s) setStatus(s.dataset.status, s.value); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches?.("tr[data-id]")) openDrawer(e.target.dataset.id);
});

/* ============================ boot ============================ */
async function boot() {
  let ok = false;
  try { ok = (await api("/api/auth")).ok; } catch (e) {
    $("#root").innerHTML = `<main class="login"><div class="login-card"><h1>Can't reach the server</h1><p class="muted">${esc(e.message)}</p><p class="small muted">If you're running <code>npm run dev</code>, use <code>npx vercel dev</code> instead so the /api routes exist.</p></div></main>`;
    return;
  }
  if (!ok) return showLogin();
  shell();
  $("#table").innerHTML = `<div class="empty">Loading…</div>`;
  await load(false);
  clearInterval(showLogin.poll);
  showLogin.poll = setInterval(() => { if (!document.hidden && !$("#modal")) load(true); }, 30000);
}
boot();
