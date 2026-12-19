/**
 * Decision demos (PRD §6.2). Everything inside a demo is fictional.
 *
 * ⚑ DRAFT TEXT: “challenge” and “decision” were drafted by Copilot from the copydeck card copy only.
 * The rejected alternatives are plausible framings, NOT verified project history.
 * Christophe must rewrite or approve each one, then set approved: true.
 */
export type DemoMeta = {
  slug: string;
  caseId: string;
  title: string;
  seoTitle: string;
  challenge: string;
  decision: string[];
  approved: boolean;
};

export const DEMOS: DemoMeta[] = [
  {
    slug: "two-click-map",
    caseId: "haematology",
    title: "Two clicks to anything",
    seoTitle: "Two-click information architecture for a clinical evidence website",
    challenge:
      "A website for doctors had to hold more than 70 screens of clinical trial data. The risk: a deep, study-shaped menu that only the brand team could navigate.",
    decision: [
      "I organized the content around the question a doctor actually starts with: which type of patient am I treating? That gave two paths. Inside each path, every topic sits one level down, so any page is at most two clicks from the home page.",
      "The alternative was to mirror the structure of the trials themselves. It would have been faster to approve, but it asked doctors to learn our structure instead of using theirs.",
      "The trade-off: some content appears in both paths. I accepted that duplication, kept it in one shared component, and put the headline results on each path’s first screen so the answer comes before the detail.",
    ],
    approved: false,
  },
  {
    slug: "profile-builder",
    caseId: "respiratory",
    title: "Six panels, one conversation",
    seoTitle: "Interactive patient profile builder for a sales aid",
    challenge:
      "Sales reps had six clinical panels to walk through with a physician. A static sequence turns a conversation into a presentation.",
    decision: [
      "I turned the panels into a short profile the rep and physician build together. Each answer narrows the evidence, and the tool brings up only the card that fits the patient they described.",
      "The alternative was a better-designed version of the six panels. It would have looked cleaner but kept the rep talking and the physician listening.",
      "The trade-off: less control over the order of the story. I protected it with fixed rules for what can appear, so every path stays within the approved content.",
    ],
    approved: false,
  },
  {
    slug: "any-order-sales-aid",
    caseId: "digestive",
    title: "Follow the doctor, not the deck",
    seoTitle: "Modular, non-linear iPad sales aid design",
    challenge:
      "Physicians ask questions in their own order. A linear sales aid forces the rep to skip ahead, lose their place, or ignore the question.",
    decision: [
      "I designed the content as independent modules that open from any question, in any order. References open in place, and safety information stays docked on every screen, so moving freely never breaks compliance.",
      "The alternative was a single approved flow with a table of contents. Simpler to review, but it treats the doctor’s question as an interruption.",
      "The trade-off: every module has to stand on its own, which means more review work up front. One system of modules and rules kept that manageable.",
    ],
    approved: false,
  },
  {
    slug: "one-system-two-conditions",
    caseId: "psychiatry",
    title: "One system, two conditions",
    seoTitle: "One design system serving two patient audiences",
    challenge:
      "One treatment, two conditions, two audiences of patients and caregivers. Two separate websites would double the work and slowly drift apart.",
    decision: [
      "I built one set of components and gave each condition its own layer of design tokens: colour, illustration and tone. Switching the condition changes the theme, never the structure.",
      "The alternative was two websites sharing a style guide. More freedom for each, but every update would happen twice and the two would diverge.",
      "The trade-off: each condition gets less visual freedom. Plain, accessible language and a shared structure made that a benefit for readers, not a compromise.",
    ],
    approved: false,
  },
];

export const demoBySlug = (slug: string) => DEMOS.find((d) => d.slug === slug)!;

/** Designer’s view “why” annotations, one per home section (PRD §7.7). ⚑ Drafts to approve. */
export const WHY = {
  hero: "Name, title and specialty in one H1: what a recruiter needs in the first second.",
  work: "Metrics replace screenshots. Each number is tagged Result or Scope so none overclaims.",
  services: "Four columns, one rhythm. Lists, not paragraphs, because people scan them.",
  about: "One portrait, one short story. The full CV is one click away.",
  brands: "Names only, monochrome. Proof without decoration.",
  contact: "One action, repeated on every page. No contact page to hunt for.",
};
