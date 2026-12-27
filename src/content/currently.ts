/**
 * “Currently” cards (About page). One card at a time, changing twice a week:
 * Monday and Thursday at midnight, Montreal time. Everyone sees the same card.
 *
 * - season: only shown in that season (winter Dec–Feb, spring Mar–May, summer Jun–Aug, fall Sep–Nov).
 * - window: only shown between those dates (month-day, inclusive); event cards take priority
 *   in their window. Windows may wrap the year (e.g. 12-29 → 01-10).
 * - No card comes back within 40 changes (about 20 weeks), and the cards that have waited
 *   longest are favoured, so every card gets its turn (seasonal ones every season).
 *
 * To add a card: add a line below. To retire one: delete its line.
 */
export type Season = "winter" | "spring" | "summer" | "fall";
export type Card = { text: string; season?: Season; window?: [string, string] };

export const CARDS: Card[] = [
  // ---------------------------------------------------------------- any time of year
  { text: "Sparring. Head still attached." },
  { text: "Losing at table soccer, gracefully." },
  { text: "Taking 400 photos to keep 3." },
  { text: "Kerning things that don’t need kerning." },
  { text: "Pretending my moka pot is an espresso machine." },
  { text: "Learning that “one more round” is never one more round." },
  { text: "Training my left hook and my left-alignment." },
  { text: "Checking contrast ratios on restaurant menus." },
  { text: "Scouting new corners of the city with my camera." },
  { text: "Renaming Figma layers. Again." },
  { text: "Hunting for the best bowl of pho in Montreal. Research ongoing." },
  { text: "Explaining to my family what an art director actually does." },
  { text: "Arguing with myself about 4 px vs 8 px." },
  { text: "Spotting bad typography on street signs. Saying nothing. Mostly." },
  { text: "Waiting for the perfect light. Still waiting." },
  { text: "Shooting reflections in puddles." },
  { text: "Icing a shin. Muay Thai sends its regards." },
  { text: "Switching between French and English mid-sentence." },
  { text: "Building things on this site that nobody asked for." },
  { text: "Choosing between two nearly identical reds." },
  { text: "Collecting fonts I’ll never use." },
  { text: "Turning “quick question” into a 45-minute call." },
  { text: "Cleaning my lens. Then cleaning it again." },
  { text: "Practicing my spinning elbow. Carefully." },
  { text: "Grinding coffee louder than my neighbours would like." },
  { text: "Learning one new keyboard shortcut a week." },
  { text: "Moving that button 1 px to the left. Then back." },
  { text: "Spotting design systems in the wild: metro signs, mostly." },
  { text: "Losing a staring contest with a blank artboard." },
  { text: "Feeding my camera roll a healthy diet of shadows." },
  { text: "Teaching my camera to focus on the right thing. It’s mutual." },
  { text: "Saying “make the logo bigger.” Ironically. Mostly." },
  { text: "Losing an argument with a style guide." },
  { text: "Re-reading my own copydeck. Finding a typo. Again." },
  { text: "Shadowboxing in the elevator when nobody’s looking." },
  { text: "Rebuilding a component that already worked." },
  { text: "Testing this site at 320 px. You never know." },
  { text: "Practicing patience. Mostly with printers." },
  { text: "Asking “what problem are we solving?” Again." },
  { text: "Hoarding screenshots “for inspiration.”" },
  { text: "Finding out the bug was one missing character." },
  { text: "Measuring twice, exporting once." },
  { text: "Trying to name a Figma file without the word “final.”" },
  { text: "Turning off notifications. Turning them back on." },
  { text: "Discovering a new pho spot. Ordering the same thing." },
  { text: "Wearing black. It’s a uniform, not a personality." },
  { text: "Cleaning my desk for the third time this week." },
  { text: "Feeling smug about a perfectly aligned grid." },
  { text: "Teaching a teammate auto layout. Learning something back." },
  { text: "Going from pad work to pixel work." },
  { text: "Wrapping my hands for training. Badly." },
  { text: "Trying a new lens. Blaming the old one." },
  { text: "Saying “it’s a quick fix” for the last time. Probably." },
  { text: "Choosing between Helvetica and… Helvetica." },
  { text: "Getting lost in a hardware store aisle." },
  { text: "Photographing doors. Montreal has great doors." },
  { text: "Photographing outdoor staircases. Montreal has great staircases." },
  { text: "Learning to love the undo button." },
  { text: "Writing alt text for my own photos." },
  { text: "Counting the shades of grey on this site. Too many." },
  { text: "Biking to training. Training. Biking back, slower." },
  { text: "Playing the same album on repeat while designing." },
  { text: "Keeping a plant alive. Week three." },
  { text: "Trading table soccer trash talk with the developers." },
  { text: "Making a playlist for a project. Spending longer on the playlist." },
  { text: "Looking at old work. Wincing. Growing." },
  { text: "Learning which camera strap squeaks less." },
  { text: "Pretending to understand my fridge’s settings." },
  { text: "Waiting for the rice cooker like it’s a product launch." },
  { text: "Drinking coffee from a mug that says “Lorem ipsum.”" },

  // ---------------------------------------------------------------- winter
  { text: "Enjoying Montreal’s “mild” winter.", season: "winter" },
  { text: "Shovelling the same driveway for the third time today.", season: "winter" },
  { text: "Shooting snow before it turns grey.", season: "winter" },
  { text: "Waiting for the snow-removal trucks with a coffee.", season: "winter" },
  { text: "Walking like a penguin on icy sidewalks.", season: "winter" },
  { text: "Taking my boots off at every door.", season: "winter" },
  { text: "Shooting the city’s blue hour at 4 p.m.", season: "winter" },
  { text: "Learning cross-country skiing. The snow is winning.", season: "winter" },
  { text: "Warming the camera battery in my pocket.", season: "winter" },
  { text: "Skating at the Old Port, upright most of the time.", season: "winter" },
  { text: "Igloofest: dancing in a snowsuit, the Montreal way.", window: ["01-10", "02-10"] },
  { text: "Christmas: designing gift tags nobody will read.", window: ["12-10", "12-26"] },
  { text: "New year, same Figma file.", window: ["12-29", "01-10"] },
  { text: "Valentine’s Day: sending a well-kerned card.", window: ["02-04", "02-14"] },
  { text: "Montréal en Lumière: eating outside at −15 °C, on purpose.", window: ["02-15", "03-05"] },

  // ---------------------------------------------------------------- spring
  { text: "Dodging potholes the size of small lakes.", season: "spring" },
  { text: "Watching terraces open one by one.", season: "spring" },
  { text: "Taking the bike out. Regretting it on the first hill.", season: "spring" },
  { text: "Photographing the first green leaves on the mountain.", season: "spring" },
  { text: "Putting the winter coat away. Getting it back out.", season: "spring" },
  { text: "Watching snowbanks shrink like a progress bar.", season: "spring" },
  { text: "Opening the windows for the first time in five months.", season: "spring" },
  { text: "Spring-cleaning my Figma files.", season: "spring" },
  { text: "Photographing blossoms before the rain wins.", season: "spring" },
  { text: "Swapping winter tires. Spring is now official.", season: "spring" },
  { text: "Sugar shack season: maple syrup on everything.", window: ["03-01", "04-25"] },
  { text: "Easter: hunting chocolate with professional focus.", window: ["03-25", "04-22"] },

  // ---------------------------------------------------------------- summer
  { text: "Counting orange construction cones on my commute.", season: "summer" },
  { text: "Chasing golden hour along the Lachine Canal.", season: "summer" },
  { text: "Shooting fireworks over the river from a rooftop.", season: "summer" },
  { text: "Eating poutine at a festival. For research.", season: "summer" },
  { text: "Hiding from the humidity in an air-conditioned café.", season: "summer" },
  { text: "Shooting street festivals with too many lenses.", season: "summer" },
  { text: "Training in a gym with no AC. Character-building.", season: "summer" },
  { text: "Escaping to the Eastern Townships for a weekend.", season: "summer" },
  { text: "Mosquitoes: 1. Me: 0.", season: "summer" },
  { text: "Grand Prix weekend: the city goes very fast, briefly.", window: ["06-01", "06-20"] },
  { text: "Saint-Jean: blue everywhere for a day.", window: ["06-17", "06-24"] },
  { text: "Jazz Fest: free shows, sticky sidewalks, no regrets.", window: ["06-22", "07-08"] },
  { text: "Moving Day, July 1: helping a friend carry a couch up three floors.", window: ["06-25", "07-01"] },
  { text: "July 1: Canada Day and Moving Day, same date, opposite moods.", window: ["06-25", "07-03"] },
  { text: "Just For Laughs: laughing at jokes I’m not supposed to repeat at work.", window: ["07-08", "07-31"] },

  // ---------------------------------------------------------------- fall
  { text: "Shooting the mountain while it’s on fire (in colour only).", season: "fall" },
  { text: "Apple picking, mostly eating.", season: "fall" },
  { text: "Looking for my tuque from last year.", season: "fall" },
  { text: "Raking leaves. Then jumping in them.", season: "fall" },
  { text: "First frost on the windshield.", season: "fall" },
  { text: "Shooting fog over the St. Lawrence.", season: "fall" },
  { text: "Pulling out the wool sweaters.", season: "fall" },
  { text: "Pumpkin spice: politely declining.", season: "fall" },
  { text: "Back-to-school energy, without the school.", window: ["08-25", "09-15"] },
  { text: "Thanksgiving: two helpings and a nap.", window: ["10-03", "10-14"] },
  { text: "Halloween: carving a pumpkin with clean vector curves.", window: ["10-18", "10-31"] },
  { text: "Daylight saving ends: an extra hour, spent in Figma.", window: ["10-30", "11-08"] },
  { text: "Black Friday: buying nothing, proudly.", window: ["11-20", "11-30"] },
];

// ---------------------------------------------------------------------------- selection
const ZONE = "America/Toronto";              // Montreal time
const EPOCH = Date.UTC(2027, 0, 4);          // a Monday: change no. 0
const DAY = 86_400_000;
const NO_REPEAT = 40;                        // changes before a card can return

/** Montreal calendar date as a UTC timestamp at midnight. */
function montrealDay(now: Date) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const g = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return Date.UTC(g("year"), g("month") - 1, g("day"));
}
const md = (t: number) => { const d = new Date(t); return (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const parse = (s: string) => Number(s.slice(0, 2)) * 100 + Number(s.slice(3, 5));
const seasonOf = (t: number): Season => { const m = new Date(t).getUTCMonth() + 1; return m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "fall"; };
const inWindow = (t: number, [a, b]: [string, string]) => { const x = md(t), s = parse(a), e = parse(b); return s <= e ? x >= s && x <= e : x >= s || x <= e; };
/** Small deterministic random number generator, so every visitor gets the same card. */
const rand = (seed: number) => { let t = (seed + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Index of the change (Mon / Thu) and the date it started. */
function changeAt(day: number) {
  const days = Math.floor((day - EPOCH) / DAY);
  const week = Math.floor(days / 7), half = ((days % 7) + 7) % 7 >= 3 ? 1 : 0;
  return { n: week * 2 + half, start: EPOCH + (week * 7 + half * 3) * DAY };
}
const startOf = (n: number) => EPOCH + (Math.floor(n / 2) * 7 + (((n % 2) + 2) % 2) * 3) * DAY;

function pick(n: number, recent: number[], last: Map<number, number>) {
  const t = startOf(n), season = seasonOf(t);
  const fresh = (i: number) => !recent.includes(i);
  const all = CARDS.map((_, i) => i);
  const events = all.filter((i) => CARDS[i].window && inWindow(t, CARDS[i].window!) && fresh(i));
  const base = all.filter((i) => !CARDS[i].window && (!CARDS[i].season || CARDS[i].season === season));
  let pool = events.length ? events : base.filter(fresh);
  if (!pool.length) pool = base;
  // favour the cards that have waited longest (never-shown first), then pick at random among them,
  // so every card gets its turn and seasonal cards come back each season
  if (!events.length) {
    pool = [...pool].sort((x, y) => (last.get(x) ?? -1e9) - (last.get(y) ?? -1e9));
    pool = pool.slice(0, Math.max(3, Math.ceil(pool.length / 4)));
  }
  return pool[Math.floor(rand(n * 2654435761) * pool.length)];
}

/** The card for a given moment. Replays every change since the start, so “no repeat” holds. */
export function currentCard(now = new Date()): Card {
  const { n } = changeAt(montrealDay(now));
  const first = Math.min(0, n), recent: number[] = [], last = new Map<number, number>();
  let i = 0;
  for (let k = first; k <= n; k++) {
    i = pick(k, recent, last);
    recent.push(i); last.set(i, k);
    if (recent.length > NO_REPEAT) recent.shift();
  }
  return CARDS[i];
}
