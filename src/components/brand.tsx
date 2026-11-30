import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** The Seedrix four-point star from the showreel. */
export function Star({ size = 40, className = "", glow = true }: { size?: number; className?: string; glow?: boolean }) {
  return (
    <svg className={`star ${glow ? "star-glow" : ""} ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="star-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9ffe3" />
          <stop offset="0.55" stopColor="#45d9a3" />
          <stop offset="1" stopColor="#1f8f68" />
        </linearGradient>
      </defs>
      <path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2 Z" fill="url(#star-g)" />
    </svg>
  );
}

/** Perspective grid floor that scrolls toward the viewer (CSS only). */
export function GridFloor({ className = "" }: { className?: string }) {
  return (
    <div className={`grid-floor ${className}`} aria-hidden="true">
      <div className="grid-plane" />
      <div className="grid-horizon" />
    </div>
  );
}

/** Drifting mint sparkles on a canvas. Pauses off-screen and for reduced motion. */
export function Sparkles({ density = 70 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, visible = true;
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; t: number };
    let ps: P[] = [];

    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((density * w * h) / (1440 * 900));
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.6 + 0.3,
        vx: (Math.random() - 0.5) * 0.12, vy: -Math.random() * 0.25 - 0.04,
        a: Math.random(), t: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.t += 0.02;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.t)) * p.a;
        ctx.beginPath();
        ctx.fillStyle = `rgba(110, 240, 190, ${alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 1.5) {
          ctx.strokeStyle = `rgba(150, 255, 210, ${alpha * 0.6})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x - p.r * 3, p.y); ctx.lineTo(p.x + p.r * 3, p.y);
          ctx.moveTo(p.x, p.y - p.r * 3); ctx.lineTo(p.x, p.y + p.r * 3);
          ctx.stroke();
        }
      }
      if (visible) raf = requestAnimationFrame(draw);
    };

    resize();
    if (prefersReducedMotion()) { draw(); cancelAnimationFrame(raf); return; }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, [density]);

  return <canvas ref={ref} className="sparkles" aria-hidden="true" />;
}

/** Splits text into word spans for scroll-driven reveals. */
export function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((w, i) => (
        <span key={i} className="w" aria-hidden="true">{w}{" "}</span>
      ))}
    </span>
  );
}
