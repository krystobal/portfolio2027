"use client";
import { useEffect, useState } from "react";
import { currentCard, type Card } from "@/content/currently";

/**
 * “Currently” card (About page). The card is chosen in the browser, so the static site always shows
 * this half-week’s card without a rebuild. Before it’s chosen (and without JavaScript) nothing shows.
 */
export function Currently() {
  const [card, setCard] = useState<Card | null>(null);
  useEffect(() => setCard(currentCard()), []);
  return (
    <aside className="currently glass" aria-labelledby="currently-label" data-ready={card ? "" : undefined}>
      <p id="currently-label" className="eyebrow">Currently</p>
      <p className="currently-text">{card?.text ?? "\u00a0"}</p>
    </aside>
  );
}
