import { useRef } from "react";
import { Link } from "react-router-dom";
import { gsap, useGsap } from "@/lib/motion";
import { Star, Words } from "@/components/brand";
import { CONTACT, FOUNDER, KIT, PROCESS } from "@/data/site";

/** How we work: a glowing line draws down through the four steps. */
export function Process() {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    gsap.fromTo(".proc-line i", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".proc-list", start: "top 70%", end: "bottom 60%", scrub: true } });
    gsap.utils.toArray<HTMLElement>(".proc-step").forEach((s) =>
      gsap.fromTo(s, { opacity: 0.15, x: 30 }, { opacity: 1, x: 0, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 70%", toggleActions: "play none none reverse" } })
    );
  });
  return (
    <section ref={ref} className="chapter proc" aria-labelledby="proc-title">
      <div className="wrap proc-grid">
        <div className="proc-intro">
          <p className="kicker">How we work</p>
          <h2 id="proc-title" className="title"><span className="thin">From first call</span><br />to monthly results.</h2>
        </div>
        <ol className="proc-list">
          <span className="proc-line" aria-hidden="true"><i /></span>
          {PROCESS.map((p, i) => (
            <li className="proc-step" key={p.title}>
              <span className="proc-n">{i + 1}</span>
              <div><h3>{p.title}</h3><p>{p.body}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Founder() {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    gsap.fromTo(".fd-photo", { clipPath: "inset(100% 0 0 0)", scale: 1.12 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 70%" } });
    gsap.fromTo(".fd-quote .w", { opacity: 0.12 }, { opacity: 1, stagger: 0.04, ease: "none", scrollTrigger: { trigger: ".fd-quote", start: "top 80%", end: "bottom 50%", scrub: true } });
  });
  return (
    <section ref={ref} className="chapter fd" aria-labelledby="fd-title">
      <div className="wrap fd-grid">
        <div className="fd-mark">
          <img className="fd-photo" src="/Team/sanji.jpg" alt={`${FOUNDER.name}, ${FOUNDER.role} of Seedrix`} width={792} height={1740} loading="lazy" />
          <Star size={48} className="fd-star" />
        </div>
        <div>
          <p className="kicker">Founder</p>
          <blockquote className="fd-quote"><Words text="Great stories get attention. Good systems keep it. Seedrix exists to do both for the same client, under one roof." /></blockquote>
          <h2 id="fd-title" className="fd-name">{FOUNDER.name}</h2>
          <dl className="fd-facts">
            <div><dt>Role</dt><dd>{FOUNDER.role}, Seedrix</dd></div>
            <div><dt>Study</dt><dd>{FOUNDER.study}</dd></div>
            <div><dt>Focus</dt><dd>AI agents, data-driven growth and personal brand strategy</dd></div>
          </dl>
          <div className="row-btns">
            <Link to="/sanji" className="btn btn-ghost">Contact card</Link>
            <a href={`mailto:${CONTACT.email}`} className="btn btn-ghost">Email us</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Lead magnets: secondary to the main enquiry, but always there. */
export function Tools() {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    gsap.fromTo(".tool", { y: 80, opacity: 0, rotateX: 12 }, { y: 0, opacity: 1, rotateX: 0, stagger: 0.12, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".tools", start: "top 80%" } });
  });
  return (
    <section ref={ref} className="chapter tools-ch" aria-labelledby="tools-title">
      <div className="wrap">
        <p className="kicker">Free tools</p>
        <h2 id="tools-title" className="title"><span className="thin">Start on your own,</span><br />grow with us.</h2>
        <div className="tools">
          <Link to="/brand-kit" className="tool">
            <div className="tool-art kit-art" aria-hidden="true">
              {["#45d9a3", "#0d3b2e", "#e9ecea", "#1c1c1c", "#f2c14e"].map((c) => <i key={c} style={{ background: c }} />)}
              <b>Aa</b>
            </div>
            <h3>Brand guideline generator</h3>
            <p>For a company or a person. Get your palette, type, voice and taglines in three minutes. The preview is free; the full kit is {KIT.priceLabel}.</p>
            <span className="tool-go">Generate my guidelines</span>
          </Link>
          <Link to="/editor" className="tool">
            <div className="tool-art editor-art" aria-hidden="true">
              <span className="clip a" /><span className="clip b" /><span className="clip c" /><span className="playhead" />
            </div>
            <h3>The Seedrix editor</h3>
            <p>The in-house tool we use to turn raw footage into on-brand reels in hours. Register and we'll send your login.</p>
            <span className="tool-go">Request access</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
