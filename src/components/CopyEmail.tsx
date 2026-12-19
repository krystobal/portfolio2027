"use client";
import { useState } from "react";
import { announce } from "@/lib/announce";
import { track } from "@/lib/track";
import { play } from "@/lib/sound";
import { IconCopy } from "./Icons";

export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={done ? "Email address copied" : "Copy email address"}
      data-cursor={done ? "Copied" : "Copy"}
      data-magnet
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setDone(true);
          play("press");
          announce("Email address copied to clipboard");
          track("email_copy");
          setTimeout(() => setDone(false), 2400);
        } catch {
          announce(`Copy failed. The address is ${email}`);
        }
      }}
    >
      <IconCopy />
    </button>
  );
}
