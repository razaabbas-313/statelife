// POST /api/import { rows: [{name, whatsapp, city, email, photo_url, notes}, ...] }
// Admin-only bulk create (CSV upload). Invalid rows are skipped and reported, valid ones are created.
import { db, handle, send, fail, body, requireAdmin, cleanLead, uniqueSlug } from "./_lib.js";

export default handle(async (req, res) => {
  if (req.method !== "POST") return fail(res, 405, "Method not allowed.");
  if (!requireAdmin(req, res)) return;

  const rows = body(req).rows;
  if (!Array.isArray(rows) || !rows.length) return fail(res, 400, "No rows to import.");
  if (rows.length > 500) return fail(res, 400, "Import at most 500 leads at a time.");

  const valid = [], skipped = [], taken = new Set();
  for (let i = 0; i < rows.length; i++) {
    const { value, error } = cleanLead(rows[i] || {});
    if (error) { skipped.push({ row: i + 1, name: rows[i]?.name || "", reason: error }); continue; }
    value.slug = await uniqueSlug(value.name, taken);
    taken.add(value.slug);
    valid.push(value);
  }
  let created = [];
  if (valid.length) {
    const { data, error } = await db().from("leads").insert(valid).select();
    if (error) throw error;
    created = data;
  }
  send(res, 200, { created: created.length, skipped, leads: created });
});
