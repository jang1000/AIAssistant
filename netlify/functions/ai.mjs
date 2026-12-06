const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "no token" }, 401);

  // 1) Supabase 로그인 세션 검증
  const u = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: process.env.SUPABASE_ANON_KEY },
  });
  if (!u.ok) return json({ error: "invalid session" }, 401);
  const user = await u.json();

  // 2) (선택) 허용한 이메일만 사용
  const allowed = (process.env.ALLOWED_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (allowed.length && !allowed.includes((user.email || "").toLowerCase())) return json({ error: "not allowed" }, 403);

  let body;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const input = typeof body.input === "string" ? body.input : "";
  if (!input || input.length > 20000) return json({ error: "bad input" }, 400);

  // 3) Claude 호출 (API 키는 서버 환경변수에만 있음)
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODEL, max_tokens: 3000, messages: [{ role: "user", content: input }] }),
  });
  if (!r.ok) return json({ error: "upstream", status: r.status }, 502);
  const d = await r.json();
  const text = (d.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");
  return json({ text });
};
