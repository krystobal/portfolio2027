"use client";

import { useEffect, useState } from "react";

/**
 * Copyright year. Pages are pre-built on Vercel, so a server-side year would freeze at build time.
 * This re-reads the year in the visitor’s browser, so it rolls over on 1 January without a redeploy.
 */
export function Year({ built }: { built: number }) {
  const [y, setY] = useState(built);
  useEffect(() => { setY(new Date().getFullYear()); }, []);
  return <span suppressHydrationWarning>{y}</span>;
}
