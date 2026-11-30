import { useEffect, useRef } from "react";
import type { Reel } from "@/data/site";

/** Muted reel that only plays while on screen, so a wall of videos stays light. */
export function InViewVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}

export function ReelCard({ reel, onOpen }: { reel: Reel; onOpen?: (r: Reel) => void }) {
  if (!reel.src && reel.url) {
    return (
      <a className="reel-frame reel-slot" href={reel.url} target="_blank" rel="noopener noreferrer">
        <div>
          <b>{reel.person}</b>
          {reel.topic}
          <br />
          <span className="small">Watch on Instagram</span>
        </div>
      </a>
    );
  }
  if (!reel.src) {
    return (
      <div className="reel-frame reel-slot">
        <div>
          <b>{reel.person}</b>
          {reel.topic}
          <br />
          <span className="small">Footage coming soon</span>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="reel-button"
      onClick={() => onOpen?.(reel)}
      aria-label={`Play ${reel.person}: ${reel.topic} with sound`}
    >
      <div className="reel-frame">
        <InViewVideo src={reel.src} poster={reel.poster} />
        <div className="reel-meta">
          <b>{reel.person}</b>
          <span>{reel.topic}</span>
        </div>
      </div>
      <span className="play" aria-hidden="true">
        <svg width="12" height="14" viewBox="0 0 12 14" fill="#fff"><path d="M0 0l12 7-12 7z" /></svg>
      </span>
    </button>
  );
}
