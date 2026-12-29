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
    title: "Pick the patient, not the trial",
    seoTitle: "Evidence-heavy HCP website: patient-first navigation, chart system and mobile re-composition",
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
    title: "A conversation, not a dashboard",
    seoTitle: "Patient profile builder for an iPad sales aid: interaction design and prototype-as-spec",
    challenge:
      "Reps had a 30-page static deck they presented the same way to every physician. The brand wanted a two-way conversation built around the physician’s own patients, on an iPad platform with hard technical limits, with every word cleared by medical, legal and regulatory review.",
    decision: [
      "I let the patient lead. The physician describes a real patient, and each answer brings up one talking point: the newest opens, the older ones fold away. The rule I broke: show everything the data can say. A dashboard of results would have looked thorough and ended the conversation.",
      "I kept every talking point one tap from its evidence, and one tap back. Doctors want proof the moment a claim appears; reps lose them if the patient they just built disappears. A deck is read in a fixed order. This one follows the physician’s questions.",
      "I made the coded prototype the developers’ specification. A static handoff couldn’t describe a tool that thinks, so the prototype carried every behaviour, and it found the platform’s limits before development did. All 26 talking-point rules worked in the developers’ first test.",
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
  {
    slug: "team-pledge",
    caseId: "oncology",
    title: "Make it about the team",
    seoTitle: "Gamified health pledge campaign: leaderboard, share loop and edge-state design",
    challenge:
      "A pharma brand and a pro sports league wanted fans to pledge to talk to a doctor about cancer screening. Fans skip health content, every word went through medical, legal and regulatory review, and the promotional budget was about a seventh of what comparable league sponsor programs spent.",
    decision: [
      "I led with the rivalry, not the cause. Fans won’t do much because a drug company asks, but they’ll do almost anything for their team. So the live standings became the hero, each pledge scored 25 points for your team, and the health message rode in the headline instead of the fine print.",
      "I made sharing worth twice the pledge: 50 points. The budget couldn’t buy reach, so fans had to carry it, and what they shared was the game, not a health claim. 11% of people who pledged went on to share.",
      "I designed the edges as carefully as the hero. A duplicate entry, a confirmation or a legal exit notice can each end a journey. Here each one leads somewhere: back to the leaderboard, or on to the share.",
      "Reading the result honestly: the 56% lower cost per entry is a campaign result, shaped by media, prizes and partners as well as design. There was no A/B test. What the experience owns is the part after the click: 2.14% of visitors pledged, and 11% of them shared.",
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
