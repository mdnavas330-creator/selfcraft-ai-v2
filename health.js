export async function onRequestGet({ env }) {
  const configured = Boolean(env.GEMINI_API_KEY);
  return Response.json({ ok: configured, service: "SELFCRAFT AI API", configured }, {
    headers: { "Cache-Control": "no-store" }
  });
}
