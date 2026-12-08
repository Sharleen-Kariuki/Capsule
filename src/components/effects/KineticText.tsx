// Includes the masked staggered headline reveal and scroll-velocity-reactive Bantu cultural ribbon
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { usePrefersReducedMotion } from "../../../hooks/useMotionPrimitives";

interface KineticHeadlineProps {
  text: string;
  className?: string;
}

export function KineticHeadline({ text, className = "" }: KineticHeadlineProps) {
  const words = text.split(" ");
  return (
    <h1 className={`kinetic-headline ${className}`.trim()}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="kinetic-word-mask">
          <span
            className="kinetic-word"
            style={{ "--word-index": index } as CSSProperties}
          >
            {word}
          </span>
        </span>
      ))}
    </h1>
  );
}

const HERITAGE_TERMS = [
  "Rũracio • Bridewealth & Family Union",
  "Irua • Rites of Passage",
  "Mariika • Age-Set Lineage",
  "Kũhanda Ithĩgĩ • Covenant & Betrothal",
  "Oral Histories • Grounded in Verified Records",
  "Intergenerational Memory • Kenyan Bantu Heritage",
];

export function KineticMarquee() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    let lastY = window.scrollY;
    let skew = 0;
    let rafId = 0;

    const update = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;

      const targetSkew = Math.max(Math.min(delta * 0.18, 7), -7);
      skew += (targetSkew - skew) * 0.14;

      if (trackRef.current) {
        trackRef.current.style.transform = `skewX(${skew.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const items = [...HERITAGE_TERMS, ...HERITAGE_TERMS];

  return (
    <div className="kinetic-ribbon" aria-hidden="true">
      <div ref={trackRef} className="kinetic-ribbon-track">
        {items.map((term, idx) => (
          <span key={`${term}-${idx}`} className="kinetic-ribbon-item">
            <span className="kinetic-ribbon-dot" />
            {term}
          </span>
        ))}
      </div>
    </div>
  );
}