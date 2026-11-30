import { useEffect, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** `?motion` in the URL forces full motion (for testing on machines with reduced motion on). */
const forceMotion = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("motion");

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && !forceMotion() && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
}

/** Scroll to an element id, through Lenis when it's running. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -60, duration: 1.4, lock: true, force: true });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Run GSAP code scoped to a section; everything is reverted on unmount.
 * The callback is skipped when the visitor prefers reduced motion.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, setup: (ctx: { mobile: boolean }) => void, deps: unknown[] = []) {
  useIso(() => {
    if (!scope.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => setup({ mobile: window.innerWidth < 900 }), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
