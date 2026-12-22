const models = new Set([
  "meta-llama/llama-3.1-8b-instruct:free",
  "mistralai/mistral-7b-instruct:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "meta-llama/llama-4-maverick:free",
  "meta-llama/llama-4-scout:free",
  "deepseek/deepseek-r1:free",
  "qwen/qwen2.5-vl-3b-instruct:free",
  "meta-llama/llama-3-8b-instruct:nitro"
]);

// Development only. Keep provider credentials on the server.
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" ||
      request.headers.get("origin") !== "http://localhost:3000" ||
      request.headers.get("host") !== "localhost:3000") {
    return Response.json({ error: "Local development only" }, { status: 403 });
  }
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return Response.json({ error: "Missing OpenRouter configuration" }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!models.has(body?.model) || !Array.isArray(body?.messages)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const { model, messages, temperature, max_tokens, top_p, stream } = body;
  const result = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ model, messages, temperature, max_tokens, top_p, stream }),
  });
  if (!result.ok) return Response.json({ error: "Model request failed" }, { status: result.status });
  return new Response(result.body, {
    headers: { "Content-Type": stream ? "text/event-stream" : "application/json" },
  });
}
