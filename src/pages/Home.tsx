import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ScrollTrigger, scrollToId } from "@/lib/motion";
import Intro from "@/sections/Intro";
import Hero, { LogoMarquee } from "@/sections/Hero";
import Manifesto from "@/sections/Manifesto";
import Specialties from "@/sections/Specialties";
import PersonalProof from "@/sections/PersonalProof";
import CommercialProof from "@/sections/CommercialProof";
import SystemsMap from "@/sections/SystemsMap";
import Websites from "@/sections/Websites";
import { Process, Tools } from "@/sections/Closing";
import ContactChapter from "@/sections/ContactChapter";

/**
 * The story, in order:
 * hook (hero + intent) → why (manifesto) → what (specialties) → proof (personal, corporate,
 * systems, websites) → how (process) → magnets (tools) → convert (contact).
 */
export default function Home() {
  const [ready, setReady] = useState(false);
  const { hash } = useLocation();

  useEffect(() => {
    // Pins change page height once media loads; keep triggers accurate.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t = window.setTimeout(refresh, 1500);
    return () => { window.removeEventListener("load", refresh); window.clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (ready && hash) window.setTimeout(() => scrollToId(hash.slice(1)), 300);
  }, [ready, hash]);

  return (
    <>
      <Intro onDone={() => setReady(true)} />
      <Hero ready={ready} />
      <LogoMarquee />
      <Manifesto />
      <Specialties />
      <PersonalProof />
      <CommercialProof />
      <SystemsMap />
      <Websites />
      <Process />
      <Tools />
      <ContactChapter />
    </>
  );
}
