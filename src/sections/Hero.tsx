import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap, prefersReducedMotion, scrollToId, useGsap } from "@/lib/motion";
import { setIntent } from "@/lib/intent";
import { GridFloor, Sparkles, Star } from "@/components/brand";
import { INTENTS, LOGOS, POSITIONING, TAGLINE } from "@/data/site";

const SHOWREEL = "/videos/showreel-720.mp4";

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);

  // Entrance, once the intro has finished
  useEffect(() => {
    if (!ready || !ref.current || prefersReducedMotion()) return;
    const q = gsap.utils.selector(ref.current);
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.fromTo(q(".hero-line > span"), { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.1 })
      .fromTo(q(".hero-star"), { scale: 0.2, opacity: 0, rotate: -120 }, { scale: 1, opacity: 1, rotate: 0, duration: 1.6 }, 0.1)
      .fromTo(q(".hero-sub, .hero-ctas, .hero-h1-kicker"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.5)
      .fromTo(q(".chip"), { y: 40, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 1, stagger: 0.08 }, 0.7)
      .fromTo(q(".grid-floor"), { opacity: 0 }, { opacity: 1, duration: 2 }, 0);
    return () => { tl.kill(); };
  }, [ready]);

  // Scroll: the stage recedes as the story begins
  useGsap(ref, () => {
    gsap.to(".hero-content", {
      yPercent: -18, opacity: 0, scale: 0.94, ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero-star", {
      yPercent: 60, scale: 0.4, rotate: 180, ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero-video", {
      opacity: 0, ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: "60% top", scrub: true },
    });
    gsap.utils.toArray<HTMLElement>(".chip").forEach((c, i) => {
      gsap.to(c, { y: i % 2 ? -10 : 10, duration: 2.4 + i * 0.3, repeat: -1, yoyo: true, ease: "sine.inOut" });
    });
  });

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <video className="hero-video" src={SHOWREEL} autoPlay muted loop playsInline preload="metadata" poster="/videos/showreel-720.jpg" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />
      <Sparkles density={90} />
      <GridFloor />
      <Star size={220} className="hero-star" />

      <div className="hero-content wrap">
        <p className="hero-eyebrow">{TAGLINE}</p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-h1-kicker">Seedrix, digital transformation agency in Dubai</span>
          <span className="hero-line"><span className="thin">Grow</span></span>
          <span className="hero-line"><span>beyond you.</span></span>
        </h1>
        <p className="hero-sub">{POSITIONING}</p>

        <div className="chips" role="group" aria-label="What do you need?">
          {INTENTS.map((it) => (
            <button
              key={it.id}
              type="button"
              className="chip"
              onClick={() => { setIntent(it.id); scrollToId(it.target); }}
            >
              <span>{it.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 21 3l-8.5 18-2-7.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            </button>
          ))}
        </div>

        <div className="hero-ctas">
          <button type="button" className="btn btn-mint" onClick={() => scrollToId("contact")}>Start a project</button>
          <Link to="/brand-kit" className="btn btn-ghost">Free brand guidelines</Link>
        </div>
      </div>

      <div className="hero-scroll" aria-hidden="true"><span /></div>
    </section>
  );
}

export function LogoMarquee() {
  const row = [...LOGOS, ...LOGOS];
  return (
    <div className="marquee" aria-label="Brands we've worked with">
      <div className="marquee-track">
        {row.map((l, i) => <img key={i} src={l.src} alt={i < LOGOS.length ? l.name : ""} aria-hidden={i >= LOGOS.length} loading="lazy" />)}
      </div>
    </div>
  );
}
