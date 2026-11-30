import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { gsap, useGsap } from "@/lib/motion";
import { EMAIL_RE, submitLead } from "@/lib/lead";
import { generateKit, googleFontsHref, INDUSTRIES, isHex, MOODS, TRAITS, type KitInput, type Trait } from "@/lib/brandkit";
import { Sparkles, Star } from "@/components/brand";
import { KIT } from "@/data/site";

/**
 * Brand guideline generator (lead magnet).
 * Flow: who it's for → personality → colour → your details (lead) → free preview → pay to unlock the full kit.
 */
export default function BrandKit() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<KitInput>({ subject: "company", name: "", industry: INDUSTRIES[0], audience: "", traits: [], mood: "mint", customHex: "" });
  const [who, setWho] = useState({ name: "", email: "", phone: "", company: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lead, setLead] = useState<"idle" | "sending" | "error">("idle");
  const [pay, setPay] = useState<"idle" | "sending" | "requested" | "error">("idle");
  const [msg, setMsg] = useState("");

  const brandName = input.name.trim() || (input.subject === "person" ? "Your name" : "Your brand");
  const kit = useMemo(() => generateKit({ ...input, name: brandName }), [input, brandName]);
  const generated = step >= 4;

  useGsap(ref, () => {
    gsap.fromTo(".bk-line > span", { yPercent: 110 }, { yPercent: 0, stagger: 0.1, duration: 1.2, ease: "expo.out" });
    gsap.fromTo(".bk-card, .kit-output", { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 1.2, ease: "expo.out", delay: 0.2 });
  });

  useEffect(() => {
    let link = document.getElementById("kit-fonts") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = "kit-fonts";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = googleFontsHref([kit.fonts.heading, kit.fonts.body]);
  }, [kit.fonts.heading, kit.fonts.body]);

  useEffect(() => {
    if (generated) gsap.fromTo(".kit-output .kit-swatch", { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, stagger: 0.07, duration: 0.8, ease: "back.out(1.8)" });
  }, [generated]);

  const set = <K extends keyof KitInput>(k: K, v: KitInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const toggleTrait = (t: Trait) =>
    setInput((p) => ({ ...p, traits: p.traits.includes(t) ? p.traits.filter((x) => x !== t) : p.traits.length < 3 ? [...p.traits, t] : p.traits }));

  function next() {
    const e: Record<string, string> = {};
    if (step === 0 && !input.name.trim()) e.name = input.subject === "person" ? "Enter your name." : "Enter your brand name.";
    if (step === 1 && !input.traits.length) e.traits = "Choose at least one word.";
    if (step === 2 && input.customHex && !isHex(input.customHex)) e.hex = "Use a 6-digit hex like #45D9A3, or leave it blank.";
    setErrors(e);
    if (!Object.keys(e).length) setStep((s) => s + 1);
  }

  async function generate(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!who.name.trim()) er.wname = "Enter your name.";
    if (!EMAIL_RE.test(who.email.trim())) er.wemail = "Enter an email so we can send your kit.";
    if (input.subject === "company" && !who.company.trim()) who.company = input.name;
    setErrors(er);
    if (Object.keys(er).length) return;
    setLead("sending");
    try {
      await submitLead({
        source: "brand-kit",
        name: who.name.trim(), email: who.email.trim(), phone: who.phone.trim(),
        company: input.subject === "company" ? who.company.trim() || input.name : input.name,
        service: `Brand guidelines (${input.subject})`,
        message: kit.summary,
        meta: { ...input, palette: kit.palette.map((p) => p.hex), fonts: kit.fonts },
      });
      setLead("idle");
      setStep(4);
    } catch (err) {
      setMsg((err as Error).message);
      setLead("error");
    }
  }

  async function unlock() {
    setPay("sending");
    try {
      await submitLead({
        source: "brand-kit-purchase",
        name: who.name.trim(), email: who.email.trim(), phone: who.phone.trim(), company: input.name,
        service: `Full brand kit ${KIT.priceLabel}`,
        message: `Wants the full ${input.subject} kit for ${input.name}.`,
        meta: { ...input, palette: kit.palette.map((p) => p.hex), fonts: kit.fonts },
      });
      if (KIT.paymentUrl) {
        const u = new URL(KIT.paymentUrl);
        u.searchParams.set("prefilled_email", who.email.trim());
        u.searchParams.set("client_reference_id", input.name.slice(0, 60));
        window.location.href = u.toString();
        return;
      }
      setPay("requested");
    } catch (err) {
      setMsg((err as Error).message);
      setPay("error");
    }
  }

  const headingFont = { fontFamily: `"${kit.fonts.heading}", serif`, fontWeight: kit.fonts.headingWeight };
  const bodyFont = { fontFamily: `"${kit.fonts.body}", sans-serif` };
  const primary = kit.palette[0];

  return (
    <section ref={ref} className="page bk">
      <Sparkles density={45} />
      <div className="wrap">
        <h1 className="page-title">
          <span className="bk-line"><span className="thin">Brand guidelines,</span></span>
          <span className="bk-line"><span>in three minutes.</span></span>
        </h1>
        <p className="lede">For a company or a personal brand. Generate your palette, type, voice and taglines for free; unlock the complete kit for {KIT.priceLabel}.</p>
      </div>

      <div className="wrap kit">
        <div className="form-card bk-card">
          <div className="steps-bar" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i <= step ? "on" : ""} />)}</div>
          <p className="small muted">Step {Math.min(step + 1, 5)} of 5</p>

          {step === 0 && (
            <div className="bk-step">
              <h2 className="form-title">Who is it for?</h2>
              <div className="seg" role="radiogroup" aria-label="Guidelines for">
                {(["company", "person"] as const).map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={input.subject === s} className="seg-btn" onClick={() => set("subject", s)}>
                    {s === "company" ? "A company" : "A person"}
                  </button>
                ))}
              </div>
              <div className="field">
                <label htmlFor="k-name">{input.subject === "person" ? "Your name, as your audience knows you" : "Brand name"}</label>
                <input id="k-name" value={input.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} />
                {errors.name && <span className="err">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="k-ind">{input.subject === "person" ? "Your field" : "Industry"}</label>
                <select id="k-ind" value={input.industry} onChange={(e) => set("industry", e.target.value)}>{INDUSTRIES.map((i) => <option key={i}>{i}</option>)}</select>
              </div>
              <div className="field">
                <label htmlFor="k-aud">Who is it for?</label>
                <input id="k-aud" value={input.audience} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. first-time property investors in Dubai" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="bk-step">
              <h2 className="form-title">Personality</h2>
              <p className="muted">Pick up to three words. The first one leads.</p>
              <div className="chips-sel" role="group" aria-label="Personality">
                {TRAITS.map((t) => <button key={t} type="button" className="sel" aria-pressed={input.traits.includes(t)} onClick={() => toggleTrait(t)}>{t}</button>)}
              </div>
              {errors.traits && <span className="err">{errors.traits}</span>}
            </div>
          )}

          {step === 2 && (
            <div className="bk-step">
              <h2 className="form-title">Colour direction</h2>
              <div className="chips-sel" role="radiogroup" aria-label="Colour mood">
                {MOODS.map((m) => <button key={m.id} type="button" role="radio" className="sel" aria-checked={input.mood === m.id} aria-pressed={input.mood === m.id} onClick={() => set("mood", m.id)}>{m.label}</button>)}
              </div>
              <div className="field">
                <label htmlFor="k-hex">Already have a brand colour? (optional)</label>
                <input id="k-hex" value={input.customHex} onChange={(e) => set("customHex", e.target.value)} placeholder="#45D9A3" aria-invalid={!!errors.hex} />
                {errors.hex && <span className="err">{errors.hex}</span>}
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={generate} noValidate className="bk-step">
              <h2 className="form-title">Where should we send it?</h2>
              <p className="muted">Your details generate the kit and we email you a copy from info@seedrix.co.</p>
              <div className="form-grid">
                <div className="field"><label htmlFor="w-name">Your name</label><input id="w-name" autoComplete="name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} aria-invalid={!!errors.wname} />{errors.wname && <span className="err">{errors.wname}</span>}</div>
                <div className="field"><label htmlFor="w-email">Email</label><input id="w-email" type="email" autoComplete="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} aria-invalid={!!errors.wemail} />{errors.wemail && <span className="err">{errors.wemail}</span>}</div>
                <div className="field"><label htmlFor="w-phone">WhatsApp (optional)</label><input id="w-phone" type="tel" autoComplete="tel" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} /></div>
                {input.subject === "company" && (
                  <div className="field"><label htmlFor="w-co">Company</label><input id="w-co" autoComplete="organization" placeholder={input.name} value={who.company} onChange={(e) => setWho({ ...who, company: e.target.value })} /></div>
                )}
              </div>
              {lead === "error" && <p className="form-status bad" role="alert">{msg}</p>}
              <div className="form-foot">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>Back</button>
                <button type="submit" className="btn btn-mint" disabled={lead === "sending"}>{lead === "sending" ? "Generating…" : "Generate my guidelines"}</button>
              </div>
            </form>
          )}

          {step >= 4 && (
            <div className="bk-step">
              <h2 className="form-title">Your preview is ready</h2>
              {pay === "requested" ? (
                <p className="form-status ok" role="status">Request received. We'll email your payment link from info@seedrix.co, and your full kit follows as soon as it's paid.</p>
              ) : (
                <>
                  <p className="muted">Palette and type are yours to use. Unlock voice, do's and don'ts, content pillars, taglines and the PDF.</p>
                  {pay === "error" && <p className="form-status bad" role="alert">{msg}</p>}
                  <button type="button" className="btn btn-mint" onClick={unlock} disabled={pay === "sending"}>
                    {pay === "sending" ? "One moment…" : `Unlock the full kit · ${KIT.priceLabel}`}
                  </button>
                </>
              )}
              <button type="button" className="link-btn" onClick={() => setStep(0)}>Edit answers</button>
            </div>
          )}

          {step < 3 && (
            <div className="form-foot">
              {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button> : <span />}
              <button type="button" className="btn btn-mint" onClick={next}>Continue</button>
            </div>
          )}
        </div>

        <article className={`kit-output ${generated ? "generated" : ""}`} aria-label={`${brandName} brand guidelines`}>
          <div className="kit-cover" style={{ background: primary.hex, color: primary.onColor }}>
            <p style={{ ...bodyFont, opacity: 0.8, fontSize: "0.9rem" }}>{input.subject === "person" ? "Personal brand guidelines" : "Brand guidelines"}</p>
            <h2 style={{ ...headingFont, color: primary.onColor }}>{brandName}</h2>
            <p style={{ ...bodyFont, opacity: 0.85, marginTop: "0.6rem" }}>{kit.summary}</p>
          </div>
          <div className="kit-body">
            <section className={generated ? "" : "blurred"}>
              <h4>Colour palette</h4>
              <div className="kit-swatches">
                {kit.palette.map((p) => (
                  <div className="kit-swatch" key={p.role}>
                    <div style={{ background: p.hex }} />
                    <p><b>{p.role}</b><br />{p.hex.toUpperCase()}<br /><span className="muted">{p.use}</span></p>
                  </div>
                ))}
              </div>
            </section>
            <section className={generated ? "" : "blurred"}>
              <h4>Typography</h4>
              <div className="kit-type-sample">
                <div className="h" style={headingFont}>{kit.fonts.heading}</div>
                <p className="b" style={bodyFont}>Body set in {kit.fonts.body}. {kit.fonts.why}</p>
              </div>
            </section>
            {/* Paid sections are never rendered before payment: placeholders only. The full kit is delivered by email. */}
            <div className="kit-paid" aria-hidden="true">
              {["Voice", "Do's and don'ts", "Content pillars", "Tagline starters"].map((h, i) => (
                <section key={h}>
                  <h4>{h}</h4>
                  <div className="skel">{Array.from({ length: 3 + (i % 2) }, (_, k) => <i key={k} style={{ width: `${88 - k * 14}%` }} />)}</div>
                </section>
              ))}
              <div className="kit-lock">
                <Star size={36} />
                <b>{generated ? "Included in the full kit" : "Finish the steps to generate"}</b>
                <span>{generated ? `Voice, do's and don'ts, pillars, taglines and PDF · ${KIT.priceLabel}` : "Your preview builds as you answer."}</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
