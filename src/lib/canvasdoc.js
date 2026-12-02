// Urdu PDF page. jsPDF cannot join Urdu letters, but the browser's canvas can, so this offers the same
// drawing methods buildPdf() uses, draws them MIRRORED (right-to-left) on a canvas, and places that picture
// on an A4 PDF. Clickable phone/email areas are added on top.

const W = 210, H = 297, S = 8; // page in mm, 8 canvas pixels per mm (about 200 dpi)
const URDU = /[؀-ۿ]/;
const FONT_UR = '"Noto Nastaliq Urdu", serif';

const loadImage = (src) => new Promise((done) => {
  if (!src) return done(null);
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => done(null);
  img.src = src;
});

/** Returns a constructor usable in place of jsPDF. Images must be listed up front so they can be preloaded. */
export async function canvasDocFor(jsPDF, imageSources) {
  const images = new Map();
  for (const src of imageSources.filter(Boolean)) images.set(src, await loadImage(src));
  try { await Promise.all([500, 600].map((w) => document.fonts.load(`${w} 32px "Noto Nastaliq Urdu"`, "اردو"))); } catch {}

  return function CanvasDoc() {
    const canvas = document.createElement("canvas");
    canvas.width = W * S; canvas.height = H * S;
    const x = canvas.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, canvas.width, canvas.height);

    let fillC = "#000", textC = "#000", drawC = "#000", lineW = 0.2, bold = false, size = 10;
    const links = [];
    const rgb = (r, g, b) => `rgb(${r},${g},${b})`;
    const mx = (px, w = 0) => W - px - w; // mirror

    const setTextStyle = (s) => {
      const urdu = URDU.test(s);
      const mm = size * 0.3528 * (urdu ? 0.94 : 1);
      x.font = `${bold ? (urdu ? 600 : 700) : urdu ? 500 : 400} ${mm * S}px ${urdu ? FONT_UR : "Helvetica, Arial, sans-serif"}`;
      x.direction = urdu ? "rtl" : "ltr";
    };
    const paint = (style) => {
      if (style === "S") { x.strokeStyle = drawC; x.lineWidth = lineW * S; x.stroke(); } else { x.fillStyle = fillC; x.fill(); }
    };

    return {
      setFillColor: (r, g, b) => { fillC = rgb(r, g, b); },
      setTextColor: (r, g, b) => { textC = rgb(r, g, b); },
      setDrawColor: (r, g, b) => { drawC = rgb(r, g, b); },
      setLineWidth: (w) => { lineW = w; },
      setFont: (_family, style) => { bold = style === "bold"; },
      setFontSize: (n) => { size = n; },
      rect(px, py, w, h, style) { x.beginPath(); x.rect(mx(px, w) * S, py * S, w * S, h * S); paint(style); },
      roundedRect(px, py, w, h, r, _ry, style) { x.beginPath(); x.roundRect(mx(px, w) * S, py * S, w * S, h * S, r * S); paint(style); },
      circle(cx, cy, r, style) { x.beginPath(); x.arc(mx(cx) * S, cy * S, r * S, 0, Math.PI * 2); paint(style); },
      line(x1, y1, x2, y2) { x.beginPath(); x.moveTo(mx(x1) * S, y1 * S); x.lineTo(mx(x2) * S, y2 * S); x.strokeStyle = drawC; x.lineWidth = lineW * S; x.stroke(); },
      getTextWidth(s) { setTextStyle(s); return x.measureText(s).width / S; },
      text(s, px, py, opts = {}) {
        const align = opts.align === "center" ? "center" : opts.align === "right" ? "left" : "right";
        (Array.isArray(s) ? s : [s]).forEach((line, i) => {
          setTextStyle(line);
          x.textAlign = align; x.fillStyle = textC; x.textBaseline = "alphabetic";
          x.fillText(line, mx(px) * S, (py + i * size * 0.45) * S);
        });
      },
      getImageProperties(src) { const i = images.get(src); return { width: i?.width || 1, height: i?.height || 1 }; },
      addImage(src, _type, px, py, w, h) { const i = images.get(src); if (i) x.drawImage(i, mx(px, w) * S, py * S, w * S, h * S); },
      link(px, py, w, h, opts) { links.push([mx(px, w), py, w, h, opts]); },
      /** The finished jsPDF document (same save/output methods as the English one). */
      finish() {
        const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
        doc.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
        links.forEach((l) => doc.link(...l));
        return doc;
      },
    };
  };
}
