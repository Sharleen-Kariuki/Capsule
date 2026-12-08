// Modulates an SVG <feTurbulence> + <feDisplacementMap> filter dynamically based on scroll velocity so geometric crests and .fluid-surface elements ripple like Rift Valley heat shimmer during fast scrolling.
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../../../hooks/useMotionPrimitives";

export function FluidDistortionDefs() {
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    let lastScrollY = window.scrollY;
    let energy = 0;
    let phase = 0;
    let rafId = 0;

    const update = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;

      energy = Math.min(energy * 0.9 + delta * 0.35, 22);
      phase += 0.008;

      if (turbRef.current && dispRef.current) {
        const freqX = (0.012 + Math.sin(phase) * 0.003).toFixed(4);
        const freqY = (0.018 + Math.cos(phase) * 0.003).toFixed(4);
        turbRef.current.setAttribute("baseFrequency", `${freqX} ${freqY}`);
        dispRef.current.setAttribute("scale", (4 + energy).toFixed(1));
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  return (
    <svg className="svg-filter-defs" aria-hidden="true">
      <defs>
        <filter id="capsule-fluid-warp" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves={2}
            seed={7}
            result="noise"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="noise"
            scale={4}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}