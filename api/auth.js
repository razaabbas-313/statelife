// GET  /api/auth            -> { ok: true|false }   (am I signed in?)
// POST /api/auth {password} -> sets session cookie
// DELETE /api/auth          -> signs out
import { handle, send, fail, body, checkPassword, sessionCookie, clearCookie, isAdmin } from "./_lib.js";

export default handle(async (req, res) => {
  if (req.method === "GET") return send(res, 200, { ok: isAdmin(req) });

  if (req.method === "DELETE") {
    res.setHeader("Set-Cookie", clearCookie());
    return send(res, 200, { ok: false });
  }

  if (req.method === "POST") {
    const { password } = body(req);
    if (!checkPassword(password || "")) {
      await new Promise((r) => setTimeout(r, 700)); // slow down guessing
      return fail(res, 401, "Wrong password.");
    }
    res.setHeader("Set-Cookie", sessionCookie(req));
    return send(res, 200, { ok: true });
  }
  fail(res, 405, "Method not allowed.");
});
