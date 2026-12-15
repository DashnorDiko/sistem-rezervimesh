import { connection } from "next/server";
import { callMethod, ERPNextConfigError, ERPNextError } from "@/lib/erpnext";

// Checks that the server can reach ERPNext with the configured API key.
// Returns { ok: true, user } or { ok: false, error }. Never returns the URL,
// key, secret or a Frappe traceback.
//
// TODO(auth): this route is public and reveals which ERPNext user the API key
// belongs to. Protect it (or drop `user`) once sign-in is decided.

export async function GET() {
  await connection(); // always run per request, never prerender at build time

  try {
    const user = await callMethod<string>("frappe.auth.get_logged_user", {}, {
      httpMethod: "GET",
    });
    return json({ ok: true, user });
  } catch (error) {
    return json({ ok: false, error: describe(error) }, 503);
  }
}

function describe(error: unknown): string {
  if (error instanceof ERPNextConfigError) return error.message;
  if (error instanceof ERPNextError) {
    if (error.status === 401 || error.status === 403) {
      return "ERPNext refuzoi çelësin API (kontrolloni ERPNEXT_API_KEY dhe ERPNEXT_API_SECRET).";
    }
    return error.message;
  }
  console.error("[api/health] Gabim i papritur", error);
  return "Gabim i papritur gjatë kontrollit të lidhjes.";
}

function json(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
