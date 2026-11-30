import { useRef } from "react";
import { gsap, useGsap } from "@/lib/motion";
import { Star, Words } from "@/components/brand";
import { MANIFESTO } from "@/data/site";

/** Pinned statement: words light up as you scroll, the star travels across. */
export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ mobile }) => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: ref.current, start: "top top", end: mobile ? "+=120%" : "+=170%", scrub: 0.6, pin: true },
    });
    tl.fromTo(".manifesto .w", { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: "none" })
      .fromTo(".manifesto-star", { xPercent: -50, x: "-35vw", rotate: 0 }, { x: "35vw", rotate: 360, ease: "none", duration: tl.duration() }, 0)
      .fromTo(".manifesto-rule", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);
  });

  return (
    <section ref={ref} className="manifesto" aria-label="Why Seedrix">
      <div className="wrap">
        <p className="manifesto-text"><Words text={MANIFESTO} /></p>
        <div className="manifesto-track" aria-hidden="true">
          <span className="manifesto-rule" />
          <Star size={34} className="manifesto-star" />
        </div>
      </div>
    </section>
  );
}
