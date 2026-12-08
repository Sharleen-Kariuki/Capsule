// Provides usePrefersReducedMotion, smooth scroll progress/velocity tracking, mulit-layer parallax calculations and per-card spotlight pointer coordinates
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

export function usePrefersReducedMotion(): boolean{
    const [reduced, setReduced] = useState<boolean>(() =>
        typeof window !== "undefined"
            ? window.matchMedia("prefers-reduced-motion: reduce").matches
            : false
    );

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const listener = (e: MediaQueryListEvent) => setReduced(e.matches);
        mq.addEventListener("change", listener);
        return () => mq.removeEventListener("change", listener);
      }, []);
    
      return reduced;
    }
    
    export function useScrollMetrics() {
      const [progress, setProgress] = useState<number>(0);
      const [velocity, setVelocity] = useState<number>(0);
    
      useEffect(() => {
        let lastY = window.scrollY;
        let smoothedVel = 0;
        let rafId = 0;
    
        const tick = () => {
          const currentY = window.scrollY;
          const maxScroll = Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
          );
          const nextProgress = Math.min(Math.max(currentY / maxScroll, 0), 1);
          const rawDelta = currentY - lastY;
          lastY = currentY;
    
          smoothedVel = smoothedVel * 0.85 + rawDelta * 0.15;
    
          setProgress(nextProgress);
          setVelocity(Math.abs(smoothedVel) < 0.05 ? 0 : smoothedVel);
          rafId = requestAnimationFrame(tick);
        };
    
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
      }, []);
    
      return { progress, velocity };
    }
    
    export function useParallax(speed = 0.18) {
      const ref = useRef<HTMLDivElement | null>(null);
      const reducedMotion = usePrefersReducedMotion();
    
      useEffect(() => {
        if (reducedMotion) return;
        let rafId = 0;
    
        const update = () => {
          if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            const centerOffset =
              rect.top + rect.height / 2 - window.innerHeight / 2;
            const translateY = -centerOffset * speed;
            ref.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
          }
          rafId = requestAnimationFrame(update);
        };
    
        rafId = requestAnimationFrame(update);
        return () => cancelAnimationFrame(rafId);
      }, [speed, reducedMotion]);
    
      return ref;
    }
    
    export function useCardSpotlight() {
      return useCallback((e: MouseEvent<HTMLElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.style.setProperty("--spot-x", `${x}px`);
        e.currentTarget.style.setProperty("--spot-y", `${y}px`);
      }, []);
    }