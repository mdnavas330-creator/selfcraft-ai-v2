export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      ok: true,
      message: "SELFCRAFT AI Backend is running"
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
}
