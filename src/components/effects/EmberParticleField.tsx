// Renders drifting terracota embers and sage motes that swirl away from the pointer and weave faint connecting filaments when passing near each other
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../../../hooks/useMotionPrimitives";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: number;
}

const PALETTE = [
  "rgba(166, 75, 42, 0.55)",
  "rgba(217, 119, 54, 0.45)",
  "rgba(47, 93, 80, 0.42)",
];

export function EmberParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999 };

    const initParticles = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.floor((width * height) / 18000), 56);
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.15 - Math.random() * 0.35,
        radius: 1.6 + Math.random() * 2.2,
        color: PALETTE[i % PALETTE.length],
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    initParticles();
    window.addEventListener("resize", initParticles);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    let rafId = 0;
    let tick = 0;

    const animate = () => {
      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Cursor repulsion & swirl
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 0.1) {
          const force = (1 - dist / 130) * 0.55;
          p.vx += (dx / dist) * force - (dy / dist) * force * 0.25;
          p.vy += (dy / dist) * force;
        }

        p.vx *= 0.96;
        p.vy = p.vy * 0.96 - 0.008;
        p.x += p.vx + Math.sin(tick + p.phase) * 0.22;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        // Draw connecting lineage threads between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const linkDist = Math.hypot(p.x - q.x, p.y - q.y);
          if (linkDist < 105) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(166, 75, 42, ${(1 - linkDist / 105) * 0.14})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", initParticles);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-particle-canvas"
      aria-hidden="true"
    />
  );
}