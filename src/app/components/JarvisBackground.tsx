import { useEffect, useRef } from "react";

/**
 * Subtle JARVIS-style HUD background.
 *
 * Renders a faint arc-reactor-inspired circle with concentric
 * rotating rings, radial grid lines, and subtle data tick marks.
 * Kept at very low opacity — atmospheric, not distracting.
 * Does NOT replace any existing HUD elements in other components.
 */

export function JarvisBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const animate = (now: number) => {
      const t = now / 1000;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) * 0.35; // don't fill the whole screen

      ctx.clearRect(0, 0, w, h);

      // Color: refined sky blue (matching new palette)
      const color = "79, 195, 247"; // #4fc3f7 in RGB

      // ─── 1. Faint radial grid lines (spokes) ─────────────────────
      const spokeCount = 12;
      ctx.strokeStyle = `rgba(${color}, 0.03)`;
      ctx.lineWidth = 1;
      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2 + t * 0.02;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx + Math.cos(angle) * maxR,
          cy + Math.sin(angle) * maxR
        );
        ctx.stroke();
      }

      // ─── 2. Concentric rings (different rotation speeds) ─────────
      const rings = [
        { r: maxR * 0.25, dash: [4, 12], speed: 0.08, alpha: 0.05, width: 1 },
        { r: maxR * 0.4,  dash: [2, 8],  speed: -0.05, alpha: 0.04, width: 1 },
        { r: maxR * 0.55, dash: [8, 16], speed: 0.03, alpha: 0.035, width: 1 },
        { r: maxR * 0.7,  dash: [],      speed: -0.02, alpha: 0.025, width: 0.5 },
        { r: maxR * 0.85, dash: [3, 10], speed: 0.015, alpha: 0.02, width: 0.5 },
        { r: maxR,        dash: [1, 6],  speed: -0.01, alpha: 0.015, width: 0.5 },
      ];

      for (const ring of rings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * ring.speed);
        ctx.strokeStyle = `rgba(${color}, ${ring.alpha})`;
        ctx.lineWidth = ring.width;
        ctx.setLineDash(ring.dash);
        ctx.beginPath();
        ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // ─── 3. Tick marks on rings ──────────────────────────────────
      const tickRing = maxR * 0.55;
      const tickCount = 36;
      ctx.strokeStyle = `rgba(${color}, 0.04)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      for (let i = 0; i < tickCount; i++) {
        const angle = (i / tickCount) * Math.PI * 2 + t * 0.03;
        const inner = tickRing - (i % 3 === 0 ? 8 : 4);
        const outer = tickRing + (i % 3 === 0 ? 8 : 4);
        ctx.beginPath();
        ctx.moveTo(
          cx + Math.cos(angle) * inner,
          cy + Math.sin(angle) * inner
        );
        ctx.lineTo(
          cx + Math.cos(angle) * outer,
          cy + Math.sin(angle) * outer
        );
        ctx.stroke();
      }

      // ─── 4. Center dot (arc reactor core) ────────────────────────
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.12);
      coreGlow.addColorStop(0, `rgba(${color}, 0.06)`);
      coreGlow.addColorStop(0.5, `rgba(${color}, 0.02)`);
      coreGlow.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Tiny center point
      ctx.fillStyle = `rgba(${color}, 0.08)`;
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();

      // ─── 5. Outer fade ring (soft boundary) ──────────────────────
      const fadeRing = ctx.createRadialGradient(cx, cy, maxR * 0.8, cx, cy, maxR * 1.1);
      fadeRing.addColorStop(0, "rgba(0, 0, 0, 0)");
      fadeRing.addColorStop(1, "rgba(5, 5, 16, 0.6)");
      ctx.fillStyle = fadeRing;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 1.1, 0, Math.PI * 2);
      ctx.fill();

      frame.current = requestAnimationFrame(animate);
    };

    frame.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1]"
      aria-hidden="true"
    />
  );
}
