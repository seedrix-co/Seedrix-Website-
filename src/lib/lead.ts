/** Lead capture: every form on the site posts here. Server: server/index.js → POST /lead */

export type LeadSource = "personal-brand-audit" | "project-enquiry" | "brand-kit" | "brand-kit-purchase" | "editor-access";

export type Lead = {
  source: LeadSource;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service?: string;
  budget?: string;
  message?: string;
  /** Any structured extras, e.g. the brand-kit answers */
  meta?: Record<string, unknown>;
  /** Honeypot: must stay empty */
  website?: string;
};

export async function submitLead(lead: Lead): Promise<void> {
  const page = typeof window !== "undefined" ? window.location.pathname : "";
  const utm =
    typeof window !== "undefined"
      ? Object.fromEntries(
          [...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith("utm_"))
        )
      : {};

  const res = await fetch("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...lead, page, utm }),
  });
  if (!res.ok) {
    let msg = "We couldn't send that. Check your connection and try again, or email info@seedrix.co.";
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch {
      /* keep default */
    }
    throw new Error(msg);
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
