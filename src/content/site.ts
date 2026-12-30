/**
 * Site copy. Source of truth: copydeck “christophenguyen.com — Homepage, rework v4”
 * plus the approved v1.0 copy review and v1.1 About texts. IDs in comments point to copydeck rows.
 * Do not rewrite approved copy here; change the copydeck first, then this file.
 */

/**
 * The site’s own address, used for canonical links, the sitemap and social previews.
 * 1. NEXT_PUBLIC_SITE_URL if set (at launch: https://christophenguyen.com)
 * 2. otherwise the Vercel production address, provided automatically while previewing
 * 3. otherwise localhost
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE = {
  name: "Christophe Nguyen",
  url: siteUrl(),
  /** false while previewing: search engines are asked not to index the site. */
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
  title: "Christophe Nguyen | Senior Digital Art Director, UI/UX & Design Systems, Montreal", // 0.1
  description:
    "Montreal-based Senior Digital Art Director specializing in UI/UX and design systems. I turn complex healthcare and brand content into clear, on-brand experiences.", // 0.2
  tagline: "Senior Art Director | UI/UX & Design Systems", // 0.3
  email: "hello@christophenguyen.com", // 7.4
  cvPath: "/cv/christophe-nguyen-cv.pdf",
  locale: "en_CA",
  signOff: "Fueled by southern pho and Bialetti-brewed coffee.", // 9.4
};

/**
 * Social profiles (7.5, 9.2). Shown in “Let’s connect” and the footer, and listed in the
 * JSON-LD sameAs. A profile with url: null is simply not rendered.
 */
export type SocialIcon = "linkedin" | "instagram" | "behance" | "darkroom";
export const SOCIAL: { label: string; name: string; url: string | null; icon: SocialIcon }[] = [
  { name: "LinkedIn", icon: "linkedin", label: "Christophe Nguyen on LinkedIn (opens in a new tab)", url: "https://www.linkedin.com/in/christophenguyen/" },
  { name: "Instagram", icon: "instagram", label: "Christophe Nguyen on Instagram (opens in a new tab)", url: "https://www.instagram.com/christophe.nguyen/" },
  { name: "Behance", icon: "behance", label: "Christophe Nguyen on Behance (opens in a new tab)", url: "https://www.behance.net/christophenguyen" },
  { name: "Darkroom", icon: "darkroom", label: "Christophe Nguyen on Darkroom (opens in a new tab)", url: "https://christophenguyen.darkroom.com/" },
];

export const HERO = {
  h1a: "Hi! I’m Christophe,", // 2.1
  h1b: "an Art Director specializing in UI/UX and design systems.", // 2.2
  lede: "I turn complex content into clear, on-brand digital experiences.", // 2.3
  body: "Montreal-based, 15+ years in design. I’m a Senior Digital Art Director at Ogilvy, leading digital projects for international pharmaceutical and healthcare brands.", // 2.4 (v1.0)
  cta1: "Get in touch", // 2.5
  cta2: "Download my CV", // 2.6
};

export const SERVICES = {
  h2: "Making the complex clear, consistent and on-brand", // 3.1
  intro:
    "I bring art direction, interface design and systems thinking together, so every screen looks right, works well and stays consistent as a brand grows.", // 3.2
  items: [
    {
      title: "Art Direction", // 3.3
      text: "I set the visual direction for campaigns and digital experiences, and guide teams from first concept to final production.",
      list: ["Creative Concept Development", "Brand Identity and Visual Language", "Storytelling through Visuals", "Team Leadership and Mentoring"],
    },
    {
      title: "UI Design", // 3.6
      text: "I design clear, accessible interfaces that bring complex information to life with precision and craft.",
      list: ["Visual and Interaction Design", "Wireframing and Prototyping", "Responsive Design", "Accessible Design (WCAG)"],
    },
    {
      title: "UX Design", // 3.9
      text: "I map how people read and move through content, then shape structures and flows that make complex topics easy to follow.",
      list: ["User Research", "Usability Testing", "Information Architecture", "User Flows and Journeys"],
    },
    {
      title: "Design Systems", // 3.12
      text: "I build and maintain design systems that keep multi-brand work consistent and make production easier to scale.",
      list: ["Component Libraries", "Multi-Brand Systems", "Design Standards and Governance", "Figma Training for Design Teams"],
    },
  ],
};

export type MetricKind = "Result" | "Scope";
export type NdaCase = {
  id: string;
  category: string;
  metric: string;
  metricText: string;
  /** Kept for your own tracking (outcome vs size of the work). Not shown on the site. */
  kind: MetricKind;
  deliverable: string;
  description: string;
  demo?: string;
  /** ⚑ false = waiting for confirmation (see npm run prelaunch). */
  approved: boolean;
  note?: string;
};

export const WORK = {
  h2: "Recent work under NDA", // 4.15
  intro:
    "Most of my recent work is for pharmaceutical and healthcare brands, under NDA. Here are five projects, brand names removed.", // 4.16 (v1.0)
  closing: "Detailed walkthroughs are available on request.", // 4.21a
  cta: "Get in touch", // 4.21
};

// 4.17 – 4.20c. The FIRST case is the featured one (larger card, red-pen circle on its figure).
export const NDA_CASES: NdaCase[] = [
  {
    id: "respiratory",
    category: "Respiratory brand",
    metric: "26 / 26",
    metricText: "talking-point rules worked in the developers’ first test",
    kind: "Result",
    deliverable: "iPad sales aid with a patient profile builder, for healthcare professionals",
    description: "I made the coded prototype the spec: the physician builds a real patient, and each answer opens one talking point, one tap from its evidence.",
    demo: "/demos/profile-builder",
    approved: false,
  },
    {
    id: "oncology",
    category: "Oncology screening campaign",
    metric: "56%",
    metricText: "lower cost per entry than the average of 5 other league sponsor programs",
    kind: "Result",
    deliverable: "Pledge campaign for a pro sports league partnership",
    description: "I made the pledge a point for your team: a live leaderboard leads, and sharing scores twice the pledge, so fans carried the reach the budget couldn’t buy.",
    demo: "/demos/team-pledge",
    approved: true,
  },
  {
    id: "haematology",
    category: "Haematology brand",
    metric: "≤ 2",
    metricText: "clicks to reach any page, from 70+ screens of trial data",
    kind: "Scope",
    deliverable: "Website for healthcare professionals",
    description: "70+ screens of clinical trial data organized into 2 patient-type paths, with headline results visible at a glance.",
    demo: "/demos/two-click-map",
    approved: true,
  },
    {
    id: "digestive",
    category: "Digestive health brand",
    metric: "208",
    metricText: "approved screens in one system: 2 patient audiences, 10 regulatory modules",
    kind: "Scope",
    deliverable: "iPad sales aid for physicians",
    description: "A modular sales aid that follows the doctor’s questions in any order, with every claim referenced and safety information always in view.",
    demo: "/demos/any-order-sales-aid",
    approved: true,
  },
  {
    id: "psychiatry",
    category: "Psychiatry brand",
    metric: "127",
    metricText: "desktop and mobile screens on one design system for 2 conditions",
    kind: "Scope",
    deliverable: "Patient and caregiver website",
    description: "One website for two conditions, explaining the treatment, how to take it and its safety information in clear, accessible language.",
    demo: "/demos/one-system-two-conditions",
    approved: true,
  },

   /** {
    id: "vaccine",
    category: "Vaccine brand",
    metric: "19 / 19",
    metricText: "desktop pages with a matching mobile design, across 14 content routes",
    kind: "Scope",
    deliverable: "Website for healthcare professionals",
    description: "Evidence, patient scenarios, safety and coverage in one decision-led path, with each layout matched to the type of content.",
    approved: true,
  }, */
];

/**
 * About. v1.1: the homepage shows a short teaser; the About page tells the longer story.
 * Nothing is repeated word for word between the two.
 */
export const ABOUT = {
  h2: "Behind the designs", // 5.2
  portraitAlt: "Christophe Nguyen, arms crossed, in a dark knit sweater against warm wooden slats", // 5.1
  portraitCredit: "Photo: Yang Guo", // not displayed
  /** Homepage teaser (v1.1, option H2). */
  teaser: "Fifteen years ago I was making websites and 3D animation in Belgium. Now I lead digital projects at Ogilvy in Montreal, mostly for pharmaceutical and healthcare brands. Same goal as always: take something complicated and make it clear.",
  /** About page intro, under the H1 (v1.1). */
  intro: "I started out in Liège doing a bit of everything: graphic design, websites, VFX, 3D animation. That mix taught me how things get made, not just how they look. Since 2019 I’ve been in Montreal, now as a Senior Digital Art Director at Ogilvy.",
  /** Search-engine description of the About page (not displayed). */
  p1: "I’m a Senior Digital Art Director at Ogilvy in Montreal, where I lead digital projects for international pharmaceutical and healthcare brands. My path started in Liège, Belgium, in graphic design, web and 3D, and led me to UI/UX and design systems. I work in both French and English.", // 5.3
  p2: "I do my best work early, in the room with strategy, copy and development. I want to know what a client is really trying to achieve before I design anything.", // 5.4 (v1.0)
  p2b: "I also like passing on what I know: I’ve trained 12+ designers in Figma and set shared design standards across two agencies.", // 5.4b (v1.0)
  p3: "Outside work, I train Muay Thai, take far too many photos, and lose at table soccer with dignity.", // 5.5 (v1.1)
  cta: "Download my CV", // 5.6
};

// 6.1–6.2. ⚑ Official SVG logos still to collect (copydeck §12); names render as wordmarks until then.
export const BRANDS = {
  h2: "Brands I’ve worked with",
  names: ["AstraZеnеca", "Boеhringеr Ingеlhеim", "Pfizеr", "GЅK", "AbbViе", "Abbоtt", "Astеllas", "Viatriѕ", "Brоwning", "Winchеstеr", "Just Fоr Laughѕ", "Smartbоx"],
};

export const CONTACT = {
  leadIn: "Want to chat, play table soccer or work on a project together?", // 7.1
  h2: "Let’s connect", // 7.2
  cta: "Get in touch", // 7.3
};

// Archive (4.3–4.14). Metrics were never confirmed, so no metric slot (PRD §6.6).
export const ARCHIVE = [
  {
    name: "TANK Worldwide",
    oneLiner: "Agency website combining a bold visual system, interaction design and motion.",
    tags: ["Visual Design", "Interaction Design", "Motion Design"],
    alt: "Collage of TANK Worldwide website pages on desktop and mobile, including the Work, People, News and Contact pages",
  },
  {
    name: "Synergie Bois",
    oneLiner: "Website redesign built on a clearer information architecture, so visitors find what they need faster.",
    tags: ["Information Architecture Optimization", "Art Direction", "Website Design"],
    alt: "Collage of Synergie Bois website pages on desktop, tablet and mobile",
  },
  {
    name: "Sublime",
    oneLiner: "E-commerce website shaped by stakeholder and customer interviews, personas and customer journeys.",
    tags: ["UX Research", "Information Architecture", "Art Direction", "Website Design"],
    alt: "Collage of Sublime e-commerce website pages on desktop and mobile, showing product listings and product pages",
  },
];
