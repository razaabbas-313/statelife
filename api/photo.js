// GET /api/photo?slug=ali-raza
// Serves a lead's uploaded profile photo as a real image file, so it can be used as the WhatsApp/Facebook
// link-preview picture (preview crawlers can't read inline base64 images).
import { db, handle, fail } from "./_lib.js";

export default handle(async (req, res) => {
  const slug = String(req.query?.slug || "").toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) return fail(res, 400, "Bad slug.");
  const { data, error } = await db().from("leads").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  const m = /^data:(image\/(?:jpeg|png));base64,(.+)$/.exec(data?.photo_url || "");
  if (!m) return fail(res, 404, "No photo.");
  res.setHeader("Content-Type", m[1]);
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(Buffer.from(m[2], "base64"));
});
