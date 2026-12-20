import { NextResponse } from "next/server";
import { NDA_CASES } from "@/content/site";

/**
 * Walkthrough requests → email via Resend (PRD §6.5). Without RESEND_API_KEY the route answers
 * 503 and the dialog asks the visitor to email directly, so nothing is lost while previewing.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: pretend success
  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const company = String(body.company ?? "").trim().slice(0, 160);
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
