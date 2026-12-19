/** Polite screen-reader announcements through the single live region in the layout. */
export function announce(message: string) {
  const el = document.getElementById("cn-announcer");
  if (!el) return;
  el.textContent = "";
  requestAnimationFrame(() => { el.textContent = message; });
}
