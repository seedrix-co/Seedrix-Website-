import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap, useGsap } from "@/lib/motion";
import { useIntentService } from "@/lib/intent";
import { EMAIL_RE, submitLead } from "@/lib/lead";
import { GridFloor, Star } from "@/components/brand";
import { BUDGET_OPTIONS, CONTACT, SERVICES_OPTIONS } from "@/data/site";

type Data = { services: string[]; name: string; email: string; phone: string; company: string; budget: string; message: string; website: string };

/** The conversion point: a three-step enquiry, pre-filled from what the visitor chose earlier. */
export default function ContactChapter() {
  const ref = useRef<HTMLElement>(null);
  const intent = useIntentService();
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [d, setD] = useState<Data>({ services: [], name: "", email: "", phone: "", company: "", budget: "", message: "", website: "" });

  useEffect(() => {
    if (intent && !d.services.length) setD((p) => ({ ...p, services: [intent] }));
  }, [intent, d.services.length]);

  useGsap(ref, () => {
    gsap.fromTo(".ct-title .ct-line > span", { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 65%" } });
    gsap.fromTo(".ct-card", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 60%" } });
  });

  const set = (k: keyof Data, v: string) => setD((p) => ({ ...p, [k]: v }));
  const toggle = (s: string) => setD((p) => ({ ...p, services: p.services.includes(s) ? p.services.filter((x) => x !== s) : [...p.services, s] }));

  function next() {
    const e: Record<string, string> = {};
    if (step === 0 && !d.services.length) e.services = "Choose at least one.";
    if (step === 1) {
      if (!d.name.trim()) e.name = "Enter your name.";
      if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter an email we can reply to.";
    }
    setErrs(e);
    if (!Object.keys(e).length) setStep((s) => s + 1);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (step < 2) { next(); return; }
    setState("sending");
    try {
      await submitLead({
        source: "project-enquiry",
        name: d.name.trim(), email: d.email.trim(), phone: d.phone.trim(), company: d.company.trim(),
        service: d.services.join(", "), budget: d.budget, message: d.message.trim(), website: d.website,
      });
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  return (
    <section ref={ref} id="contact" className="chapter ct" aria-labelledby="ct-title">
      <GridFloor className="ct-floor" />
      <div className="wrap ct-grid">
        <div>
          <h2 id="ct-title" className="ct-title title">
            <span className="ct-line"><span className="thin">Tell us where</span></span>
            <span className="ct-line"><span>you want to be.</span></span>
          </h2>
          <p className="lede">We reply within one working day with honest next steps, whether or not we're the right team for you.</p>
          <div className="ct-direct">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp {CONTACT.phone}</a>
          </div>
        </div>

        <div className="ct-card">
          {state === "done" ? (
            <div className="ct-done" role="status">
              <Star size={56} />
              <h3>Enquiry sent.</h3>
              <p>Thanks{d.name ? `, ${d.name.split(" ")[0]}` : ""}. We'll reply to {d.email} within one working day.</p>
            </div>
          ) : (
            <form onSubmit={send} noValidate>
              <div className="steps-bar" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className={i <= step ? "on" : ""} />)}</div>
              <p className="small muted">Step {step + 1} of 3</p>

              {step === 0 && (
                <fieldset>
                  <legend className="ct-q">What can we build for you?</legend>
                  <div className="chips-sel">
                    {SERVICES_OPTIONS.map((s) => (
                      <button key={s} type="button" className="sel" aria-pressed={d.services.includes(s)} onClick={() => toggle(s)}>{s}</button>
                    ))}
                  </div>
                  {errs.services && <p className="err">{errs.services}</p>}
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="form-grid">
                  <legend className="ct-q full">Who are we talking to?</legend>
                  <Field label="Full name" id="ct-name" value={d.name} onChange={(v) => set("name", v)} error={errs.name} auto="name" />
                  <Field label="Email" id="ct-email" type="email" value={d.email} onChange={(v) => set("email", v)} error={errs.email} auto="email" />
                  <Field label="WhatsApp or phone (optional)" id="ct-phone" type="tel" value={d.phone} onChange={(v) => set("phone", v)} auto="tel" />
                  <Field label="Company or personal brand (optional)" id="ct-co" value={d.company} onChange={(v) => set("company", v)} auto="organization" />
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="form-grid">
                  <legend className="ct-q full">A little about the project</legend>
                  <div className="field full">
                    <label htmlFor="ct-budget">Budget</label>
                    <select id="ct-budget" value={d.budget} onChange={(e) => set("budget", e.target.value)}>
                      <option value="">Choose a range (optional)</option>
                      {BUDGET_OPTIONS.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="field full">
                    <label htmlFor="ct-msg">What do you want to achieve?</label>
                    <textarea id="ct-msg" value={d.message} onChange={(e) => set("message", e.target.value)} />
                  </div>
                  <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={d.website} onChange={(e) => set("website", e.target.value)} />
                </fieldset>
              )}

              {state === "error" && <p className="form-status bad" role="alert">{error}</p>}
              <div className="form-foot">
                {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button> : <span />}
                {step < 2
                  ? <button type="button" className="btn btn-mint" onClick={next}>Continue</button>
                  : <button type="submit" className="btn btn-mint" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send enquiry"}</button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ label, id, value, onChange, error, type = "text", auto }: { label: string; id: string; value: string; onChange: (v: string) => void; error?: string; type?: string; auto?: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value} autoComplete={auto} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
      {error && <span className="err" id={`${id}-err`}>{error}</span>}
    </div>
  );
}
