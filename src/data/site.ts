/**
 * Single source of truth for everything the site shows.
 * Edit copy, clients, videos and links here; components only render it.
 */

export const CONTACT = {
  email: "info@seedrix.co",
  phone: "+971 54 414 1077",
  phoneHref: "tel:+971544141077",
  whatsapp: "https://wa.me/971544141077",
  editorUrl: "https://editor.seedrix.co",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/seedrix.co/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/seedrix-co/" },
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61587673930097" },
  ],
} as const;

export const FOUNDER = {
  name: "Sanji Poobalakumar",
  role: "Founder & Director",
  study: "MSc Data Science and Artificial Intelligence, Middlesex University",
  email: "ceo@seedrix.co",
  phone: "+971 54 414 1077",
};

/* ───────────── Positioning & flow ───────────── */

export const TAGLINE = "Build. Automate. Grow.";

export const POSITIONING =
  "Seedrix is a digital transformation agency in Dubai. We build AI automations, websites and custom software, and create content for corporate and personal brands, so the story people see and the systems behind it grow together.";

/** Hero chips: what the visitor wants. Picking one jumps to proof and pre-fills the contact form. */
export const INTENTS = [
  { id: "brand", label: "I want a brand", service: "Commercial content & shoots", target: "commercial" },
  { id: "automate", label: "Automate my business", service: "AI agents & automations", target: "systems" },
  { id: "build", label: "I need a website or software", service: "Website", target: "websites" },
  { id: "personal", label: "Grow my personal brand", service: "Personal brand management", target: "personal-brand" },
] as const;
export type IntentId = (typeof INTENTS)[number]["id"];

export const MANIFESTO =
  "Most businesses have a great story and broken systems. Leads sit in inboxes, content goes out when someone has time, and the website hasn't changed in years. We fix both sides at once: narrative that earns attention, and technology that turns it into revenue.";

/** "What we do", told as the stages of a brand's digital transformation. */
export const SPECIALTIES = [
  {
    id: "personal",
    stage: "Narrate",
    title: "Personal brands",
    line: "Founders and experts people recognise, trust and call.",
    points: ["Positioning and scripting", "Monthly shoot days and editing", "Channel and DM management"],
    service: "Personal brand management",
  },
  {
    id: "corporate",
    stage: "Broadcast",
    title: "Corporate content",
    line: "Films, shoots and campaigns that make a company feel bigger.",
    points: ["Launch and corporate films", "Product and e-commerce shoots", "Social content every week"],
    service: "Commercial content & shoots",
  },
  {
    id: "software",
    stage: "Build",
    title: "Websites & custom software",
    line: "Fast sites and tools your team can actually run.",
    points: ["Marketing sites and e-commerce", "CMS your team edits", "Portals, dashboards and internal tools"],
    service: "Website",
  },
  {
    id: "ai",
    stage: "Automate",
    title: "AI automations",
    line: "Agents that answer, qualify and book while you sleep.",
    points: ["AI agents for WhatsApp, web and Instagram", "CRM pipelines and follow-ups", "Reporting that writes itself"],
    service: "AI agents & automations",
  },
] as const;

/** Long-form YouTube work. Paste a video id (the part after v=) to fill a slot. */
export const YOUTUBE: { title: string; person: string; id: string }[] = [
  { title: "A real day as a UAE property advisor", person: "Morgan Kaiser", id: "8hp4MgKQDl0" },
  { title: "How one studio returned 633% cash-on-cash", person: "Morgan Kaiser", id: "teXzvVeSGEA" },
  { title: "How I turn rental yield into infinite returns", person: "Morgan Kaiser", id: "5TSIFYPkpFE" },
  { title: "Money back in about a year on a UAE beachfront apartment", person: "Morgan Kaiser", id: "5r-mPlnSMWk" },
  { title: "Why serious money is moving to Abu Dhabi", person: "Morgan Kaiser", id: "Dq2fUmDyO3s" },
];

/** Latest Google reviews of Seedrix, quoted as written. */
export const GOOGLE_PROFILE = "https://maps.google.com/?cid=5681589467749270964";
export const REVIEWS = [
  { name: "mhmd naser", text: "Thank you so much... Excellent quality and high professionalism, I recommend it to everyone" },
  { name: "Doris Bebek", text: "Team is just great! They did my videos, posts, images and did my page, cannot be happier with the service 👌🏼" },
  { name: "Paloma Beauty Salon", text: "Very professional and helpful staff. I highly recommend and thank you so much for your support, understanding and help specially Sanji big he is really the best to work with" },
  { name: "Ishak Ahmed", text: "An excellent team to work with. They consistently delivered creative, high quality videos that aligned with our brand and marketing goals. Their responsiveness, professionalism, and ability to turn ideas into compelling content exceeded our expectations. We look forward to working with them again." },
];

/** Brand guideline generator: free preview, full kit after payment. */
export const KIT = {
  /** Shown on the unlock button. Change to your real price. */
  priceLabel: "AED 99",
  /**
   * Optional hosted checkout (Stripe Payment Link, Ziina, Telr…). When empty,
   * the visitor requests a payment link and we email it from info@seedrix.co.
   */
  paymentUrl: "",
};

/* ───────────── Personal brand (primary) ───────────── */

export type Reel = {
  /** Who the reel is for */
  person: string;
  /** What the reel is about */
  topic: string;
  /** Public path under /public. Empty = slot waiting for footage. */
  src: string;
  poster?: string;
  /** Instagram post, used as the link while there's no local file */
  url?: string;
};

const v = (folder: string, file: string) =>
  `/videos/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`;

/**
 * The only personal-brand reels shown on the site (chosen by Sanji, 2026-11-30).
 * Files live in public/videos/personal/ (720p); `url` is the live Instagram post.
 */
export const REELS: Reel[] = [
  { person: "Morgan Kaiser", topic: "UAE Golden Visa: 7 things it gets you", src: "/videos/personal/morgan-golden-visa.mp4", poster: "/videos/personal/morgan-golden-visa.jpg", url: "https://www.instagram.com/reel/DeD-sGyqS0E/" },
  { person: "Doris Bebek", topic: "Eight years in luxury real estate", src: "/videos/personal/doris-eight-years.mp4", poster: "/videos/personal/doris-eight-years.jpg", url: "https://www.instagram.com/reel/DZkMOpfMcEH/" },
  { person: "Morgan Kaiser", topic: "From unknown to known", src: "/videos/personal/morgan-unknown-to-known.mp4", poster: "/videos/personal/morgan-unknown-to-known.jpg", url: "https://www.instagram.com/reel/DeBoEYEsJ95/" },
  { person: "Doris Bebek", topic: "Dubai isn't the only option", src: "/videos/personal/doris-not-only-dubai.mp4", poster: "/videos/personal/doris-not-only-dubai.jpg", url: "https://www.instagram.com/reel/DZzWGBssmr6/" },
  { person: "Morgan Kaiser", topic: "Rental yield has levels", src: "/videos/personal/morgan-rental-yield.mp4", poster: "/videos/personal/morgan-rental-yield.jpg", url: "https://www.instagram.com/reel/DeyS7zFCpwI/" },
];

export const PERSONAL_BRAND_SERVICES = [
  { title: "Positioning", body: "We find the one idea you should be known for and write the narrative around it." },
  { title: "Shoot days", body: "One half-day on camera gives us a month of reels, carousels and long-form." },
  { title: "Editing pipeline", body: "Every cut goes through the Seedrix editor, so output stays fast and on-brand." },
  { title: "Channel management", body: "Scripting, posting, comments and DMs on Instagram, LinkedIn and YouTube." },
  { title: "Lead capture", body: "Your audience lands in a CRM with follow-ups, not just in your notifications." },
];

/* ───────────── Commercial brand ───────────── */

export type Film = {
  client: string;
  title: string;
  src: string;
  body: string;
};

const cs = (file: string) => v("Content and Social", file);

export const FILMS: Film[] = [
  {
    client: "Volkswagen at Automechanika Dubai",
    title: "Amarok × Iron Man",
    src: cs("Automachanic 2025.webm"),
    body: "A live exhibition piece that pairs the Amarok's raw strength with an icon people stop for. Shot on the show floor and cut for social the same week.",
  },
  {
    client: "Wish Group",
    title: "UAE National Day",
    src: cs("National Day.webm"),
    body: "National pride told with restraint, scored with custom music inspired by Emirati tones.",
  },
  {
    client: "Wish Waves Club",
    title: "Membership launch",
    src: cs("wwc intro.webm"),
    body: "The reveal of an NFC-powered membership ecosystem: the card, the tech and the experience, built to create anticipation.",
  },
  {
    client: "World Capital Center",
    title: "Vision film",
    src: cs("WCC.webm"),
    body: "Positions the development as a hub for global trade, written for investors and partners.",
  },
  {
    client: "The One Apparel",
    title: "AI visual transformation",
    src: cs("One Apperal.webm"),
    body: "The factory wasn't built yet, so we used AI to turn a handful of photos into the brand's future, with a refined logo and animation.",
  },
  {
    client: "Vacation Vibez",
    title: "From agency to travel tech",
    src: cs("Launching Video.webm"),
    body: "Introduces the AI Build Your Trip assistant and the company's move into technology-led travel.",
  },
  {
    client: "Beverly Air",
    title: "The future of industries",
    src: cs("sidequity.webm"),
    body: "Energy, technology, education, healthcare and investment told as one flowing story.",
  },
  {
    client: "Wish Group",
    title: "Corporate film",
    src: cs("wish group coporate.webm"),
    body: "Several years of partnership condensed into one clear story of growth and structure.",
  },
  {
    client: "Wish Group",
    title: "Christmas greetings",
    src: cs("Wish Christmas.webm"),
    body: "The group's dandelion symbol brought to life as a quiet festive story.",
  },
];

/** Bedding brand shoot & e-commerce. Add files to public/shoots/bedding/ and set src. */
/** Shoots & e-commerce carousel. Add `src` (video/image) or `href` (link) per item. */
export const SHOOTS: { client: string; title: string; src: string; href?: string }[] = [
  { client: "Dwell", title: "Bedding hero film", src: "" },
  { client: "Dwell", title: "Product stills", src: "" },
  { client: "Dwell", title: "Lifestyle set", src: "" },
  { client: "Dwell", title: "E-commerce listing assets", src: "" },
];

/* ───────────── AI systems ───────────── */

export type SystemBuild = {
  client: string;
  url?: string;
  sector: string;
  built: string;
  stack: ("AI agent" | "CMS" | "CRM" | "Automation" | "E-commerce" | "Website" | "Booking")[];
  image?: string;
};

export const SYSTEMS: SystemBuild[] = [
  {
    client: "Vacation Vibez",
    url: "https://vacationvibez.com",
    sector: "Travel",
    built: "An AI trip-planning assistant that builds itineraries with the customer, connected to a CMS the team updates themselves and a CRM that routes every enquiry.",
    stack: ["AI agent", "CMS", "CRM", "Website"],
    image: "/portfolio/vv/vv1.jpg",
  },
  {
    client: "Crescite Beauty Wholesale",
    url: "https://www.crescitebeautywholesale.com",
    sector: "Beauty B2B",
    built: "A trade-only ordering portal with account approval, tiered pricing and automated order notifications to the warehouse.",
    stack: ["E-commerce", "Automation", "CRM"],
  },
  {
    client: "Crescite Beauty",
    url: "https://crescitebeauty.com",
    sector: "Beauty retail",
    built: "The consumer storefront: product catalogue, checkout and the content system behind launches and campaigns.",
    stack: ["E-commerce", "CMS", "Website"],
  },
  {
    client: "Morgan Kaiser Investor Centre",
    url: "https://client.morgankaiser.com",
    sector: "Real estate, UAE",
    built: "A private client portal where Morgan's investors sign in to see their portfolio, connected to the CRM behind his advisory business.",
    stack: ["CRM", "Website", "Automation"],
    image: "/portfolio/live/mk-investor-centre.jpg",
  },
  {
    client: "MK Desk",
    sector: "Real estate, UAE",
    built: "Morgan Kaiser's internal desk: CRM and AI agents that handle enquiries, follow-ups and client admin for his team.",
    stack: ["CRM", "AI agent", "Automation"],
  },
  {
    client: "Seedrix Learning",
    sector: "In-house",
    built: "Our own learning system, with AI agents that guide and track training for the Seedrix team.",
    stack: ["AI agent", "CMS", "Automation"],
  },
];

export const CAPABILITIES = [
  { title: "AI agents", body: "Assistants that answer customers, qualify leads and book calls in your brand's voice." },
  { title: "CMS", body: "Your team edits pages, products and posts without waiting on a developer." },
  { title: "CRM", body: "Every lead from every channel in one pipeline, with owners and next steps." },
  { title: "Automations", body: "Reminders, follow-ups, reporting and hand-offs that run without anyone pressing send." },
];

/* ───────────── Websites ───────────── */

export const WEBSITES = [
  { client: "Vacation Vibez", note: "Tour operator with trip builder", url: "https://vacationvibez.com", img: "/portfolio/live/vacationvibez.jpg" },
  { client: "Morgan Kaiser", note: "Property strategist personal brand", url: "https://www.morgankaiser.com", img: "/portfolio/live/morgankaiser.jpg" },
  { client: "Crescite Beauty", note: "K-beauty and J-beauty e-commerce", url: "https://crescitebeauty.com", img: "/portfolio/live/crescite.jpg" },
  { client: "Crescite Beauty Wholesale", note: "Trade-only B2B ordering", url: "https://www.crescitebeautywholesale.com", img: "/portfolio/live/crescite-wholesale.jpg" },
  { client: "Capital Cleaners", note: "London cleaning, quotes and bookings", url: "https://capitalcleanerslondon.co.uk", img: "/portfolio/live/capital-cleaners.jpg" },
];

export const LOGOS = [
  { name: "Wish Holdings", src: "/portfolio/logos/wishholdings.png" },
  { name: "Wish Group", src: "/portfolio/logos/wishgroup.png" },
  { name: "Wish Waves Club", src: "/portfolio/logos/wwc.png" },
  { name: "Vacation Vibez", src: "/portfolio/logos/vvlogo.png" },
  { name: "UAE Mart", src: "/portfolio/logos/uaemart.png" },
  { name: "TrackJunction", src: "/portfolio/logos/Trackjunction.png" },
  { name: "Curve Clear", src: "/portfolio/logos/curveclear.png" },
  { name: "Excellent Shine", src: "/portfolio/logos/excellentshine.png" },
];

export const PROCESS = [
  { title: "Diagnose", body: "A 45-minute call and an audit of your brand, channels and systems. You leave with a written plan whether you hire us or not." },
  { title: "Narrate", body: "Positioning, messaging and the content calendar, approved before anything is filmed or built." },
  { title: "Build", body: "Shoots, edits, websites and systems delivered in two-week sprints you can see." },
  { title: "Run", body: "We operate it monthly and report on leads, reach and revenue, not vanity numbers." },
];

export const SERVICES_OPTIONS = [
  "Personal brand management",
  "Commercial content & shoots",
  "AI agents & automations",
  "CRM or CMS setup",
  "Website",
  "Not sure yet",
];

export const BUDGET_OPTIONS = ["Under AED 10k", "AED 10k – 25k", "AED 25k – 75k", "AED 75k+", "Monthly retainer"];
