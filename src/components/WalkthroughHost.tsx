"use client";

import { useEffect, useRef, useState } from "react";
import { NDA_CASES, SITE } from "@/content/site";
import { IconClose } from "./Icons";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";

type Errors = Partial<Record<"name" | "email" | "cases", string>>;
type State = "form" | "sending" | "sent" | "fallback";

/**
 * “Request a walkthrough” (PRD §6.5). One dialog for the whole site, opened by any
 * [data-walkthrough] button. Walkthroughs are gated: the request is emailed to Christophe.
 */
export function WalkthroughHost() {
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>("form");

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const b = (e.target as Element).closest?.("[data-walkthrough]") as HTMLElement | null;
      if (!b) return;
      opener.current = b;
      const id = b.getAttribute("data-walkthrough") || "";
      setPicked(id && id !== "any" ? [id] : []);
      setErrors({});
      setState("form");
      dlg.current?.showModal();
      play("press");
      track("walkthrough_open", { case: id || "any" });
    };
    document.addEventListener("click", onClick);
    const d = dlg.current!;
    const onClose = () => opener.current?.focus();
    d.addEventListener("close", onClose);
    return () => { document.removeEventListener("click", onClick); d.removeEventListener("close", onClose); };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const email = String(f.get("email") || "").trim();
    const errs: Errors = {};
    if (!name) errs.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter an email address, like name@company.com.";
    if (!picked.length) errs.cases = "Choose at least one project.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/walkthrough", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, company: f.get("company"), message: f.get("message"), cases: picked, website: f.get("website") }),
      });
      if (res.ok) { setState("sent"); announce("Request sent"); track("walkthrough_sent"); play("on"); }
      else setState("fallback");
    } catch { setState("fallback"); }
  }

  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent("Walkthrough request")}&body=${encodeURIComponent(`Projects: ${picked.map((id) => NDA_CASES.find((c) => c.id === id)?.category).filter(Boolean).join(", ") || "-"}\n\n`)}`;
  const errList = Object.entries(errors) as [keyof Errors, string][];

  return (
    <dialog ref={dlg} className="wt glass glass-strong" aria-labelledby="wt-title">
      <div className="wt-in">
        <div className="wt-top">
          <h2 id="wt-title">Request a walkthrough</h2>
          <button type="button" className="icon-btn" aria-label="Close" data-cursor="Close" onClick={() => dlg.current?.close()}><IconClose /></button>
        </div>

        {state === "sent" ? (
          <div className="ok-box" role="status">
            <p><strong>Thanks. Your request is on its way.</strong></p>
            <p className="muted">I’ll reply by email to schedule a short screen-share.</p>
            <div><button type="button" className="btn btn-sm" onClick={() => dlg.current?.close()}>Close</button></div>
          </div>
        ) : state === "fallback" ? (
          <div className="ok-box" role="status">
            <p><strong>The form isn’t connected yet.</strong></p>
            <p className="muted">Please send the request by email instead. Your project choices are already in the message.</p>
            <div><a className="btn btn-sm btn-primary" href={mailto} data-cursor="Write">Email {SITE.email}</a></div>
          </div>
        ) : (
          <form noValidate onSubmit={submit} style={{ display: "grid", gap: "1.1rem" }}>
            <p className="muted">These projects are under NDA, so I share them in a short private screen-share. Tell me which ones interest you.</p>
            {errList.length > 0 && (
              <div className="err-summary" ref={summary} tabIndex={-1} role="alert">
                <strong>Please fix {errList.length === 1 ? "1 thing" : `${errList.length} things`}:</strong>
                <ul>{errList.map(([k, v]) => <li key={k}><a href={`#wt-${k}`}>{v}</a></li>)}</ul>
              </div>
            )}
            <div className="row2">
              <div className="field">
                <label htmlFor="wt-name">Name</label>
                <input id="wt-name" name="name" type="text" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "wt-name-err" : undefined} />
                {errors.name && <p id="wt-name-err" className="err">{errors.name}</p>}
              </div>
              <div className="field">
                <label htmlFor="wt-email">Work email</label>
                <input id="wt-email" name="email" type="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "wt-email-err" : undefined} />
                {errors.email && <p id="wt-email-err" className="err">{errors.email}</p>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="wt-company">Company <span className="muted">(optional)</span></label>
              <input id="wt-company" name="company" type="text" autoComplete="organization" />
            </div>
            <div className="field">
              <fieldset aria-describedby={errors.cases ? "wt-cases-err" : undefined}>
                <legend id="wt-cases">Projects</legend>
                {NDA_CASES.map((c) => (
                  <label key={c.id} className="check">
                    <input type="checkbox" checked={picked.includes(c.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
                    <span>{c.category}<small>{c.deliverable}</small></span>
                  </label>
                ))}
              </fieldset>
              {errors.cases && <p id="wt-cases-err" className="err">{errors.cases}</p>}
            </div>
            <div className="field">
              <label htmlFor="wt-message">Anything specific? <span className="muted">(optional)</span></label>
              <textarea id="wt-message" name="message" />
            </div>
            <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="btn-row">
              <button type="submit" className="btn btn-primary" disabled={state === "sending"} data-cursor="Send">{state === "sending" ? "Sending…" : "Send request"}</button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
