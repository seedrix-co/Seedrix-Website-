import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, scrollToId, useGsap } from "@/lib/motion";
import { setService } from "@/lib/intent";
import { ReelCard } from "@/components/Reel";
import Lightbox from "@/components/Lightbox";
import { GOOGLE_PROFILE, REELS, REVIEWS, YOUTUBE, type Reel } from "@/data/site";

/** Phone-framed reel that only plays while it faces the viewer. */
function RingReel({ reel, active, onOpen }: { reel: Reel; active: boolean; onOpen: (r: Reel) => void }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (active && !prefersReducedMotion()) el.play().catch(() => {});
    else el.pause();
  }, [active]);

  if (!reel.src) {
    return reel.url ? (
      <a className={`ring-phone slot link ${active ? "active" : ""}`} href={reel.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${reel.person}: ${reel.topic} on Instagram`}>
        <div><b>{reel.person}</b><span>{reel.topic}</span><em>Watch on Instagram</em></div>
      </a>
    ) : (
      <div className="ring-phone slot">
        <div><b>{reel.person}</b><span>{reel.topic}</span><em>Footage coming soon</em></div>
      </div>
    );
  }
  return (
    <button type="button" className={`ring-phone ${active ? "active" : ""}`} onClick={() => onOpen(reel)} aria-label={`Play ${reel.person}: ${reel.topic} with sound`}>
      <video ref={v} src={reel.poster ? reel.src : `${reel.src}#t=0.5`} poster={reel.poster} muted loop playsInline preload="metadata" />
      <span className="ring-meta"><b>{reel.person}</b>{reel.topic}</span>
    </button>
  );
}

export default function PersonalProof() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Reel | null>(null);
  const [front, setFront] = useState(0);
  const reduced = prefersReducedMotion();
  const n = REELS.length;
  const step = 360 / n;

  useGsap(ref, ({ mobile }) => {
    const ring = ref.current!.querySelector<HTMLElement>(".ring")!;
    const state = { rot: 0 };
    let last = -1;
    gsap.to(state, {
      rot: -360 + step,
      ease: "none",
      scrollTrigger: { trigger: ".ring-stage", start: "top top", end: mobile ? "+=220%" : "+=320%", scrub: 0.8, pin: true },
      onUpdate: () => {
        ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${state.rot}deg)`;
        const idx = ((Math.round(-state.rot / step) % n) + n) % n;
        if (idx !== last) { last = idx; setFront(idx); }
      },
    });
    gsap.fromTo(".pb-head > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".pb-head", start: "top 80%" } });
    gsap.utils.toArray<HTMLElement>(".rv-card").forEach((c, i) =>
      gsap.fromTo(c, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: i * 0.08, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 88%" } })
    );
    if (ref.current!.querySelector(".yt")) gsap.fromTo(".yt-screen", { clipPath: "inset(18% 12% 18% 12% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", ease: "none", scrollTrigger: { trigger: ".yt", start: "top 85%", end: "top 25%", scrub: true } });
  }, [n]);

  const isActive = (i: number) => {
    const d = Math.min(Math.abs(i - front), n - Math.abs(i - front));
    return d <= 1;
  };

  return (
    <section ref={ref} id="personal-brand" className="chapter pb" aria-labelledby="pb-title">
      <div className="wrap pb-head">
        <p className="kicker">Personal brands</p>
        <h2 id="pb-title" className="title"><span className="thin">People buy from people.</span><br />We make sure they know you.</h2>
        <p className="lede">We script, shoot, edit and publish for founders and experts, then route the attention into a pipeline you can sell from.</p>
      </div>

      {reduced ? (
        <div className="wrap reel-rail">{REELS.map((r, i) => <ReelCard key={i} reel={r} onOpen={setOpen} />)}</div>
      ) : (
        <div className="ring-stage">
          <div className="ring-glow" aria-hidden="true" />
          <div className="ring-viewport">
            <div className="ring" style={{ ["--n" as string]: n }}>
              {REELS.map((r, i) => (
                <div className="ring-item" key={i} style={{ transform: `rotateY(${i * step}deg) translateZ(var(--r))` }}>
                  <RingReel reel={r} active={isActive(i)} onOpen={setOpen} />
                </div>
              ))}
            </div>
          </div>
          <p className="ring-caption" aria-live="polite">
            <b>{REELS[front].person}</b> {REELS[front].topic}
          </p>
        </div>
      )}

      <div className="wrap reviews" aria-labelledby="rv-title">
        <div className="rv-head">
          <h3 id="rv-title" className="title-sm"><span className="thin">What clients say</span> on Google</h3>
          <a className="rv-score" href={GOOGLE_PROFILE} target="_blank" rel="noopener noreferrer">
            <b>5.0</b><span className="rv-stars" aria-hidden="true">★★★★★</span><span>Google reviews</span>
          </a>
        </div>
        <div className="rv-grid">
          {REVIEWS.map((r) => (
            <figure className="rv-card" key={r.name}>
              <span className="rv-stars" aria-label="5 out of 5 stars">★★★★★</span>
              <blockquote>{r.text}</blockquote>
              <figcaption><span className="rv-avatar" aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span><b>{r.name}</b><GoogleG /></figcaption>
            </figure>
          ))}
        </div>
      </div>

      {YOUTUBE.some((y) => y.id) && <div className="wrap yt">
        <div className="yt-head">
          <h3 className="title-sm"><span className="thin">Long-form</span> on YouTube</h3>
          <p className="muted">Morgan Kaiser's full episodes: we film and edit them, then cut each into a month of shorts.</p>
        </div>
        <div className="yt-grid">
          {YOUTUBE.filter((y) => y.id).map((y, i) => <YouTubeCard key={y.id} {...y} big={i === 0} />)}
        </div>
      </div>}

      <div className="wrap chapter-cta">
        <p>Want this for you?</p>
        <button type="button" className="btn btn-mint" onClick={() => { setService("Personal brand management"); scrollToId("contact"); }}>
          Build my personal brand
        </button>
      </div>

      {open && <Lightbox src={open.src} caption={`${open.person}: ${open.topic}`} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** Thumbnail first; the YouTube player only loads on click (fast + private). */
function YouTubeCard({ title, person, id, big }: { title: string; person: string; id: string; big?: boolean }) {
  const [play, setPlay] = useState(false);
  return (
    <div className={`yt-screen ${big ? "big" : ""}`}>
      {!id ? (
        <div className="yt-slot"><b>{person}</b><span>{title}</span><em>Video link coming soon</em></div>
      ) : play ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={`${person}: ${title}`}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" className="yt-thumb" onClick={() => setPlay(true)} aria-label={`Play ${person}: ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
          <span className="yt-play" aria-hidden="true">▶</span>
          <span className="yt-meta"><b>{person}</b>{title}</span>
        </button>
      )}
    </div>
  );
}

function GoogleG() {
  return (
    <svg className="rv-g" width="18" height="18" viewBox="0 0 48 48" aria-label="Google review">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
