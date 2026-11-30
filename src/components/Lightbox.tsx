import { useEffect, useRef } from "react";

export default function Lightbox({
  src,
  caption,
  onClose,
}: {
  src: string;
  caption: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [onClose]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={caption} onClick={onClose}>
      <video src={src} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
      <button ref={closeRef} type="button" className="btn lightbox-close" onClick={onClose}>
        Close
      </button>
      <p className="lightbox-caption">{caption}</p>
    </div>
  );
}
