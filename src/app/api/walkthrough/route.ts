import { NextResponse } from "next/server";
import { NDA_CASES } from "@/content/site";

/**
 * Walkthrough request → email (PRD §6.7). The only server code in phase 1.
 * Nothing is stored. Sends one email to Christophe and a copy to the visitor via Resend.
 * Rate limit is in-memory (per server instance): a light brake, not a security boundary.
 */
export const runtime = "nodejs";

const hits = new Map<string, number[]>();
const LIMIT = 5, WINDOW = 60 * 60 * 1000;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad-request" }, { status: 400 }); }

  if (clip(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const name = clip(body.name, 120), email = clip(body.email, 200), company = clip(body.company, 160), role = clip(body.role, 160), message = clip(body.message, 2000);
  const valid = new Set(NDA_CASES.map((c) => c.id));
  const cases = (Array.isArray(body.cases) ? body.cases : []).map(String).filter((c) => valid.has(c));
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !cases.length) {
    return NextResponse.json({ error: "invalid" }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.WALKTHROUGH_FROM;
  const to = process.env.WALKTHROUGH_TO;
  if (!key || !from || !to) return NextResponse.json({ error: "not-configured" }, { status: 503 });

  const caseNames = cases.map((id) => NDA_CASES.find((c) => c.id === id)!.category);
  const rows = [["Name", name], ["Email", email], ["Company", company || "—"], ["Role", role || "—"], ["Projects", caseNames.join(", ")], ["Message", message || "—"]];
  const html = `<table cellpadding="6">${rows.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  const send = (payload: Record<string, unknown>) =>
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

  const owner = await send({ from, to: [to], reply_to: email, subject: `Walkthrough request: ${name}${company ? ` (${company})` : ""}`, html, text });
  if (!owner.ok) return NextResponse.json({ error: "send-failed" }, { status: 502 });

  await send({
    from, to: [email], reply_to: to,
    subject: "Your walkthrough request — Christophe Nguyen",
    text: `Hi ${name},\n\nThanks for your interest. I’ll reply with a private walkthrough link.\n\nYour request:\n${text}\n\nChristophe`,
  }).catch(() => null);

  return NextResponse.json({ ok: true });
}
