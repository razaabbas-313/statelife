// Admin-only CRUD for leads.
//   GET    /api/leads            -> { leads, daily }  (leads incl. tracking roll-ups; daily = views per day, last 14d)
//   GET    /api/leads?id=<uuid>  -> { lead, events }  (full activity timeline)
//   POST   /api/leads            -> create one lead  (slug auto-generated)
//   PATCH  /api/leads?id=<uuid>  -> update fields / status
//   DELETE /api/leads?id=<uuid>  -> delete lead and its events
import { db, handle, send, fail, body, requireAdmin, cleanLead, uniqueSlug } from "./_lib.js";

const isUuid = (s) => /^[0-9a-f-]{36}$/i.test(String(s || ""));

export default handle(async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const id = req.query?.id;

  if (req.method === "GET" && id) {
    if (!isUuid(id)) return fail(res, 400, "Bad id.");
    const { data: lead, error } = await db().from("leads").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!lead) return fail(res, 404, "Lead not found.");
    const { data: events, error: e2 } = await db().from("events")
      .select("id,type,meta,session_id,created_at").eq("lead_id", id)
      .order("created_at", { ascending: false }).limit(300);
    if (e2) throw e2;
    return send(res, 200, { lead, events });
  }

  if (req.method === "GET") {
    const { data: leads, error } = await db().from("leads").select("*")
      .order("created_at", { ascending: false }).limit(5000);
    if (error) throw error;

    const since = new Date(Date.now() - 14 * 864e5).toISOString();
    const { data: ev, error: e2 } = await db().from("events").select("created_at")
      .eq("type", "view").gte("created_at", since).limit(10000);
    if (e2) throw e2;
    const daily = {};
    for (const r of ev || []) { const d = r.created_at.slice(0, 10); daily[d] = (daily[d] || 0) + 1; }
    return send(res, 200, { leads, daily });
  }

  if (req.method === "POST") {
    const { value, error } = cleanLead(body(req));
    if (error) return fail(res, 400, error);
    const slug = await uniqueSlug(value.name);
    const { data, error: e } = await db().from("leads").insert({ ...value, slug }).select().single();
    if (e) throw e;
    return send(res, 201, { lead: data });
  }

  if (req.method === "PATCH") {
    if (!isUuid(id)) return fail(res, 400, "Bad id.");
    const { value, error } = cleanLead(body(req), { partial: true });
    if (error) return fail(res, 400, error);
    const { data, error: e } = await db().from("leads").update(value).eq("id", id).select().maybeSingle();
    if (e) throw e;
    if (!data) return fail(res, 404, "Lead not found.");
    return send(res, 200, { lead: data });
  }

  if (req.method === "DELETE") {
    if (!isUuid(id)) return fail(res, 400, "Bad id.");
    const { error } = await db().from("leads").delete().eq("id", id);
    if (error) throw error;
    return send(res, 200, { ok: true });
  }

  fail(res, 405, "Method not allowed.");
});
