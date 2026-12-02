// One-page A4 PDF of a policy illustration. Same structure as the on-screen sheet: header, client, key facts,
// 1 bonus schedule, 2 pay vs get + timeline, 3 protection, advisor card.
// English is drawn directly with jsPDF (vector text). Urdu passes a canvas-backed constructor (see canvasdoc.js),
// which draws the same layout mirrored. jsPDF is passed in so the same code also runs in Node tests.
import { STRINGS } from "./i18n.js";

const C = {
  primary: [7, 87, 166], navy: [7, 52, 107], soft: [239, 246, 252], gold: [211, 163, 77],
  text: [23, 43, 77], muted: [90, 105, 130], line: [214, 226, 240], white: [255, 255, 255], pale: [205, 222, 244], ink: [42, 29, 5],
};
const W = 210, H = 297, M = 14, CW = W - M * 2, FOOT = 37;

// The built-in PDF fonts only cover Latin text.
const latin = (s) => String(s ?? "").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();

export function buildPdf(jsPDF, { result: r, title, card, logo, photo, lang = "en", date = new Date() }) {
  const s = STRINGS[lang] || STRINGS.en;
  const t = s.code === "en" ? latin : (v) => String(v ?? "").trim();
  const money = s.money;
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const fill = (c) => doc.setFillColor(...c);
  const color = (c) => doc.setTextColor(...c);
  const stroke = (c, w = 0.3) => { doc.setDrawColor(...c); doc.setLineWidth(w); };
  const font = (size, bold) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); };
  const text = (v, x, y, o) => doc.text(t(v), x, y, o);
  /** Shrinks the font until the text fits the width, then draws it. Returns the drawn width. */
  const fit = (v, x, y, max, size, bold, o) => { let n = size; font(n, bold); while (n > 6 && doc.getTextWidth(t(v)) > max) font((n -= 0.5), bold); text(v, x, y, o); return doc.getTextWidth(t(v)); };
  const label = (v, x, y, c = C.muted) => { font(7, true); color(c); text(v.toUpperCase(), x, y); };
  const section = (n, v, y) => {
    fill(C.navy); doc.circle(M + 3, y - 1.4, 3, "F");
    font(8, true); color(C.white); text(String(n), M + 3, y - 0.2, { align: "center" });
    font(11.5, true); color(C.navy); text(v, M + 9, y);
    return y + 5;
  };

  /* ---------- header band ---------- */
  fill(C.navy); doc.rect(0, 0, W, 31, "F");
  fill(C.gold); doc.rect(0, 31, W, 1.2, "F");
  fill(C.white); doc.roundedRect(M, 7, 52, 17, 2, 2, "F");
  if (logo) {
    const p = doc.getImageProperties(logo);
    let w = 46, h = (p.height / p.width) * w;
    if (h > 13) { h = 13; w = (p.width / p.height) * h; }
    doc.addImage(logo, "PNG", M + (52 - w) / 2, 7 + (17 - h) / 2, w, h);
  } else { font(13, true); color(C.navy); text("STATE LIFE", M + 26, 18, { align: "center" }); }
  font(18, true); color(C.white); text(s.docTitle(r.plan.takaful), W - M, 16, { align: "right" });
  font(8.5); color(C.pale); text(s.date(date), W - M, 24, { align: "right" });

  /* ---------- client ---------- */
  let y = 43;
  label(s.preparedFor, M, y);
  color(C.navy); fit(s.person(title, r.name), M, y + 8, 110, 17, true);
  font(7, true); color(C.muted); text(s.preparedBy.toUpperCase(), W - M, y, { align: "right" }); color(C.navy);
  fit(card.name, W - M, y + 8, 65, 12, true, { align: "right" });

  /* ---------- key facts ---------- */
  y += 14;
  const facts = [[s.plan, s.planName(r.plan)], [s.age, s.years(r.age)], [s.sum, money(r.sum)], [s.premium, money(r.premium)]];
  const widths = [60, 28, 43, 51];
  let x = M;
  facts.forEach(([k, v], i) => {
    const last = i === 3;
    fill(last ? C.primary : C.soft); doc.rect(x, y, widths[i], 19, "F");
    label(k, x + 4, y + 6.5, last ? C.pale : C.primary);
    color(last ? C.white : C.navy); fit(v, x + 4, y + 14.2, widths[i] - 7, last ? 14 : 11.5, true);
    x += widths[i];
  });

  /* ---------- premium spread out ---------- */
  const o = r.outlook;
  color(C.muted);
  fit(s.spread(money(o.perMonth), money(o.perDay)), M, y + 25, CW, 9);

  /* ---------- 1. bonus schedule ---------- */
  y = section(1, r.bonus ? s.bonusTitle : s.benefits, y + 34);
  if (r.bonus) {
    const col = [M + 3, M + 96, W - M - 3], rh = 6.3;
    fill(C.navy); doc.rect(M, y, CW, 7, "F");
    font(8, true); color(C.white);
    text(s.period, col[0], y + 4.7); text(s.perYear, col[1], y + 4.7); text(s.amount, col[2], y + 4.7, { align: "right" });
    y += 7;
    const row = (a, b, c, bold) => {
      font(9, bold); color(C.text);
      text(a, col[0], y + 4.3); if (b) text(b, col[1], y + 4.3); text(c, col[2], y + 4.3, { align: "right" });
      stroke(C.line); doc.line(M, y + rh, W - M, y + rh);
      y += rh;
    };
    r.bonus.rows.forEach((b) => row(s.row(b), s.code === "en" ? `${money(b.perYear)}  x  ${b.years}` : `${Math.round(b.perYear).toLocaleString("en-US")} × ${b.years}`, money(b.total)));
    row(s.totalBonus, "", money(r.bonus.total), true);
    row(s.sum, "", money(r.sum), true);
    fill(C.gold); doc.rect(M, y, CW, 11.5, "F");
    font(11, true); color(C.ink); text(s.maturityValue(o.maturityYear, o.ageAtMaturity), M + 3, y + 7.4);
    font(15, true); text(money(r.bonus.maturity), W - M - 3, y + 7.9, { align: "right" });
    y += 15.5;
    color(C.muted); fit(s.bonusNote, M, y, CW, 7.5);
    y += 9;
  } else {
    color(C.text); fit(s.noBonus, M, y + 3, CW, 9);
    y += 14;
  }

  /* ---------- 2. plan at a glance: pay vs get, then timeline ---------- */
  let n = 2;
  if (o.timeline.length) {
    y = section(n++, o.totalPaid ? s.payGetTitle : s.timelineTitle, y);
    if (o.totalPaid) {
      const w = (CW - 4) / 2;
      const money2 = (cx, bg, kc, vc, k, v) => { fill(bg); doc.rect(cx, y, w, 17, "F"); label(k, cx + 4, y + 6, kc); color(vc); fit(v, cx + 4, y + 13.4, w - 8, 13.5, true); };
      money2(M, C.soft, C.primary, C.navy, s.youPay(o.payYears), money(o.totalPaid));
      money2(M + w + 4, C.navy, C.gold, C.white, s.youGet, money(r.bonus.maturity));
      y += 22;
    }
    const pts = o.timeline, x0 = M + 4, x1 = W - M - 4, ly = y + 6;
    stroke(C.line, 1.2); doc.line(x0, ly, x1, ly);
    pts.forEach((p, i) => {
      const px = x0 + ((x1 - x0) * i) / (pts.length - 1);
      const align = i === 0 ? "left" : i === pts.length - 1 ? "right" : "center";
      const tx = i === 0 ? M : i === pts.length - 1 ? W - M : px;
      font(8, true); color(C.navy); text(`${s.point(p)}  (${s.pointWhen(p)})`, tx, y + 1.5, { align });
      fill(i === pts.length - 1 ? C.gold : C.primary); doc.circle(px, ly, 2, "F");
      font(10, true); color(C.navy); text(money(p.amount), tx, y + 12.5, { align });
      font(7.5); color(C.muted); text(s.caption(p), tx, y + 16.8, { align });
    });
    y += 25;
  }

  /* ---------- protection ---------- */
  y = section(n, s.protection, y);
  const half = (CW - 4) / 2;
  const cover = (cx, k, v, sub) => {
    stroke(C.line, 0.4); doc.rect(cx, y, half, 20, "S");
    fill(C.primary); doc.rect(cx, y, 1.2, 20, "F");
    label(k, cx + 5, y + 6, C.primary);
    color(C.navy); fit(v, cx + 5, y + 12.5, half - 9, 13, true);
    color(C.muted); fit(sub, cx + 5, y + 17.4, half - 9, 7.5);
  };
  cover(M, s.onDeath, money(r.sum), s.deathSub(!!r.bonus));
  cover(M + half + 4, s.onAccident, money(r.sum * 2), s.accidentSub(!!r.bonus));
  y += 25;
  color(C.text); fit(s.advice, M, y, CW, 8);

  /* ---------- advisor card: light panel, photo + name on one side, contact details on the other ---------- */
  const top = H - FOOT, ch = 27;
  fill(C.soft); doc.roundedRect(M, top, CW, ch, 3, 3, "F");
  const mid = top + ch / 2;

  fill(C.gold); doc.circle(M + 14, mid, 9.6, "F");
  fill(C.white); doc.circle(M + 14, mid, 8.9, "F");
  if (photo) doc.addImage(photo, "PNG", M + 5.5, mid - 8.5, 17, 17);
  else { fill(C.navy); doc.circle(M + 14, mid, 8.5, "F"); font(11, true); color(C.white); text(card.initials, M + 14, mid + 1.4, { align: "center" }); }

  font(6.5, true); color(C.primary); text(s.advisor.toUpperCase(), M + 29, mid - 5.4);
  color(C.navy); fit(card.name, M + 29, mid + 1.2, 70, 14, true);
  color(C.muted); fit(s.role(card.role), M + 29, mid + 7.6, 70, 8);

  const dx = M + 106;
  stroke(C.line, 0.4); doc.line(dx, top + 5, dx, top + ch - 5);
  const lines = [
    card.phone && [s.phone, card.phone, "tel:" + card.phone.split(" ").join("")],
    card.email && [s.email, card.email, "mailto:" + card.email],
    card.address && [s.address, card.address],
  ].filter(Boolean);
  let ly = mid - (lines.length - 1) * 3.2 + 1.2;
  lines.forEach(([name, value, url]) => {
    font(7.5); color(C.muted); text(name, dx + 6, ly);
    color(C.navy);
    const w = fit(value, dx + 22, ly, W - M - 5 - (dx + 22), 9.5, true);
    if (url) doc.link(dx + 22, ly - 3.5, w, 4.8, { url });
    ly += 6.4;
  });

  // thin brand bar closing the page
  fill(C.navy); doc.rect(0, H - 4, W, 4, "F");
  fill(C.gold); doc.rect(0, H - 4.8, W, 0.8, "F");

  return doc.finish ? doc.finish() : doc;
}

export const pdfName = (r, lang = "en") => `Illustration-${latin(r.name).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client"}${lang === "ur" ? "-Urdu" : ""}.pdf`;
