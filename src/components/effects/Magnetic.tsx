import { useRef } from "react";
import type { MouseEvent, ReactNode } from "react";
import { usePrefersReducedMotion } from "../../../hooks/useMotionPrimitives";

interface MagneticProps {
  children: ReactNode;
  strength?: number;
}

export function Magnetic({ children, strength = 0.26 }: MagneticProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (reducedMotion || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * strength;
    wrapRef.current.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
  }

  function handleMouseLeave() {
    if (!wrapRef.current) return;
    wrapRef.current.style.transform = "translate3d(0, 0, 0)";
  }

  return (
    <div
      ref={wrapRef}
      className="magnetic-wrap"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}