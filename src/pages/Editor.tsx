import { useRef, useState, type FormEvent } from "react";
import { gsap, useGsap } from "@/lib/motion";
import { EMAIL_RE, submitLead } from "@/lib/lead";
import { Sparkles, Star } from "@/components/brand";

const STEPS = [
  "Upload raw footage from the shoot",
  "AI finds the hooks and cuts the story",
  "Brand captions, music and grade applied",
  "An editor reviews and refines every cut",
  "Approved reels scheduled to every channel",
];

const ROLES = ["Founder / business owner", "Personal brand / creator", "Agency or freelancer", "Marketing team"];

/** Seedrix editor: register interest; we send login details from info@seedrix.co. */
export default function Editor() {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});

  useGsap(ref, () => {
    gsap.fromTo(".ed-line > span", { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 1.2, ease: "expo.out" });
    gsap.fromTo(".ed-steps li", { x: -30, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.12, duration: 0.9, ease: "expo.out", delay: 0.4 });
    gsap.fromTo(".ed-timeline .clip", { scaleX: 0 }, { scaleX: 1, stagger: 0.2, duration: 1, ease: "expo.out", delay: 0.6, transformOrigin: "left" });
    gsap.to(".ed-timeline .playhead", { left: "96%", duration: 6, repeat: -1, ease: "none" });
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const er: Record<string, string> = {};
    if (!get("name")) er.name = "Enter your name.";
    if (!EMAIL_RE.test(get("email"))) er.email = "Enter the email we should send your login to.";
    setErrs(er);
    if (Object.keys(er).length) return;
    setState("sending");
    try {
      await submitLead({
        source: "editor-access",
        name: get("name"), email: get("email"), phone: get("phone"), company: get("company"),
        service: "Seedrix editor access",
        message: `Role: ${get("role")}\nVideos per month: ${get("volume")}\n\n${get("message")}`,
        website: get("website"),
      });
      setState("done");
    } catch (err) {
      setMsg((err as Error).message);
      setState("error");
    }
  }

  return (
    <section ref={ref} className="page ed">
      <Sparkles density={50} />
      <div className="wrap ed-grid">
        <div>
          <h1 className="page-title">
            <span className="ed-line"><span className="thin">The Seedrix</span></span>
            <span className="ed-line"><span>editor.</span></span>
          </h1>
          <p className="lede">The in-house editing pipeline behind every Seedrix reel. Raw footage in, captioned and on-brand content out, in hours instead of days.</p>
          <div className="ed-timeline" aria-hidden="true">
            <span className="clip a" /><span className="clip b" /><span className="clip c" /><span className="clip d" />
            <span className="playhead" />
          </div>
          <ol className="ed-steps">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>

        <div className="form-card">
          {state === "done" ? (
            <div className="ct-done" role="status">
              <Star size={56} />
              <h3>You're on the list.</h3>
              <p>We'll review your request and email your login details from info@seedrix.co.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <h2 className="form-title">Request access</h2>
              <p className="muted" style={{ marginBottom: "1.5rem" }}>Tell us who you are. Approved accounts get login details by email.</p>
              <div className="form-grid">
                <div className="field"><label htmlFor="ed-name">Full name</label><input id="ed-name" name="name" autoComplete="name" aria-invalid={!!errs.name} />{errs.name && <span className="err">{errs.name}</span>}</div>
                <div className="field"><label htmlFor="ed-email">Email</label><input id="ed-email" name="email" type="email" autoComplete="email" aria-invalid={!!errs.email} />{errs.email && <span className="err">{errs.email}</span>}</div>
                <div className="field"><label htmlFor="ed-phone">WhatsApp (optional)</label><input id="ed-phone" name="phone" type="tel" autoComplete="tel" /></div>
                <div className="field"><label htmlFor="ed-co">Company or brand</label><input id="ed-co" name="company" autoComplete="organization" /></div>
                <div className="field"><label htmlFor="ed-role">You are</label><select id="ed-role" name="role">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
                <div className="field"><label htmlFor="ed-vol">Videos per month</label><select id="ed-vol" name="volume">{["1–10", "10–30", "30–100", "100+"].map((r) => <option key={r}>{r}</option>)}</select></div>
                <div className="field full"><label htmlFor="ed-msg">What will you edit? (optional)</label><textarea id="ed-msg" name="message" /></div>
                <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>
              {state === "error" && <p className="form-status bad" role="alert">{msg}</p>}
              <div className="form-foot"><span className="small muted">Login details come from info@seedrix.co.</span><button className="btn btn-mint" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request access"}</button></div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
