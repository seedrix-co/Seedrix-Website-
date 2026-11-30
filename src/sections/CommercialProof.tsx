import { useRef, useState } from "react";
import { gsap, scrollToId, useGsap } from "@/lib/motion";
import { setService } from "@/lib/intent";
import { InViewVideo } from "@/components/Reel";
import Carousel from "@/components/Carousel";
import { FILMS, SHOOTS } from "@/data/site";

/** Commercial & corporate: a cinema screen that opens on scroll, a film index, then the shoots carousel. */
export default function CommercialProof() {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const film = FILMS[i];

  useGsap(ref, () => {
    gsap.fromTo(".cm-head > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".cm-head", start: "top 80%" } });
    gsap.fromTo(".cm-screen", { clipPath: "inset(22% 18% 22% 18% round 40px)", scale: 1.08 }, {
      clipPath: "inset(0% 0% 0% 0% round 22px)", scale: 1, ease: "none",
      scrollTrigger: { trigger: ".cm-cinema", start: "top 90%", end: "top 20%", scrub: true },
    });
    gsap.fromTo(".film-index li", { x: 40, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.05, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: ".film-index", start: "top 80%" } });
    gsap.fromTo(".shoot-carousel .carousel-slide", { x: 120, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".shoot", start: "top 80%" } });
  });

  return (
    <section ref={ref} id="commercial" className="chapter cm" aria-labelledby="cm-title">
      <div className="wrap cm-head">
        <p className="kicker">Corporate & commercial</p>
        <h2 id="cm-title" className="title"><span className="thin">Films, shoots and social</span><br />for brands that want to be remembered.</h2>
        <p className="lede">Launch films, campaign content and product shoots for UAE businesses, written story-first and cut for every channel.</p>
      </div>

      <div className="wrap cm-cinema">
        <div className="cm-screen">
          <video key={film.src} src={`${film.src}#t=0.5`} controls playsInline preload="metadata" />
          <div className="cm-caption" aria-live="polite">
            <span className="client">{film.client}</span>
            <h3>{film.title}</h3>
            <p>{film.body}</p>
          </div>
        </div>
        <ol className="film-index" aria-label="Choose a film">
          {FILMS.map((f, idx) => (
            <li key={f.src}>
              <button type="button" aria-current={idx === i} onClick={() => setI(idx)}>
                <b>{f.title}</b><span>{f.client}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="wrap shoot">
        <div className="shoot-copy">
          <p className="kicker">Shoots & e-commerce</p>
          <h3 className="title-sm"><span className="thin">Product shoots</span> that sell on the page.</h3>
          <p className="muted">Studio days that produce hero films, product stills and listing assets for storefronts and paid social.</p>
          <button type="button" className="btn btn-ghost" onClick={() => { setService("Commercial content & shoots"); scrollToId("contact"); }}>Plan a shoot with us</button>
        </div>
        <Carousel label="Shoots and e-commerce work" className="shoot-carousel">
          {SHOOTS.map((m, k) => {
            const body = m.src ? (
              /\.(mp4|webm)$/i.test(m.src) ? <InViewVideo src={m.src} /> : <img src={m.src} alt={`${m.client}: ${m.title}`} loading="lazy" />
            ) : (
              <span className="shoot-empty"><b>{m.client}</b>{m.title}<em>Coming soon</em></span>
            );
            const meta = <span className="shoot-meta"><b>{m.client}</b>{m.title}</span>;
            return m.href ? (
              <a key={k} className={`shoot-tile ${m.src ? "has-media" : ""}`} href={m.href} target="_blank" rel="noopener noreferrer">{body}{m.src && meta}</a>
            ) : (
              <div key={k} className={`shoot-tile ${m.src ? "has-media" : ""}`}>{body}{m.src && meta}</div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}
