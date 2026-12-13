const corsHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}
export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return json({ error: "Server setup incomplete: GEMINI_API_KEY secret is missing." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const mode = body.mode === "improve" ? "improve" : "build";
  if (prompt.length < 8) return json({ error: "Please provide a more detailed description (at least 8 characters)." }, 400);
  if (prompt.length > 6000) return json({ error: "Your description is too long. Maximum 6000 characters." }, 400);

  const system = `You are SELFCRAFT AI, a careful web-tool generator. Return ONLY valid JSON with exactly these string keys: title, plan, html, css, js. No markdown fences. Create a small self-contained browser tool using plain HTML, CSS and vanilla JavaScript. html must contain body content only (no html/head/body tags), css must contain CSS only, js must contain JavaScript only. Make the interface responsive and accessible. Do not use external libraries, remote scripts, network calls, tracking, cookies, localStorage, or service workers. Do not create credential collection, phishing, malware, exploit code, covert surveillance, or harmful functionality. Do not include API keys or secrets. Never claim code has been security audited. Keep output concise and functional. The preview runs in a sandboxed iframe. For improve mode, the user may provide partial code; explain assumptions in plan and produce a coherent working version. If the request is unsafe, use a safe alternative and explain briefly in plan.`;
  const user = `${mode === "improve" ? "Improve or rebuild this code/request:" : "Build this tool:"}\n${prompt}`;
  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.35, responseMimeType: "application/json", maxOutputTokens: 7000 }
      })
    });
    const raw = await upstream.json();
    if (!upstream.ok) {
      const message = raw?.error?.message || "Gemini service request failed.";
      return json({ error: `AI provider error: ${message}` }, upstream.status === 429 ? 429 : 502);
    }
    const text = raw?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!text) return json({ error: "AI returned an empty response. Please try again." }, 502);
    let result;
    try { result = JSON.parse(text); }
    catch {
      const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      try { result = JSON.parse(cleaned); } catch { return json({ error: "AI response could not be read. Please try again." }, 502); }
    }
    const keys = ["title", "plan", "html", "css", "js"];
    for (const key of keys) if (typeof result[key] !== "string") result[key] = "";
    if (!result.html) return json({ error: "AI did not generate HTML. Please try a simpler description." }, 502);
    return json({ result: Object.fromEntries(keys.map(k => [k, result[k].slice(0, k === "html" || k === "css" || k === "js" ? 40000 : 3000)])) });
  } catch (error) {
    return json({ error: "Could not reach the AI service. Check the backend deployment and try again." }, 502);
  }
}
