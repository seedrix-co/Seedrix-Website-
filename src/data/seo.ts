/** Search and sharing metadata. Used by the pre-renderer (static HTML) and the client (on navigation). */

export const SITE_URL = "https://seedrix.co";

export const DEFAULT_TITLE = "Seedrix: Digital Transformation Agency in Dubai, UAE";
export const DEFAULT_DESCRIPTION =
  "Seedrix is a Dubai digital transformation agency: AI agents and automations, websites and custom software, and content for corporate and personal brands.";

export type RouteMeta = {
  title: string;
  description: string;
  /** Canonical path; duplicates point at the page they repeat. */
  canonical: string;
  /** Keep out of search results (still crawlable). */
  noindex?: boolean;
};

export const ROUTE_META: Record<string, RouteMeta> = {
  "/": { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, canonical: "/" },
  "/brand-kit": {
    title: "Free Brand Guidelines Generator | Seedrix",
    description: "Generate brand guidelines for your company or personal brand in minutes: colour palette, typography and voice. Free preview, full kit on request.",
    canonical: "/brand-kit",
  },
  "/editor": {
    title: "Seedrix Editor: Request Access | Seedrix",
    description: "The Seedrix editor is the video editing workflow our team uses for brands and creators. Request access and we'll send your login details.",
    canonical: "/editor",
  },
  "/contact": {
    title: "Contact Seedrix | Start a Project in Dubai",
    description: "Tell us about your brand or business. Seedrix replies within one working day from info@seedrix.co or WhatsApp +971 54 414 1077.",
    canonical: "/contact",
  },
  "/sanji": {
    title: "Sanji Poobalakumar, Founder & Director | Seedrix",
    description: "Contact card for Sanji Poobalakumar, Founder and Director of Seedrix, a digital transformation agency in Dubai.",
    canonical: "/sanji",
  },
  "/asan": {
    title: "Asan Egodagamage, Co-Founder | Seedrix",
    description: "Contact card for Asan Egodagamage, Co-Founder of Seedrix, a digital transformation agency in Dubai.",
    canonical: "/asan",
  },
  "/works": { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, canonical: "/", noindex: true },
  "/about": { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, canonical: "/", noindex: true },
  "/waitlist": { title: "Seedrix Editor: Request Access | Seedrix", description: "Request access to the Seedrix editor.", canonical: "/editor", noindex: true },
};

export const NOT_FOUND_META: RouteMeta = {
  title: "Page not found | Seedrix",
  description: DEFAULT_DESCRIPTION,
  canonical: "/",
  noindex: true,
};

export const metaFor = (path: string): RouteMeta => ROUTE_META[path.replace(/\/+$/, "") || "/"] ?? NOT_FOUND_META;
