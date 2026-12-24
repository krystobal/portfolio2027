import { SOCIAL, type SocialIcon } from "@/content/site";

/** Icon + label links to Christophe’s profiles. Used in “Let’s connect” and the footer. */
const PATHS: Record<SocialIcon, React.ReactNode> = {
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5v6M7.5 7.5v.01M11 16.5v-6M11 13.2c0-1.6 1-2.7 2.4-2.7s2.1.9 2.1 2.6v3.4" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.3 6.7v.01" />
    </>
  ),
  behance: (
    <>
      <path d="M3 6.5h5a2.6 2.6 0 0 1 0 5.2H3zM3 11.7h5.6a2.9 2.9 0 0 1 0 5.8H3zM3 6.5v11" />
      <path d="M14.5 14h6.3a3.2 3.2 0 1 0-1 2.4M15 7.5h4.6" />
    </>
  ),
  darkroom: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M8 6l1.4-2.2h5.2L16 6" />
      <circle cx="12" cy="12.5" r="3.6" />
    </>
  ),
};

export function SocialLinks({ className = "socials" }: { className?: string }) {
  const items = SOCIAL.filter((s) => s.url);
  if (!items.length) return null;
  return (
    <ul role="list" className={className}>
      {items.map((s) => (
        <li key={s.name}>
          <a href={s.url!} target="_blank" rel="me noopener noreferrer" aria-label={s.label} data-cursor="Visit ↗" data-umami-event={`social_${s.icon}`}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              {PATHS[s.icon]}
            </svg>
            <span>{s.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
