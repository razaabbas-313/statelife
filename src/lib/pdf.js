// One-page A4 PDF of a policy illustration, drawn directly with jsPDF (vector text, clickable contacts).
// Same structure as the on-screen sheet: header, client, key facts, 1 bonus schedule, 2 protection, advisor footer.
// jsPDF is passed in so the same code runs in the browser and in Node tests.

const C = {
  primary: [7, 87, 166], navy: [7, 52, 107], soft: [239, 246, 252], gold: [211, 163, 77],
  text: [23, 43, 77], muted: [90, 105, 130], line: [214, 226, 240], white: [255, 255, 255], pale: [205, 222, 244], ink: [42, 29, 5],
};
const W = 210, H = 297, M = 14, CW = W - M * 2, FOOT = 55;

// The built-in PDF fonts only cover Latin text.
const t = (s) => String(s ?? "").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[^\x20-\x7E\xA0-\xFF]/g, "").trim();
export const money = (n) => "Rs " + Math.round(n).toLocaleString("en-US");

export function buildPdf(jsPDF, { result: r, title, card, logo, photo, date = new Date() }) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const fill = (c) => doc.setFillColor(...c);
  const color = (c) => doc.setTextColor(...c);
  const stroke = (c, w = 0.3) => { doc.setDrawColor(...c); doc.setLineWidth(w); };
  const font = (size, bold) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); };
  const text = (s, x, y, o) => doc.text(t(s), x, y, o);
  /** Shrinks the font until the text fits the width, then draws it. Returns the drawn width. */
  const fit = (s, x, y, max, size, bold, o) => { let n = size; font(n, bold); while (n > 6 && doc.getTextWidth(t(s)) > max) font((n -= 0.5), bold); text(s, x, y, o); return doc.getTextWidth(t(s)); };
  const label = (s, x, y, c = C.muted) => { font(7, true); color(c); text(s.toUpperCase(), x, y); };
  const section = (n, s, y) => {
    fill(C.navy); doc.circle(M + 3, y - 1.4, 3, "F");
    font(8, true); color(C.white); text(String(n), M + 3, y - 0.2, { align: "center" });
    font(11.5, true); color(C.navy); text(s, M + 9, y);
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
  font(18, true); color(C.white); text(r.plan.takaful ? "Takaful Illustration" : "Policy Illustration", W - M, 16, { align: "right" });
  font(8.5); color(C.pale); text(date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), W - M, 23, { align: "right" });

  /* ---------- client ---------- */
  let y = 43;
  label("Prepared for", M, y);
  color(C.navy); fit(`${title} ${r.name}`, M, y + 8, 110, 17, true);
  font(7, true); color(C.muted); text("PREPARED BY", W - M, y, { align: "right" }); color(C.navy);
  fit(card.name, W - M, y + 8, 65, 12, true, { align: "right" });

  /* ---------- key facts ---------- */
  y += 14;
  const facts = [["Plan", r.plan.label], ["Age", `${r.age} years`], ["Sum assured", money(r.sum)], ["Annual premium (approx.)", money(r.premium)]];
  const widths = [60, 28, 43, 51];
  let x = M;
  facts.forEach(([k, v], i) => {
    const last = i === 3;
    fill(last ? C.primary : C.soft); doc.rect(x, y, widths[i], 19, "F");
    label(k, x + 4, y + 6.5, last ? C.pale : C.primary);
    color(last ? C.white : C.navy); fit(v, x + 4, y + 14, widths[i] - 7, last ? 14 : 11.5, true);
    x += widths[i];
  });

  /* ---------- 1. bonus schedule ---------- */
  y = section(1, r.bonus ? "Bonus schedule and maturity" : "Benefits", y + 29);
  if (r.bonus) {
    const col = [M + 3, M + 96, W - M - 3], rh = 7;
    fill(C.navy); doc.rect(M, y, CW, 7.5, "F");
    font(8, true); color(C.white);
    text("Period", col[0], y + 5); text("Per year x years", col[1], y + 5); text("Amount", col[2], y + 5, { align: "right" });
    y += 7.5;
    const row = (a, b, c, bold) => {
      font(9, bold); color(C.text);
      text(a, col[0], y + 4.8); text(b, col[1], y + 4.8); text(c, col[2], y + 4.8, { align: "right" });
      stroke(C.line); doc.line(M, y + rh, W - M, y + rh);
      y += rh;
    };
    r.bonus.rows.forEach((b) => row(b.label, `${money(b.perYear)}  x  ${b.years}`, money(b.total)));
    row("Total bonuses", "", money(r.bonus.total), true);
    row("Sum assured", "", money(r.sum), true);
    fill(C.gold); doc.rect(M, y, CW, 12.5, "F");
    font(11, true); color(C.ink); text("Illustrated maturity value", M + 3, y + 8);
    font(15, true); text(money(r.bonus.maturity), W - M - 3, y + 8.5, { align: "right" });
    y += 17;
    font(7.5); color(C.muted); text("Current bonus rates are used. Future bonuses depend on future actuarial valuation and are not guaranteed.", M, y);
    y += 10;
  } else {
    font(9); color(C.text); text("Bonus figures are not shown for this plan. Ask your advisor for the official benefit illustration.", M, y + 3);
    y += 14;
  }

  /* ---------- 2. protection ---------- */
  y = section(2, "Your family's protection", y);
  const half = (CW - 4) / 2, plus = r.bonus ? " plus bonuses" : "";
  const cover = (cx, k, v, sub) => {
    stroke(C.line, 0.4); doc.rect(cx, y, half, 20, "S");
    fill(C.primary); doc.rect(cx, y, 1.2, 20, "F");
    label(k, cx + 5, y + 6, C.primary);
    color(C.navy); fit(v, cx + 5, y + 12.5, half - 9, 13, true);
    color(C.muted); fit(sub, cx + 5, y + 17.2, half - 9, 7.5);
  };
  cover(M, "On death during the term", money(r.sum), "Sum assured" + plus + ", as per policy terms");
  cover(M + half + 4, "On accidental death", money(r.sum * 2), "Only with the ADB rider at extra premium" + plus);
  y += 25;
  font(8); color(C.text); text("Ask about the loan facility and automatic premium loan, and read the official policy conditions before you decide.", M, y);

  /* ---------- advisor footer (marketing) ---------- */
  const top = H - FOOT;
  fill(C.navy); doc.rect(0, top, W, FOOT, "F");
  fill(C.gold); doc.rect(0, top, W, 1.2, "F");
  let tx = M;
  // Round profile photo (already cropped to a circle) with a gold ring; initials if there is no photo
  fill(C.gold); doc.circle(M + 12, top + 19, 12.2, "F");
  if (photo) doc.addImage(photo, "PNG", M + 0.9, top + 7.9, 22.2, 22.2);
  else { font(15, true); color(C.ink); text(card.initials, M + 12, top + 21.2, { align: "center" }); }
  tx = M + 29;
  const leftW = 112 - tx;
  color(C.white); fit(card.name, tx, top + 13, leftW, 16, true);
  color(C.gold); fit(card.role, tx, top + 19, leftW, 8.5, true);
  color(C.pale); fit("Plan your family's future with confidence.", tx, top + 25, leftW, 8);
  fit("Free, no-obligation consultation.", tx, top + 29.5, leftW, 8);

  const cx = 118;
  label("Contact me", cx, top + 9, C.gold);
  let cy = top + 15;
  const contact = (k, v, url) => {
    if (!v) return;
    font(7.5); color(C.pale); text(k, cx, cy);
    color(C.white);
    const w = fit(v, cx + 18, cy, W - M - cx - 18, 9.5, true);
    if (url) doc.link(cx + 18, cy - 3.5, w, 4.8, { url });
    cy += 6.2;
  };
  contact("Phone", card.phone, card.phone && "tel:" + card.phone.replace(/[^\d+]/g, ""));
  contact("WhatsApp", card.whatsapp && "+" + card.whatsapp, card.whatsapp && "https://wa.me/" + card.whatsapp);
  contact("Email", card.email, card.email && "mailto:" + card.email);
  contact("City", card.city);
  contact("Website", card.website, card.website && card.websiteUrl);
  if (cy === top + 15) { color(C.white); font(9, true); text("Ask me for my contact details.", cx, cy); }

  stroke([40, 82, 134], 0.3); doc.line(M, top + 42, W - M, top + 42);
  color(C.pale); fit(card.services.join("   \xB7   "), W / 2, top + 48.5, CW, 8, true, { align: "center" });

  return doc;
}

export const pdfName = (r) => `Illustration-${t(r.name).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client"}.pdf`;
