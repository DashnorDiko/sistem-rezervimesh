// Runs once when the Next.js server starts (next dev / next start).
// Fails fast with a clear message if the ERPNext env variables are missing,
// but not during `next build`, so the app can be built without secrets.

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { getERPNextConfig } = await import("./lib/erpnext");
  getERPNextConfig();
}
