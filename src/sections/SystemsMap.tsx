import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, scrollToId, useGsap } from "@/lib/motion";
import { setService } from "@/lib/intent";
import { Star } from "@/components/brand";
import { CAPABILITIES, SYSTEMS, type SystemBuild } from "@/data/site";

type NodeId = "Website" | "CMS" | "CRM" | "AI agent" | "Automation";

const NODES: { id: NodeId; x: number; y: number; does: string }[] = [
  { id: "Website", x: 50, y: 8, does: "Captures every visitor: forms, bookings, chat and checkout." },
  { id: "CMS", x: 92, y: 38, does: "Your team publishes pages, products and news without a developer." },
  { id: "CRM", x: 76, y: 88, does: "One pipeline for every lead, with owners, stages and next steps." },
  { id: "AI agent", x: 24, y: 88, does: "Answers, qualifies and books on WhatsApp, Instagram and the web." },
  { id: "Automation", x: 8, y: 38, does: "Follow-ups, reminders, hand-offs and reports that run on their own." },
];

/** What each part of the system does, shown as a simulated live feed. */
const EVENTS: Record<NodeId, string[]> = {
  Website: ["New enquiry from the contact form", "Visitor booked a call from the homepage", "Order placed on the storefront"],
  CMS: ["Product page updated by the team", "New listing published", "Campaign landing page went live"],
  CRM: ["Lead moved to Qualified", "Deal assigned to an advisor", "Client record updated"],
  "AI agent": ["Agent answered a WhatsApp enquiry", "Agent qualified a lead on Instagram", "Agent booked a viewing for Thursday"],
  Automation: ["Follow-up email sent automatically", "Reminder sent 24h before the meeting", "Weekly report delivered"],
};

const nodeFor = (tag: SystemBuild["stack"][number]): NodeId | null =>
  tag === "E-commerce" || tag === "Booking" ? "Website" : (NODES.some((n) => n.id === tag) ? (tag as NodeId) : null);

type FeedItem = { id: number; node: NodeId; text: string };

export default function SystemsMap() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState<NodeId | null>(null);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [pulse, setPulse] = useState<NodeId | null>(null);
  const [live, setLive] = useState(false);
  const sys = SYSTEMS[active];
  const lit = new Set(sys.stack.map(nodeFor).filter(Boolean) as NodeId[]);
  const litKey = [...lit].join("|");

  // Only animate while the map is on screen
  useEffect(() => {
    const el = ref.current?.querySelector(".sys-map");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Simulated activity: an event fires on one of the active client's nodes every ~1.4s
  useEffect(() => {
    if (!live) return;
    const nodes = litKey.split("|").filter(Boolean) as NodeId[];
    if (!nodes.length) return;
    let n = 0;
    const tick = () => {
      const node = focus && nodes.includes(focus) ? focus : nodes[Math.floor(Math.random() * nodes.length)];
      const list = EVENTS[node];
      n += 1;
      setFeed((f) => [{ id: Date.now() + n, node, text: list[Math.floor(Math.random() * list.length)] }, ...f].slice(0, 4));
      setPulse(node);
    };
    tick();
    const t = window.setInterval(tick, prefersReducedMotion() ? 3000 : 1400);
    return () => window.clearInterval(t);
  }, [live, litKey, focus]);

  useEffect(() => { setFeed([]); setFocus(null); }, [active]);

  useGsap(ref, ({ mobile }) => {
    gsap.fromTo(".sys-head > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".sys-head", start: "top 80%" } });
    gsap.fromTo(".sys-line", { strokeDashoffset: 120 }, { strokeDashoffset: 0, stagger: 0.1, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: ".sys-map", start: "top 75%" } });
    gsap.fromTo(".sys-node", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.08, duration: 0.9, ease: "back.out(2)", scrollTrigger: { trigger: ".sys-map", start: "top 75%" } });
    if (!mobile) {
      let last = -1;
      gsap.timeline({
        scrollTrigger: {
          trigger: ".sys-stage", start: "top top", end: `+=${SYSTEMS.length * 45}%`, pin: true, scrub: true,
          onUpdate: (st) => {
            const idx = Math.min(SYSTEMS.length - 1, Math.floor(st.progress * SYSTEMS.length));
            if (idx !== last) { last = idx; setActive(idx); }
          },
        },
      });
    }
    gsap.fromTo(".cap", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".caps", start: "top 85%" } });
  });

  const focused = NODES.find((n) => n.id === focus);

  return (
    <section ref={ref} id="systems" className="chapter sys" aria-labelledby="sys-title">
      <div className="wrap sys-head">
        <p className="kicker">AI systems & software</p>
        <h2 id="sys-title" className="title"><span className="thin">Attention is wasted</span><br />without a system behind it.</h2>
        <p className="lede">AI agents, CRMs, CMSs and automations that answer, book, follow up and report while your team does the work only people can do.</p>
      </div>

      <div className="sys-stage">
        <div className="wrap sys-grid">
          <ul className="sys-list" aria-label="Client systems">
            {SYSTEMS.map((s, i) => (
              <li key={s.client}>
                <button type="button" aria-current={i === active} onClick={() => setActive(i)}>
                  <b>{s.client}</b><span>{s.sector}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className={`sys-map ${live ? "live" : ""}`}>
            <svg viewBox="0 0 100 100" className="sys-svg" aria-hidden="true">
              <defs>
                <radialGradient id="pkt"><stop offset="0" stopColor="#fff" /><stop offset="0.4" stopColor="#45D9A3" /><stop offset="1" stopColor="#45D9A3" stopOpacity="0" /></radialGradient>
              </defs>
              {NODES.map((n, i) => {
                const m = NODES[(i + 1) % NODES.length];
                return <line key={`r${i}`} className="sys-ring" x1={n.x} y1={n.y} x2={m.x} y2={m.y} />;
              })}
              {NODES.map((n) => (
                <line key={n.id} className={`sys-line ${lit.has(n.id) ? "on" : ""} ${focus === n.id ? "focus" : ""}`} x1="50" y1="50" x2={n.x} y2={n.y} pathLength={120} strokeDasharray="120" />
              ))}
              {live && !prefersReducedMotion() && NODES.filter((n) => lit.has(n.id)).map((n, i) => (
                <g key={`p-${n.id}-${active}`}>
                  <circle r="1.6" fill="url(#pkt)">
                    <animateMotion dur={`${1.8 + i * 0.35}s`} repeatCount="indefinite" path={`M${n.x},${n.y} L50,50`} />
                  </circle>
                  <circle r="1.1" fill="url(#pkt)">
                    <animateMotion dur={`${2.2 + i * 0.3}s`} begin={`${0.6 + i * 0.2}s`} repeatCount="indefinite" path={`M50,50 L${n.x},${n.y}`} />
                  </circle>
                </g>
              ))}
            </svg>
            <div className={`sys-core ${pulse ? "beat" : ""}`} key={feed[0]?.id ?? 0} aria-hidden="true">
              <span className="sys-ripple" />
              <Star size={64} />
            </div>
            {NODES.map((n) => (
              <button
                type="button"
                key={n.id}
                className={`sys-node ${lit.has(n.id) ? "on" : ""} ${focus === n.id ? "focus" : ""} ${pulse === n.id && feed[0]?.node === n.id ? "ping" : ""}`}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                aria-pressed={focus === n.id}
                onClick={() => setFocus((f) => (f === n.id ? null : n.id))}
                onMouseEnter={() => setFocus(n.id)}
                onMouseLeave={() => setFocus(null)}
              >
                <span>{n.id}</span>
              </button>
            ))}
            {focused && (
              <p className="sys-tip" role="status">
                <b>{focused.id}</b>{focused.does}
                {!lit.has(focused.id) && <em> Not part of {sys.client}'s build.</em>}
              </p>
            )}
          </div>

          <div className="sys-detail" aria-live="polite">
            <p className="ctx">{sys.sector}</p>
            <h3>{sys.client}</h3>
            <p>{sys.built}</p>
            <div className="tags">{sys.stack.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
            {sys.url && <a className="link" href={sys.url} target="_blank" rel="noreferrer">Visit {sys.url.replace(/^https?:\/\//, "")}</a>}
            <div className="sys-feed" aria-hidden="true">
              <p className="sys-feed-head"><i /> Simulated activity</p>
              <ul>
                {feed.map((f) => <li key={f.id}><span>{f.node}</span>{f.text}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap caps">
        {CAPABILITIES.map((c) => (
          <div className="cap" key={c.title}>
            <h3>{c.title}</h3>
            <p>{c.body}</p>
          </div>
        ))}
      </div>

      <div className="wrap chapter-cta">
        <p>Want your business to run itself?</p>
        <button type="button" className="btn btn-mint" onClick={() => { setService("AI agents & automations"); scrollToId("contact"); }}>
          Automate my business
        </button>
      </div>
    </section>
  );
}
