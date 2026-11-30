import { useEffect, useRef, useState } from "react";
import { gsap, scrollToId, useGsap } from "@/lib/motion";
import { setService } from "@/lib/intent";
import { InViewVideo } from "@/components/Reel";
import { REELS, SPECIALTIES } from "@/data/site";

const cs = (f: string) => `/videos/${encodeURIComponent("Content and Social")}/${encodeURIComponent(f)}`;

/**
 * "What we do", told as a digital transformation: a pinned track that scrolls sideways
 * through the four stages, with a rail showing how far along the transformation is.
 */
export default function Specialties() {
  const ref = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(-1);

  useGsap(ref, ({ mobile }) => {
    const track = ref.current!.querySelector<HTMLElement>(".spec-track")!;
    const distance = () => track.scrollWidth - window.innerWidth;
    const length = () => `+=${distance() * (mobile ? 1.1 : 1)}`;
    let last = -2;
    gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: ref.current, start: "top top", end: length,
        scrub: 0.8, pin: true, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (st) => {
          // intro, 4 stages, outcome: the stage follows the panel in view
          const idx = Math.round(st.progress * (SPECIALTIES.length + 1)) - 1;
          if (idx !== last) { last = idx; setStage(Math.min(idx, SPECIALTIES.length)); }
        },
      },
    });
    gsap.to(".spec-rail-fill", {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: length, scrub: true },
    });
  });

  return (
    <section ref={ref} className="specs" id="what-we-do" aria-labelledby="spec-title">
      <div className="spec-rail" aria-hidden="true">
        <span className="spec-rail-end">Where you are</span>
        <div className="spec-rail-line">
          <div className="spec-rail-fill" />
          {SPECIALTIES.map((s, i) => (
            <span key={s.id} className={`spec-rail-stop ${stage >= i ? "on" : ""}`} style={{ left: `${((i + 1) / (SPECIALTIES.length + 1)) * 100}%` }}>
              <i />{s.stage}
            </span>
          ))}
        </div>
        <span className={`spec-rail-end ${stage >= SPECIALTIES.length ? "on" : ""}`}>Digital-first</span>
      </div>

      <div className="spec-track">
        <div className="spec spec-intro">
          <p className="kicker">What we do</p>
          <h2 id="spec-title" className="title"><span className="thin">Digital transformation</span><br />for brands and businesses.</h2>
          <p className="lede">We take you from where you are today to a digital-first brand: the story people follow, the content that shows it, the platform that sells it and the AI that runs it.</p>
          <p className="spec-hint" aria-hidden="true">Keep scrolling <span>→</span></p>
        </div>
        {SPECIALTIES.map((s, i) => (
          <article className={`spec ${stage === i ? "is-active" : ""}`} key={s.id} aria-labelledby={`spec-${s.id}`}>
            <div className="spec-demo">{s.id === "ai" ? <ChatDemo /> : s.id === "software" ? <BuildDemo /> : s.id === "corporate" ? <FilmDemo /> : <PhoneDemo />}</div>
            <div className="spec-copy">
              <p className="spec-stage"><span>Stage {i + 1} of {SPECIALTIES.length}</span>{s.stage}</p>
              <h3 id={`spec-${s.id}`}>{s.title}</h3>
              <p className="spec-line">{s.line}</p>
              <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
              <button type="button" className="link-btn" onClick={() => { setService(s.service); scrollToId("contact"); }}>
                Talk to us about {s.title.toLowerCase()}
              </button>
            </div>
          </article>
        ))}
        <div className="spec spec-outro">
          <p className="kicker">The result</p>
          <h3 className="title-sm"><span className="thin">One brand, fully digital.</span><br />Known, sold and run with less effort.</h3>
          <p className="lede">Most clients start with one stage. The ones who grow fastest let us connect all four.</p>
          <button type="button" className="btn btn-mint" onClick={() => scrollToId("contact")}>Start my transformation</button>
        </div>
      </div>
    </section>
  );
}

/* ── Mini demos ── */

const CHAT = [
  { me: false, t: "Hi! Do you have a 2-bed in Dubai Marina under 2M?" },
  { me: true, t: "Yes, three match. Want me to book a viewing for Thursday?" },
  { me: false, t: "Thursday 5pm works." },
  { me: true, t: "Booked ✓ Added to CRM and sent to Morgan's calendar." },
];

function ChatDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) {
        setN(0);
        timer = window.setInterval(() => setN((x) => (x >= CHAT.length + 2 ? 0 : x + 1)), 1100);
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, []);
  return (
    <div ref={ref} className="demo-chat" aria-hidden="true">
      <div className="demo-bar"><i /><b>Seedrix agent</b><span>online</span></div>
      <div className="demo-msgs">
        {CHAT.slice(0, Math.min(n, CHAT.length)).map((m, i) => <p key={i} className={m.me ? "me" : ""}>{m.t}</p>)}
        {n < CHAT.length && n % 2 === 1 && <p className="me typing"><i /><i /><i /></p>}
      </div>
      <div className="demo-pipeline">
        {["New lead", "Qualified", "Booked"].map((s, i) => <span key={s} className={n >= (i + 1) * 2 ? "on" : ""}>{s}</span>)}
      </div>
    </div>
  );
}

function BuildDemo() {
  return (
    <div className="demo-browser" aria-hidden="true">
      <div className="demo-bar"><i /><i /><i /><span>vacationvibez.com</span></div>
      <div className="demo-site">
        <img src="/portfolio/vv/vv2.jpg" alt="" loading="lazy" />
        <div className="demo-wire"><b /><b /><b /><b /></div>
      </div>
    </div>
  );
}

function FilmDemo() {
  return (
    <div className="demo-film" aria-hidden="true">
      <InViewVideo src={cs("National Day.webm")} />
      <span className="rec">● REC</span>
    </div>
  );
}

function PhoneDemo() {
  const reel = REELS.find((r) => r.src);
  return (
    <div className="demo-phone" aria-hidden="true">
      {reel ? <InViewVideo src={reel.src} poster={reel.poster} /> : <div className="demo-phone-empty"><b>{REELS[0].person}</b><span>{REELS[0].topic}</span></div>}
    </div>
  );
}
