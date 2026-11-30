import { useRef } from "react";
import { gsap, scrollToId, useGsap } from "@/lib/motion";
import { setService } from "@/lib/intent";
import { GridFloor } from "@/components/brand";
import Carousel from "@/components/Carousel";
import { WEBSITES } from "@/data/site";

/** Client sites in browser frames, in a swipeable carousel over the grid. */
export default function Websites() {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, () => {
    gsap.fromTo(".web-head > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".web-head", start: "top 80%" } });
    gsap.fromTo(".web-carousel .carousel-slide", { x: 120, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".web-carousel", start: "top 85%" } });
  });

  return (
    <section ref={ref} id="websites" className="chapter web" aria-labelledby="web-title">
      <GridFloor className="web-floor" />
      <div className="wrap web-head">
        <p className="kicker">Websites & custom software</p>
        <h2 id="web-title" className="title"><span className="thin">Websites that sell,</span><br />and software your team can run.</h2>
        <p className="lede">Fast, bilingual-ready sites, portals and tools on a CMS your team edits, wired into your CRM from day one.</p>
      </div>
      <div className="wrap">
        <Carousel label="Websites we built" className="web-carousel">
        {WEBSITES.map((w) => (
          <a className="web-frame" key={w.client} href={w.url} target="_blank" rel="noopener noreferrer" aria-label={`${w.client}: ${w.note} (opens the live site)`}>
            <div className="web-bar" aria-hidden="true"><i /><i /><i /><span>{new URL(w.url).hostname.replace(/^www\./, "")}</span></div>
            <div className="web-shot"><img src={w.img} alt="" loading="lazy" /></div>
            <div className="web-cap"><b>{w.client}</b><span>{w.note}</span></div>
          </a>
        ))}
        </Carousel>
      </div>
      <div className="wrap chapter-cta">
        <p>Need a website or custom tool?</p>
        <button type="button" className="btn btn-mint" onClick={() => { setService("Website"); scrollToId("contact"); }}>Plan my build</button>
      </div>
    </section>
  );
}
