import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { Star } from "@/components/brand";
import { TAGLINE } from "@/data/site";

/** First-visit intro: the star ignites, the tagline types, the curtain lifts. Once per session. */
export default function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show] = useState(() => typeof window !== "undefined" && !sessionStorage.getItem("seedrix-intro") && !prefersReducedMotion());

  useEffect(() => {
    if (!show) { onDone(); return; }
    sessionStorage.setItem("seedrix-intro", "1");
    const el = ref.current!;
    const tl = gsap.timeline({ onComplete: onDone });
    tl.fromTo(el.querySelector(".intro-star"), { scale: 0, rotate: -90, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.8, ease: "expo.out" })
      .fromTo(el.querySelectorAll(".intro-word"), { yPercent: 110 }, { yPercent: 0, stagger: 0.09, duration: 0.55, ease: "power3.out" }, "-=0.35")
      .to(el.querySelector(".intro-star"), { scale: 18, opacity: 0, duration: 0.7, ease: "power3.in" }, "+=0.25")
      .to(el.querySelectorAll(".intro-word"), { opacity: 0, duration: 0.25 }, "<")
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "power3.inOut" }, "-=0.25")
      .set(el, { display: "none" });
    const skip = () => tl.progress(1);
    el.addEventListener("click", skip);
    return () => { tl.kill(); el.removeEventListener("click", skip); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!show) return null;
  return (
    <div ref={ref} className="intro" role="presentation" style={{ clipPath: "inset(0 0 0 0)" }}>
      <Star size={84} className="intro-star" />
      <p className="intro-tag">
        {TAGLINE.split(" ").map((w) => (
          <span className="intro-mask" key={w}><span className="intro-word">{w}</span></span>
        ))}
      </p>
    </div>
  );
}
