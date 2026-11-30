/** Deterministic brand-guideline generator. Runs in the browser, no API needed. */

export const TRAITS = [
  "Premium", "Bold", "Trustworthy", "Innovative", "Warm",
  "Playful", "Calm", "Minimal", "Expert", "Rebellious",
] as const;
export type Trait = (typeof TRAITS)[number];

export const MOODS = [
  { id: "ocean", label: "Ocean", hue: 205 },
  { id: "mint", label: "Mint", hue: 158 },
  { id: "forest", label: "Forest", hue: 140 },
  { id: "desert", label: "Desert", hue: 32 },
  { id: "sunset", label: "Sunset", hue: 12 },
  { id: "royal", label: "Royal", hue: 255 },
  { id: "rose", label: "Rose", hue: 340 },
  { id: "mono", label: "Monochrome", hue: 0 },
] as const;

export const INDUSTRIES = [
  "Real estate", "Beauty & wellness", "Hospitality & travel", "Finance & investment",
  "Retail & e-commerce", "Professional services", "Health & clinics", "Technology",
  "Food & beverage", "Education", "Personal brand / creator", "Other",
];

export type KitInput = {
  /** Who the guidelines are for */
  subject: "company" | "person";
  name: string;
  industry: string;
  audience: string;
  traits: Trait[];
  mood: string;
  customHex?: string;
};

export type Swatch = { hex: string; role: string; use: string; onColor: string };
export type Kit = {
  palette: Swatch[];
  fonts: { heading: string; body: string; headingWeight: number; why: string };
  voice: { is: string; isNot: string }[];
  dos: string[];
  donts: string[];
  pillars: string[];
  taglines: string[];
  summary: string;
};

/* ── colour maths ── */
function hslToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
}
function hexToHsl(hex: string): [number, number, number] {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16) / 255, g = parseInt(m.slice(2, 4), 16) / 255, b = parseInt(m.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function readableOn(hex: string) {
  const L = luminance(hex);
  const vsWhite = 1.05 / (L + 0.05), vsBlack = (L + 0.05) / 0.05;
  return vsBlack >= vsWhite ? "#0a0a0a" : "#ffffff";
}
export const isHex = (s?: string) => !!s && /^#?[0-9a-f]{6}$/i.test(s.trim());

/* ── content maps ── */
const FONT_MAP: Record<Trait, { heading: string; body: string; w: number; why: string }> = {
  Premium: { heading: "Playfair Display", body: "Inter", w: 600, why: "A high-contrast serif signals craft and price; Inter keeps body copy crisp." },
  Bold: { heading: "Archivo Black", body: "Archivo", w: 400, why: "Heavy, compact headlines that hold attention in a feed." },
  Trustworthy: { heading: "Merriweather", body: "Source Sans 3", w: 700, why: "Sturdy, bookish serif paired with a neutral sans that reads well at any size." },
  Innovative: { heading: "Space Grotesk", body: "IBM Plex Sans", w: 700, why: "Geometric quirks feel forward-looking without sacrificing legibility." },
  Warm: { heading: "Fraunces", body: "Lato", w: 600, why: "Soft, friendly serif curves with a humanist sans for body text." },
  Playful: { heading: "Fredoka", body: "Nunito", w: 600, why: "Rounded shapes that feel approachable and fun." },
  Calm: { heading: "DM Serif Display", body: "DM Sans", w: 400, why: "Gentle contrast and generous spacing keep the page quiet." },
  Minimal: { heading: "Inter", body: "Inter", w: 800, why: "One disciplined family; hierarchy comes from weight and space." },
  Expert: { heading: "IBM Plex Serif", body: "IBM Plex Sans", w: 600, why: "A technical superfamily that reads as precise and informed." },
  Rebellious: { heading: "Bebas Neue", body: "Work Sans", w: 400, why: "Tall, condensed display type with an unapologetic edge." },
};

const VOICE_MAP: Record<Trait, { is: string; isNot: string; do: string; dont: string }> = {
  Premium: { is: "Considered", isNot: "flashy", do: "Use fewer, better words and let space do the work.", dont: "Discount language, urgency tricks or emoji clutter." },
  Bold: { is: "Direct", isNot: "aggressive", do: "Lead with the claim, then prove it.", dont: "Hedging phrases like “we think” or “maybe”." },
  Trustworthy: { is: "Transparent", isNot: "corporate", do: "Show numbers, names and process.", dont: "Vague promises you can't evidence." },
  Innovative: { is: "Curious", isNot: "jargon-heavy", do: "Explain new ideas with everyday comparisons.", dont: "Buzzwords without a concrete example." },
  Warm: { is: "Friendly", isNot: "casual to a fault", do: "Write like you're talking to one person.", dont: "Cold, passive constructions." },
  Playful: { is: "Witty", isNot: "silly", do: "Use humour to make a point land.", dont: "Jokes that need explaining." },
  Calm: { is: "Reassuring", isNot: "passive", do: "Short sentences, steady rhythm, clear next steps.", dont: "Exclamation marks and alarm words." },
  Minimal: { is: "Concise", isNot: "cold", do: "Cut every word that doesn't earn its place.", dont: "Long intros before the point." },
  Expert: { is: "Authoritative", isNot: "condescending", do: "Teach something useful in every post.", dont: "Talking down or over-qualifying." },
  Rebellious: { is: "Provocative", isNot: "hostile", do: "Name the industry habit you're against.", dont: "Punching at customers." },
};

function pick<T>(arr: T[], seed: number, n: number) {
  const out: T[] = [];
  for (let i = 0; i < arr.length && out.length < n; i++) out.push(arr[(seed + i * 3) % arr.length]);
  return [...new Set(out)];
}

function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Math.abs(h);
}

export function generateKit(input: KitInput): Kit {
  const traits = input.traits.length ? input.traits : (["Trustworthy"] as Trait[]);
  const lead = traits[0];
  const seed = hash(input.name + input.industry);

  /* palette */
  const mood = MOODS.find((m) => m.id === input.mood) ?? MOODS[0];
  let [h, s, l] = isHex(input.customHex) ? hexToHsl("#" + input.customHex!.replace("#", "")) : [mood.hue, 62, 46];
  if (mood.id === "mono" && !isHex(input.customHex)) s = 0;
  if (traits.includes("Premium") || traits.includes("Calm")) { s = Math.min(s, 45); l = Math.min(l, 38); }
  if (traits.includes("Playful") || traits.includes("Bold")) { s = Math.max(s, 72); }
  const primary = hslToHex(h, s, l);
  const deep = hslToHex(h, Math.min(s, 40), 12);
  const light = hslToHex(h, Math.min(s, 22), 96);
  const accentHue = traits.includes("Calm") || traits.includes("Minimal") ? (h + 30) % 360 : (h + 180) % 360;
  const accent = hslToHex(accentHue, s === 0 ? 0 : 78, s === 0 ? 55 : 58);
  const neutral = hslToHex(h, 6, 45);
  const sw = (hex: string, role: string, use: string): Swatch => ({ hex, role, use, onColor: readableOn(hex) });
  const palette = [
    sw(primary, "Primary", "Logo, buttons, key headlines · 30%"),
    sw(deep, "Deep", "Backgrounds and body text · 40%"),
    sw(light, "Light", "Page and card backgrounds · 20%"),
    sw(accent, "Accent", "Highlights and calls to action · 5%"),
    sw(neutral, "Neutral", "Captions, borders, UI · 5%"),
  ];

  /* type */
  const f = FONT_MAP[lead];

  /* voice */
  const voice = traits.slice(0, 3).map((t) => ({ is: VOICE_MAP[t].is, isNot: VOICE_MAP[t].isNot }));
  const dos = traits.slice(0, 3).map((t) => VOICE_MAP[t].do);
  const donts = traits.slice(0, 3).map((t) => VOICE_MAP[t].dont);

  /* messaging */
  const aud = input.audience.trim() || "your customers";
  const ind = input.industry.toLowerCase();
  const pillarPool = [
    `Proof: real results for ${aud}`,
    `Education: what ${aud} should know about ${ind}`,
    `Behind the scenes: how ${input.name} works`,
    `Opinion: where ${ind} is heading next`,
    `People: the faces and stories behind ${input.name}`,
    `Community: wins and stories from ${aud}`,
  ];
  const tagPool = [
    `${input.name}. ${VOICE_MAP[lead].is} by design.`,
    `${capital(ind)}, done properly.`,
    `Made for ${aud}.`,
    `The ${lead.toLowerCase()} side of ${ind}.`,
    `Less noise. More ${input.name}.`,
    `Built around ${aud}, not the other way round.`,
    `Where ${aud} start.`,
  ];

  return {
    palette,
    fonts: { heading: f.heading, body: f.body, headingWeight: f.w, why: f.why },
    voice,
    dos,
    donts,
    pillars: pick(pillarPool, seed, 4),
    taglines: pick(tagPool, seed, 3),
    summary:
      input.subject === "person"
        ? `${input.name} is ${an(traits[0])} ${traits.map((t) => t.toLowerCase()).join(", ")} personal brand in ${ind}, speaking to ${aud}.`
        : `${input.name} is ${an(traits[0])} ${traits.map((t) => t.toLowerCase()).join(", ")} ${ind} brand for ${aud}.`,
  };
}

const an = (word: string) => (/^[aeiou]/i.test(word) ? "an" : "a");
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function googleFontsHref(fonts: string[]) {
  const single = new Set(["Archivo Black", "Bebas Neue", "DM Serif Display"]);
  const fam = [...new Set(fonts)]
    .map((f) => `family=${f.replace(/ /g, "+")}${single.has(f) ? "" : ":wght@400;600;700;800"}`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${fam}&display=swap`;
}
