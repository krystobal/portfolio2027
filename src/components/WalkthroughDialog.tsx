"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NDA_CASES, SITE } from "@/content/site";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { IconClose } from "./Icons";

/**
 * Walkthrough request flow (PRD §6.7). Mounted lazily by WalkthroughHost on first use;
 * after that, any element with data-walkthrough="<caseId>" opens it.
 * Native <dialog> (focus trap, Esc, inert background). Inline validation with an error
 * summary; nothing typed is lost on error. Honeypot field instead of a CAPTCHA.
 */
type Errors = Partial<Record<"name" | "email" | "cases", string>>;
type State = "idle" | "sending" | "sent" | "error" | "unconfigured";

export function WalkthroughDialog({ initial }: { initial?: string | null }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>("idle");
  const path = usePathname();
  const mountedPath = useRef(path);
  useEffect(() => { if (path !== mountedPath.current) { mountedPath.current = path; dlg.current?.close(); } }, [path]);

  useEffect(() => {
    if (initial === undefined) return;
    setPreset(initial);
    dlg.current?.showModal();
  }, [initial]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element).closest?.("[data-walkthrough]") as HTMLElement | null;
      if (!t) return;
      e.preventDefault();
      setPreset(t.dataset.walkthrough || null);
      setErrors({});
      if (state === "sent" || state === "error") setState("idle");
      dlg.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [state]);

  useEffect(() => {
    if (!preset || !form.current) return;
    const box = form.current.querySelector<HTMLInputElement>(`input[name="cases"][value="${preset}"]`);
    if (box) box.checked = true;
  }, [preset]);

  function validate(fd: FormData): Errors {
    const e: Errors = {};
    if (!String(fd.get("name") || "").trim()) e.name = "Enter your name.";
    const email = String(fd.get("email") || "").trim();
    if (!email) e.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Enter an email address like name@company.com.";
    if (!fd.getAll("cases").length) e.cases = "Choose at least one project.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const e = validate(fd);
    setErrors(e);
    const n = Object.keys(e).length;
    if (n) {
      announce(`There ${n === 1 ? "is 1 problem" : `are ${n} problems`} with the form.`);
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/walkthrough", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"), email: fd.get("email"), company: fd.get("company"), role: fd.get("role"),
          cases: fd.getAll("cases"), message: fd.get("message"), website: fd.get("website"),
        }),
      });
      if (res.status === 503) { setState("unconfigured"); announce(`Requests can’t be sent right now. Please email ${SITE.email}.`); return; }
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
      track("walkthrough_request_submitted", { cases: fd.getAll("cases").length });
      announce("Request sent. Christophe will reply by email.");
      form.current?.reset();
    } catch {
      setState("error");
      announce(`Something went wrong. Your answers are kept. You can try again or email ${SITE.email}.`);
    }
  }

  const errList = Object.entries(errors) as [keyof Errors, string][];
  const fieldId = (k: keyof Errors) => (k === "cases" ? "wt-cases-first" : `wt-${k}`);

  return (
    <dialog ref={dlg} className="wt" aria-labelledby="wt-title" data-lenis-prevent onClose={() => setPreset(null)}>
      <div className="wt-in">
        <div className="wt-top">
          <div>
            <p className="eyebrow">Work under NDA</p>
            <h2 id="wt-title">Request a walkthrough</h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => dlg.current?.close()}><IconClose /></button>
        </div>

        {state === "sent" ? (
          <div className="ok-box" role="status">
            <p><strong>Thanks, your request is on its way.</strong></p>
            <p className="muted">I’ll reply by email with a private walkthrough link. A copy of your request has been sent to you.</p>
            <div><button type="button" className="btn btn-sm" onClick={() => dlg.current?.close()}>Close</button></div>
          </div>
        ) : (
          <form ref={form} onSubmit={onSubmit} noValidate>
            <div style={{ display: "grid", gap: "1.1rem" }}>
              <p className="muted" style={{ fontSize: ".95rem" }}>
                These projects are confidential, so I share them privately. Tell me who you are and what you’d like to see. All fields marked required are needed to reply.
              </p>

              {errList.length > 0 && (
                <div ref={summary} className="err-summary" tabIndex={-1} role="alert" aria-labelledby="wt-err-title">
                  <p id="wt-err-title"><strong>Please fix {errList.length === 1 ? "this" : "these"}:</strong></p>
                  <ul>{errList.map(([k, m]) => <li key={k}><a href={`#${fieldId(k)}`} data-no-transition>{m}</a></li>)}</ul>
                </div>
              )}
              {state === "unconfigured" && (
                <div className="err-summary" role="alert">
                  <p>The form isn’t connected yet. Please email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
                </div>
              )}
              {state === "error" && (
                <div className="err-summary" role="alert">
                  <p>Something went wrong. Your answers are kept: try again, or email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
                </div>
              )}

              <div className="row2">
                <div className="field">
                  <label htmlFor="wt-name">Name (required)</label>
                  <input id="wt-name" name="name" type="text" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "wt-name-err" : undefined} />
                  {errors.name && <p id="wt-name-err" className="err">{errors.name}</p>}
                </div>
                <div className="field">
                  <label htmlFor="wt-email">Email (required)</label>
                  <input id="wt-email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "wt-email-err" : undefined} />
                  {errors.email && <p id="wt-email-err" className="err">{errors.email}</p>}
                </div>
                <div className="field">
                  <label htmlFor="wt-company">Company</label>
                  <input id="wt-company" name="company" type="text" autoComplete="organization" />
                </div>
                <div className="field">
                  <label htmlFor="wt-role">Role</label>
                  <input id="wt-role" name="role" type="text" autoComplete="organization-title" />
                </div>
              </div>

              <div className="field">
                <fieldset aria-describedby={errors.cases ? "wt-cases-err" : undefined}>
                  <legend>Projects you’d like to see (required)</legend>
                  {NDA_CASES.map((c, i) => (
                    <label className="check" key={c.id}>
                      <input id={i === 0 ? "wt-cases-first" : undefined} type="checkbox" name="cases" value={c.id} aria-invalid={!!errors.cases} />
                      <span>{c.category}<small>{c.deliverable}</small></span>
                    </label>
                  ))}
                </fieldset>
                {errors.cases && <p id="wt-cases-err" className="err">{errors.cases}</p>}
              </div>

              <div className="field">
                <label htmlFor="wt-message">Message</label>
                <textarea id="wt-message" name="message" maxLength={2000} />
              </div>

              <div className="hp" aria-hidden="true">
                <label htmlFor="wt-website">Leave this empty</label>
                <input id="wt-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <p className="muted" style={{ fontSize: ".82rem" }}>
                Used only to reply to you. Nothing is stored on this website. See the <a href="/privacy">privacy notice</a>.
              </p>
              <div className="btn-row">
                <button type="submit" className="btn btn-primary" disabled={state === "sending"} data-cursor="Send">
                  {state === "sending" ? "Sending…" : "Send request"}
                </button>
                <button type="button" className="btn" onClick={() => dlg.current?.close()}>Cancel</button>
              </div>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
