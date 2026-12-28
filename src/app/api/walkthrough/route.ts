import { NextResponse } from "next/server";
import { NDA_CASES } from "@/content/site";
/**
 * Walkthrough requests → email via Resend (PRD §6.5). Without RESEND_API_KEY the route answers
 * 503 and the dialog asks the visitor to email directly, so nothing is lost while previewing.
 * v2.2 security: size cap, same-site check, basic rate limit, line breaks stripped from header fields.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ");
const MAX_BYTES = 16_000;
/** Best effort: 5 requests per 10 minutes per address, per server instance. */
const WINDOW_MS = 10 * 60 * 1000, LIMIT = 5;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
}
export async function POST(req: Request) {
  // Only accept requests sent from this site's own pages.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "too many requests" }, { status: 429 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return NextResponse.json({ error: "too large" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return NextResponse.json({ error: "too large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "bad request" }, { status: 400 });
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: pretend success
  const name = oneLine(String(body.name ?? "")).trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const company = oneLine(String(body.company ?? "")).trim().slice(0, 160);
  const message = String(body.message ?? "").trim().slice(0, 4000);
  const cases = (Array.isArray(body.cases) ? body.cases : []).map(String).filter((id) => NDA_CASES.some((c) => c.id === id));
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !cases.length) return NextResponse.json({ error: "invalid" }, { status: 422 });
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const labels = cases.map((id) => NDA_CASES.find((c) => c.id === id)!.category);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.WALKTHROUGH_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.WALKTHROUGH_TO || "hello@christophenguyen.com"],
      reply_to: email,
      subject: `Walkthrough request: ${name}${company ? `, ${company}` : ""}`,
      html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;${company ? ` · ${esc(company)}` : ""}</p><p>Projects: ${labels.map(esc).join(", ")}</p>${message ? `<p>${esc(message).replace(/\n/g, "<br>")}</p>` : ""}`,
    }),
  });
  if (!res.ok) return NextResponse.json({ error: "send failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
