// "Policy illustration" section.
// One card, two views: (1) a compact form, (2) the illustration sheet, laid out like the PDF.
import "../styles/calculator.css";
import { PLANS, illustrate, rs, MIN_AGE, MAX_AGE } from "./illustration.js";
import { buildPdf, pdfName } from "./pdf.js";
import { esc, icon, waIcon, waDigits } from "./util.js";

const QUICK = [[300000, "3 Lac"], [500000, "5 Lac"], [1000000, "10 Lac"], [2000000, "20 Lac"]];
const available = PLANS.filter((p) => !p.disabled);
const comma = (v) => (v ? Number(v).toLocaleString("en-US") : "");

/** Everything the agent uses to market themselves, taken from the (personalised) site config. */
function advisorCard(agent) {
  const slug = window.__LEAD__?.slug;
  const wa = waDigits(agent.whatsapp);
  return {
    name: agent.name, initials: agent.initials, role: agent.role, photo: agent.photo,
    phone: agent.phone || (wa ? "+" + wa : ""), whatsapp: wa, email: agent.email, city: agent.officeLocation,
    website: slug ? `${location.host}/${slug}` : "", websiteUrl: slug ? `${location.origin}/${slug}` : "",
    services: agent.services.map((s) => s.title.replace("Child Education & Marriage Planning", "Child Education & Marriage")),
  };
}

export const calculatorSection = (agent) => `
<section id="illustration" class="section section-soft ill" aria-labelledby="ill-h">
  <div class="container ill-wrap">
    <div class="section-head center reveal"><p class="kicker">Premium calculator</p><h2 id="ill-h">Get your policy illustration</h2>
      <p>Premium, bonuses and cover on a one-page PDF, prepared by ${esc(agent.name)}.</p></div>

    <form class="ill-card ill-form" id="ill-form" novalidate>
      <fieldset>
        <legend>Client details</legend>
        <div class="ill-row">
          <div class="field"><label for="ill-title">Title</label><select id="ill-title"><option>Mr.</option><option>Ms.</option></select></div>
          <div class="field"><label for="ill-name">Full name</label><input id="ill-name" maxlength="50" autocomplete="name" placeholder="e.g. Ahmed Khan" /></div>
          <div class="field"><label for="ill-age">Age</label><input id="ill-age" type="number" inputmode="numeric" min="${MIN_AGE}" max="${MAX_AGE}" placeholder="${MIN_AGE}–${MAX_AGE}" /></div>
        </div>
      </fieldset>
      <fieldset>
        <legend>Choose a plan</legend>
        <div class="ill-plans">
          ${available.map((p, i) => `<label class="ill-plan"><input type="radio" name="ill-plan" value="${esc(p.id)}" ${i === 0 ? "checked" : ""} /><span><strong>${esc(p.label.replace(/ \(.*\)/, "").replace("Golden Endowment", "Golden"))}</strong><small>${p.term} years</small></span></label>`).join("")}
        </div>
      </fieldset>
      <fieldset>
        <legend>Sum assured</legend>
        <div class="ill-sumrow">
          <div class="ill-money"><b aria-hidden="true">Rs</b><input id="ill-sum" inputmode="numeric" autocomplete="off" value="500,000" aria-label="Sum assured in rupees" /></div>
          <div class="ill-quick">${QUICK.map(([v, l]) => `<button type="button" data-sum="${v}" aria-pressed="${v === 500000}">${l}</button>`).join("")}</div>
        </div>
      </fieldset>
      <p class="ill-err" id="ill-err" role="alert"></p>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Generate illustration ${icon("arrow")}</button>
      <p class="ill-priv">The client's name and age stay on this device. Takaful plans are coming soon.</p>
    </form>

    <div id="ill-out" tabindex="-1" hidden></div>
  </div>
</section>`;

function resultView(r, title, agent, card) {
  const contact = (label, value, href) => value ? `<li><small>${label}</small>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(value)}</a>` : `<span>${esc(value)}</span>`}</li>` : "";
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return `
  <div class="ill-toolbar">
    <button type="button" class="ill-back" data-ill="edit">${icon("back")} Edit details</button>
    <div class="ill-acts">
      <button type="button" class="btn btn-wa ill-dl" data-ill="wa">${waIcon} WhatsApp PDF</button>
      <button type="button" class="btn btn-primary ill-dl" data-ill="pdf">${icon("doc")} Download PDF</button>
    </div>
  </div>
  <p class="ill-hint" id="ill-hint" role="status"></p>
  <p class="ill-err" id="ill-pdf-err" role="alert"></p>

  <article class="ill-card ill-sheet">
    <header class="ill-band">
      ${agent.stateLifeLogo ? `<span class="ill-logo"><img src="${esc(agent.stateLifeLogo)}" alt="State Life logo" /></span>` : "<span></span>"}
      <div><h3>${r.plan.takaful ? "Takaful" : "Policy"} Illustration</h3><p>${date}</p></div>
    </header>
    <div class="ill-body">
      <div class="ill-parties">
        <div><small>Prepared for</small><strong>${esc(title)} ${esc(r.name)}</strong></div>
        <div><small>Prepared by</small><strong>${esc(card.name)}</strong></div>
      </div>
      <dl class="ill-facts">
        <div><dt>Plan</dt><dd>${esc(r.plan.label)}</dd></div>
        <div><dt>Age</dt><dd>${r.age} years</dd></div>
        <div><dt>Sum assured</dt><dd>${rs(r.sum)}</dd></div>
        <div class="hl"><dt>Annual premium (approx.)</dt><dd>${rs(r.premium)}</dd></div>
      </dl>

      <h4><span>1</span> ${r.bonus ? "Bonus schedule and maturity" : "Benefits"}</h4>
      ${r.bonus ? `
      <table class="ill-table">
        <thead><tr><th scope="col">Period</th><th scope="col">Per year × years</th><th scope="col">Amount</th></tr></thead>
        <tbody>${r.bonus.rows.map((b) => `<tr><td>${esc(b.label)}<small class="ill-calc">${comma(b.perYear)} × ${b.years}</small></td><td>${comma(b.perYear)} × ${b.years}</td><td>${rs(b.total)}</td></tr>`).join("")}
          <tr class="ill-tr-total"><td>Total bonuses</td><td></td><td>${rs(r.bonus.total)}</td></tr>
          <tr class="ill-tr-total"><td>Sum assured</td><td></td><td>${rs(r.sum)}</td></tr></tbody>
      </table>
      <div class="ill-maturity"><span>Illustrated maturity value</span><strong>${rs(r.bonus.maturity)}</strong></div>
      <p class="ill-note">Current bonus rates are used. Future bonuses depend on future actuarial valuation and are not guaranteed.</p>`
      : `<p class="ill-note">Bonus figures are not shown for this plan.</p>`}

      <h4><span>2</span> Your family's protection</h4>
      <div class="ill-cover">
        <div><small>On death during the term</small><strong>${rs(r.sum)}</strong><p>Sum assured${r.bonus ? " plus bonuses" : ""}, as per policy terms</p></div>
        <div><small>On accidental death</small><strong>${rs(r.sum * 2)}</strong><p>Only with the ADB rider at extra premium</p></div>
      </div>
      <p class="ill-note">Ask about the loan facility and automatic premium loan, and read the official policy conditions before you decide.</p>
    </div>

    <footer class="ill-foot">
      <div class="ill-who">
        ${card.photo ? `<img src="${esc(card.photo)}" alt="" />` : `<span class="ill-av">${esc(card.initials)}</span>`}
        <div><strong>${esc(card.name)}</strong><em>${esc(card.role)}</em><p>Plan your family's future with confidence.<br>Free, no-obligation consultation.</p></div>
      </div>
      <div class="ill-cta">
        ${card.phone ? `<a class="btn btn-gold" href="tel:${esc(card.phone.replace(/[^\d+]/g, ""))}">${icon("phone")} Call</a>` : ""}
        ${card.whatsapp ? `<a class="btn btn-wa" href="https://wa.me/${esc(card.whatsapp)}" target="_blank" rel="noopener noreferrer">${waIcon} WhatsApp</a>` : ""}
      </div>
      <ul class="ill-contact">
        ${contact("Phone", card.phone, card.phone && "tel:" + card.phone.replace(/[^\d+]/g, ""))}
        ${contact("WhatsApp", card.whatsapp && "+" + card.whatsapp, card.whatsapp && "https://wa.me/" + card.whatsapp)}
        ${contact("Email", card.email, card.email && "mailto:" + card.email)}
        ${contact("City", card.city)}
        ${contact("Website", card.website, card.websiteUrl)}
      </ul>
      <p class="ill-services">${card.services.map((s) => `<span>${esc(s)}</span>`).join("")}</p>
    </footer>
  </article>`;
}

const summary = (r, title, card) => [
  `${r.plan.takaful ? "Takaful" : "Policy"} illustration for ${title} ${r.name}`,
  `Plan: ${r.plan.label}`, `Age: ${r.age}`, `Sum assured: ${rs(r.sum)}`, `Annual premium (approx.): ${rs(r.premium)}`,
  r.bonus ? `Illustrated maturity (current bonus rates, not guaranteed): ${rs(r.bonus.maturity)}` : null,
  "", `Your advisor: ${card.name}`, card.phone ? `Call / WhatsApp: ${card.phone}` : null, card.websiteUrl || null,
  "", "Estimate only, not an official State Life document.",
].filter((x) => x !== null).join("\n");

/** Loads an image as a PNG data URL for the PDF; `round` crops it to a circle. Resolves null if it can't. */
const toDataUrl = (src, round = false) => new Promise((done) => {
  if (!src) return done(null);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const c = document.createElement("canvas"), x = c.getContext("2d");
    if (round) {
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      c.width = c.height = 400;
      x.beginPath(); x.arc(200, 200, 200, 0, Math.PI * 2); x.clip();
      x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) * 0.2, s, s, 0, 0, 400, 400);
    } else {
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      x.drawImage(img, 0, 0);
    }
    try { done(c.toDataURL("image/png")); } catch { done(null); }
  };
  img.onerror = () => done(null);
  img.src = src;
});

export function initCalculator(agent, { track }) {
  const form = document.getElementById("ill-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const section = $("illustration"), out = $("ill-out"), err = $("ill-err"), sumEl = $("ill-sum");
  const card = advisorCard(agent);
  let last = null; // { r, title }
  let pdfPromise = null;

  // Keep the floating WhatsApp bubble from covering the calculator
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => document.body.classList.toggle("in-calc", e.isIntersecting), { rootMargin: "-25% 0px -25% 0px" }).observe(section);
  }

  const digits = () => sumEl.value.replace(/\D/g, "").slice(0, 9);
  const markQuick = () => form.querySelectorAll("[data-sum]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sum === digits())));
  const toTop = () => section.scrollIntoView({ behavior: "smooth", block: "start" });
  const show = (result) => { form.hidden = result; out.hidden = !result; };

  form.addEventListener("input", (e) => {
    err.textContent = "";
    if (e.target === sumEl) { sumEl.value = comma(digits()); markQuick(); }
  });
  form.querySelector(".ill-quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sum]"); if (!b) return;
    err.textContent = "";
    sumEl.value = comma(b.dataset.sum); markQuick();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    err.textContent = "";
    const title = $("ill-title").value;
    let r;
    try {
      r = illustrate({ name: $("ill-name").value, age: Number($("ill-age").value), planId: form.querySelector('[name="ill-plan"]:checked')?.value, sum: Number(digits()) });
    } catch (x) { err.textContent = x.message; return; }
    last = { r, title };
    pdfPromise = null;
    out.innerHTML = resultView(r, title, agent, card);
    show(true);
    out.focus({ preventScroll: true });
    toTop();
    makePdf().catch(() => {}); // prepare it now so sharing can start the moment the button is tapped
    track("act_illustration", r.plan.id); // plan only; the client's name and age are never sent
  });

  // Build the PDF once per result (the library is only downloaded when first needed)
  const makePdf = () => (pdfPromise ||= (async () => {
    const [{ jsPDF }, logo, photo] = await Promise.all([import("jspdf"), toDataUrl(agent.stateLifeLogo), toDataUrl(card.photo, true)]);
    return buildPdf(jsPDF, { result: last.r, title: last.title, card, logo, photo });
  })().catch((e) => { pdfPromise = null; throw e; }));

  const canShareFile = () => { try { return !!navigator.canShare?.({ files: [new File([""], "x.pdf", { type: "application/pdf" })] }); } catch { return false; } };

  out.addEventListener("click", async (e) => {
    const el = e.target.closest("[data-ill]");
    if (!el || !last) return;
    const act = el.dataset.ill;
    if (act === "edit") { show(false); return toTop(); }
    // WhatsApp cannot receive a file from a web link. Share the file where the device allows it;
    // otherwise download it and open WhatsApp so it can be attached (window opened now to avoid pop-up blocking).
    const share = act === "wa" && canShareFile();
    const chat = act === "wa" && !share ? window.open("about:blank", "_blank") : null;
    if (chat) chat.opener = null;
    $("ill-pdf-err").textContent = $("ill-hint").textContent = "";
    el.disabled = true;
    try {
      const doc = await makePdf();
      if (share) await navigator.share({ files: [new File([doc.output("blob")], pdfName(last.r), { type: "application/pdf" })] });
      else {
        doc.save(pdfName(last.r));
        if (act === "wa") {
          const url = "https://wa.me/?text=" + encodeURIComponent(`Your ${last.r.plan.takaful ? "Takaful" : "policy"} illustration from ${card.name} is attached.`);
          if (chat) chat.location.href = url;
          $("ill-hint").textContent = "PDF downloaded. Attach it in the WhatsApp chat using the paperclip button.";
        }
      }
    } catch (x) {
      chat?.close();
      if (x?.name === "NotAllowedError") $("ill-hint").textContent = "PDF is ready. Tap WhatsApp PDF once more to send it.";
      else if (x?.name !== "AbortError") $("ill-pdf-err").textContent = "Couldn't create the PDF. Please try again.";
    } finally { el.disabled = false; }
  });
}
