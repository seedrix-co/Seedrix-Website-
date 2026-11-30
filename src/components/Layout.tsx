import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { gsap, scrollToId, useSmoothScroll, ScrollTrigger } from "@/lib/motion";
import { Star } from "@/components/brand";
import { CONTACT, TAGLINE } from "@/data/site";
import { SITE_URL, metaFor } from "@/data/seo";

const LINKS = [
  { id: "what-we-do", label: "What we do" },
  { id: "personal-brand", label: "Personal brands" },
  { id: "commercial", label: "Corporate" },
  { id: "systems", label: "AI systems" },
  { id: "websites", label: "Websites" },
];

export default function Layout() {
  useSmoothScroll();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const bar = useRef<HTMLDivElement>(null);
  const home = pathname === "/";

  useEffect(() => {
    const m = metaFor(pathname);
    document.title = m.title;
    const set = (sel: string, attr: string, val: string) => document.querySelector(sel)?.setAttribute(attr, val);
    set('meta[name="description"]', "content", m.description);
    set('link[rel="canonical"]', "href", SITE_URL + m.canonical);
    set('meta[property="og:title"]', "content", m.title);
    set('meta[property="og:description"]', "content", m.description);
    set('meta[property="og:url"]', "content", SITE_URL + m.canonical);
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
    if (!window.location.hash) window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) gsap.set(bar.current, { scaleX: max > 0 ? window.scrollY / max : 0 });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    if (home) scrollToId(id);
    else navigate(`/#${id}`);
  };

  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <header className={`nav ${scrolled ? "scrolled" : ""} ${open ? "open" : ""}`}>
        <div className="nav-progress" ref={bar} aria-hidden="true" />
        <div className="wrap nav-inner">
          <Link to="/" className="brand" aria-label="Seedrix home">
            <img src="/Logo.png" alt="" />
            <span>SEEDRIX</span>
          </Link>
          <nav aria-label="Main">
            <ul className="nav-links" id="nav-links">
              {LINKS.map((l) => (
                <li key={l.id}><button type="button" onClick={() => go(l.id)}>{l.label}</button></li>
              ))}
              <li className="nav-mobile-only"><Link to="/brand-kit">Free brand kit</Link></li>
              <li className="nav-mobile-only"><Link to="/editor">Seedrix editor</Link></li>
            </ul>
          </nav>
          <Link to="/brand-kit" className="nav-kit">Free brand kit</Link>
          <button type="button" className="btn btn-white nav-cta" onClick={() => go("contact")}>Start a project</button>
          <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen((o) => !o)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <main id="main"><Outlet /></main>

      <div className="float-dock">
        {home && (
          <button type="button" className={`float-cta ${scrolled ? "show" : ""}`} onClick={() => go("contact")}>
            Start a project
          </button>
        )}
        <a className="float-wa" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Chat with Seedrix on WhatsApp, ${CONTACT.phone}`}>
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.3.6 4.54 1.75 6.52L3 29l6.65-1.74A12.94 12.94 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3zm0 23.62c-2 0-3.95-.54-5.65-1.56l-.4-.24-3.95 1.03 1.06-3.85-.26-.4A10.6 10.6 0 0 1 5.4 16c0-5.86 4.77-10.63 10.64-10.63 5.86 0 10.6 4.77 10.6 10.63 0 5.87-4.75 10.62-10.6 10.62zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.3-.1-.5-.16-.72.16-.21.32-.82 1.04-1 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.15-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.77.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37z" /></svg>
        </a>
      </div>

      <footer className="footer">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <p className="footer-tag">{TAGLINE}</p>
              <p className="muted">A digital transformation agency in Dubai: AI automations, websites and custom software, and content for corporate and personal brands.</p>
            </div>
            <div>
              <h2 className="footer-h">Work</h2>
              <ul>{LINKS.map((l) => <li key={l.id}><button type="button" onClick={() => go(l.id)}>{l.label}</button></li>)}</ul>
            </div>
            <div>
              <h2 className="footer-h">Tools</h2>
              <ul>
                <li><Link to="/brand-kit">Brand guideline generator</Link></li>
                <li><Link to="/editor">Seedrix editor</Link></li>
                <li><button type="button" onClick={() => go("contact")}>Start a project</button></li>
              </ul>
            </div>
            <div>
              <h2 className="footer-h">Contact</h2>
              <ul>
                <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
                <li><a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp {CONTACT.phone}</a></li>
                {CONTACT.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}
              </ul>
            </div>
          </div>
          <div className="footer-word" aria-hidden="true">seed<span>rix</span><Star size={64} className="footer-star" /></div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Seedrix. Dubai, United Arab Emirates.</span>
            <span>Creative narration, technological efficiency.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
