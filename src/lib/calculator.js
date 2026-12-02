// "Policy illustration" section.
// One card, two views: (1) a compact form, (2) the illustration sheet, laid out like the PDF.
import "../styles/calculator.css";
import { PLANS, illustrate, rs, MIN_AGE, MAX_AGE } from "./illustration.js";
import { buildPdf, pdfName } from "./pdf.js";
import { STRINGS } from "./i18n.js";
import { canvasDocFor } from "./canvasdoc.js";
import { esc, icon, waIcon, waDigits } from "./util.js";

const QUICK = [[300000, "3 Lac"], [500000, "5 Lac"], [1000000, "10 Lac"], [2000000, "20 Lac"]];
const available = PLANS.filter((p) => !p.disabled);
const comma = (v) => (v ? Number(v).toLocaleString("en-US") : "");

/** Everything the agent uses to market themselves, taken from the (personalised) site config. */
function advisorCard(agent) {
  const wa = waDigits(agent.whatsapp);
  return {
    name: agent.name, initials: agent.initials, role: agent.role, photo: agent.photo,
    phone: agent.phone || (wa ? "+" + wa : ""), email: agent.email, address: agent.officeLocation,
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
      <fieldset>
        <legend>Illustration language</legend>
        <div class="ill-lang">
          <label class="ill-plan"><input type="radio" name="ill-lang" value="en" checked /><span><strong>English</strong></span></label>
          <label class="ill-plan"><input type="radio" name="ill-lang" value="ur" /><span><strong class="ur" lang="ur">اردو</strong></span></label>
        </div>
      </fieldset>
      <p class="ill-err" id="ill-err" role="alert"></p>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Generate illustration ${icon("arrow")}</button>
      <p class="ill-priv">The client's name and age stay on this device. Takaful plans are coming soon.</p>
    </form>

    <div id="ill-out" tabindex="-1" hidden></div>
  </div>
</section>`;

function resultView(r, title, agent, card, lang) {
  const s = STRINGS[lang], money = s.money, o = r.outlook;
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

  <article class="ill-card ill-sheet" lang="${s.code}" dir="${s.dir}">
    <header class="ill-band">
      ${agent.stateLifeLogo ? `<span class="ill-logo"><img src="${esc(agent.stateLifeLogo)}" alt="State Life logo" /></span>` : "<span></span>"}
      <div><h3>${s.docTitle(r.plan.takaful)}</h3><p>${s.date(new Date())}</p></div>
    </header>
    <div class="ill-body">
      <div class="ill-parties">
        <div><small>${s.preparedFor}</small><strong>${esc(s.person(title, r.name))}</strong></div>
        <div><small>${s.preparedBy}</small><strong>${esc(card.name)}</strong></div>
      </div>
      <dl class="ill-facts">
        <div><dt>${s.plan}</dt><dd>${esc(s.planName(r.plan))}</dd></div>
        <div><dt>${s.age}</dt><dd>${s.years(r.age)}</dd></div>
        <div><dt>${s.sum}</dt><dd>${money(r.sum)}</dd></div>
        <div class="hl"><dt>${s.premium}</dt><dd>${money(r.premium)}</dd></div>
      </dl>
      <p class="ill-spread">${s.spread(`<strong>${money(o.perMonth)}</strong>`, `<strong>${money(o.perDay)}</strong>`)}</p>

      <h4><span>1</span> ${r.bonus ? s.bonusTitle : s.benefits}</h4>
      ${r.bonus ? `
      <table class="ill-table">
        <thead><tr><th scope="col">${s.period}</th><th scope="col">${s.perYear}</th><th scope="col">${s.amount}</th></tr></thead>
        <tbody>${r.bonus.rows.map((b) => `<tr><td>${esc(s.row(b))}<small class="ill-calc"><bdi>${comma(b.perYear)} × ${b.years}</bdi></small></td><td><bdi>${comma(b.perYear)} × ${b.years}</bdi></td><td>${money(b.total)}</td></tr>`).join("")}
          <tr class="ill-tr-total"><td>${s.totalBonus}</td><td></td><td>${money(r.bonus.total)}</td></tr>
          <tr class="ill-tr-total"><td>${s.sum}</td><td></td><td>${money(r.sum)}</td></tr></tbody>
      </table>
      <div class="ill-maturity"><span>${s.maturityValue(o.maturityYear, o.ageAtMaturity)}</span><strong>${money(r.bonus.maturity)}</strong></div>
      <p class="ill-note">${s.bonusNote}</p>`
      : `<p class="ill-note">${s.noBonus}</p>`}

      ${o.timeline.length ? `
      <h4><span>2</span> ${o.totalPaid ? s.payGetTitle : s.timelineTitle}</h4>
      ${o.totalPaid ? `<div class="ill-payget">
        <div><small>${s.youPay(o.payYears)}</small><strong>${money(o.totalPaid)}</strong></div>
        <div class="get"><small>${s.youGet}</small><strong>${money(r.bonus.maturity)}</strong></div>
      </div>` : ""}
      <ol class="ill-line">${o.timeline.map((p) => `<li><b>${s.point(p)}</b><small>${s.pointWhen(p)}</small><strong>${money(p.amount)}</strong><em>${s.caption(p)}</em></li>`).join("")}</ol>` : ""}

      <h4><span>${o.timeline.length ? 3 : 2}</span> ${s.protection}</h4>
      <div class="ill-cover">
        <div><small>${s.onDeath}</small><strong>${money(r.sum)}</strong><p>${s.deathSub(!!r.bonus)}</p></div>
        <div><small>${s.onAccident}</small><strong>${money(r.sum * 2)}</strong><p>${s.accidentSub(!!r.bonus)}</p></div>
      </div>
      <p class="ill-note">${s.advice}</p>
    </div>

    <footer class="ill-foot">
      <div class="ill-who">
        ${card.photo ? `<img src="${esc(card.photo)}" alt="" />` : `<span class="ill-av">${esc(card.initials)}</span>`}
        <div><b>${s.advisor}</b><strong>${esc(card.name)}</strong><em>${esc(s.role(card.role))}</em></div>
      </div>
      <ul class="ill-contact">
        ${card.phone ? `<li>${icon("phone")}<a href="tel:${esc(card.phone.split(" ").join(""))}" dir="ltr">${esc(card.phone)}</a></li>` : ""}
        ${card.email ? `<li>${icon("mail")}<a href="mailto:${esc(card.email)}" dir="ltr">${esc(card.email)}</a></li>` : ""}
        ${card.address ? `<li>${icon("pin")}<span>${esc(card.address)}</span></li>` : ""}
      </ul>
    </footer>
  </article>`;
}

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
  let last = null; // { r, title, lang }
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
    const lang = form.querySelector('[name="ill-lang"]:checked')?.value === "ur" ? "ur" : "en";
    last = { r, title, lang };
    pdfPromise = null;
    out.innerHTML = resultView(r, title, agent, card, lang);
    show(true);
    out.focus({ preventScroll: true });
    toTop();
    makePdf().catch(() => {}); // prepare it now so sharing can start the moment the button is tapped
    track("act_illustration", r.plan.id); // plan only; the client's name and age are never sent
  });

  // Build the PDF once per result (the library is only downloaded when first needed)
  const makePdf = () => (pdfPromise ||= (async () => {
    const [{ jsPDF }, logo, photo] = await Promise.all([import("jspdf"), toDataUrl(agent.stateLifeLogo), toDataUrl(card.photo, true)]);
    const { r, title, lang } = last;
    const Doc = lang === "ur" ? await canvasDocFor(jsPDF, [logo, photo]) : jsPDF;
    return buildPdf(Doc, { result: r, title, card, logo, photo, lang });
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
      if (share) await navigator.share({ files: [new File([doc.output("blob")], pdfName(last.r, last.lang), { type: "application/pdf" })] });
      else {
        doc.save(pdfName(last.r, last.lang));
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
