import { LOGO_PATHS } from "@/content/logo";

/** CN mark. Black parts follow currentColor (theme-aware); the triangle is always #F4250E. */
export function Logo({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 641 554" aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <path className={animated ? "i-chev" : undefined} d={LOGO_PATHS.chev} />
        <path className={animated ? "i-bar" : undefined} d={LOGO_PATHS.bar} />
        <path className={animated ? "i-rb" : undefined} d={LOGO_PATHS.rb} />
      </g>
      <path className={animated ? "i-tri" : undefined} fill="#F4250E" d={LOGO_PATHS.tri} />
    </svg>
  );
}

/** The Signal triangle on its own. */
export function Triangle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 130" aria-hidden="true" focusable="false">
      <path d="M54 8 L6 65 L54 122 Z" fill="#F4250E" stroke="#F4250E" strokeWidth="10" strokeLinejoin="round" />
    </svg>
  );
}
