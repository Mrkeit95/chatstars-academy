export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_KEY) return res.status(500).json({ error: "ANTHROPIC_API_KEY not set" });
  const { question, answer, context } = req.body;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: "You are grading an OnlyFans agency training quiz. Grade the answer and provide feedback. Return JSON: { \"correct\": true/false, \"score\": 0-100, \"feedback\": \"explanation\" }", messages: [{ role: "user", content: `Question: ${question}\nAnswer: ${answer}\nContext: ${context || "General OF agency knowledge"}` }] }),
    });
    const data = await r.json();
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(200).json({ result: data.content?.[0]?.text || "{}" });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
