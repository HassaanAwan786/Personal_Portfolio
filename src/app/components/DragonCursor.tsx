import { useEffect, useRef, useCallback } from "react";

const SEGMENT_COUNT = 60;
const SEGMENT_SPACING = 8;
const HEAD_SIZE = 22;

const C_START = { r: 0, g: 212, b: 255 };
const C_END = { r: 139, g: 92, b: 246 };

function lerp(a: typeof C_START, b: typeof C_END, t: number) {
  return { r: Math.round(a.r + (b.r - a.r) * t), g: Math.round(a.g + (b.g - a.g) * t), b: Math.round(a.b + (b.b - a.b) * t) };
}

interface Seg { x: number; y: number; angle: number; }

export function DragonCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segs = useRef<Seg[]>([]);
  const mouse = useRef({ x: -300, y: -300 });
  const frame = useRef(0);
  const time = useRef(0);

  const init = useCallback(() => {
    segs.current = Array.from({ length: SEGMENT_COUNT }, () => ({ x: -300, y: -300, angle: 0 }));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => { mouse.current = { x: e.clientX, y: e.clientY }; });
    init();

    const drawHead = (x: number, y: number, a: number, t: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);

      // Fiery aura
      const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, HEAD_SIZE * 3);
      aura.addColorStop(0, "rgba(0, 212, 255, 0.3)");
      aura.addColorStop(0.5, "rgba(0, 212, 255, 0.08)");
      aura.addColorStop(1, "rgba(0, 212, 255, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, HEAD_SIZE * 3, 0, Math.PI * 2); ctx.fill();

      // --- MAIN HEAD: angular, aggressive ---
      ctx.fillStyle = "rgba(0, 200, 240, 0.95)";
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.6, 0); // snout tip
      ctx.lineTo(HEAD_SIZE * 0.8, -HEAD_SIZE * 0.9);
      ctx.lineTo(-HEAD_SIZE * 0.3, -HEAD_SIZE * 1.1);
      ctx.lineTo(-HEAD_SIZE * 1.0, -HEAD_SIZE * 0.8);
      ctx.lineTo(-HEAD_SIZE * 1.2, 0);
      ctx.lineTo(-HEAD_SIZE * 1.0, HEAD_SIZE * 0.8);
      ctx.lineTo(-HEAD_SIZE * 0.3, HEAD_SIZE * 1.1);
      ctx.lineTo(HEAD_SIZE * 0.8, HEAD_SIZE * 0.9);
      ctx.closePath();
      ctx.fill();

      // Darker inner skull
      ctx.fillStyle = "rgba(5, 15, 30, 0.5)";
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.0, 0);
      ctx.lineTo(HEAD_SIZE * 0.3, -HEAD_SIZE * 0.55);
      ctx.lineTo(-HEAD_SIZE * 0.6, -HEAD_SIZE * 0.5);
      ctx.lineTo(-HEAD_SIZE * 0.8, 0);
      ctx.lineTo(-HEAD_SIZE * 0.6, HEAD_SIZE * 0.5);
      ctx.lineTo(HEAD_SIZE * 0.3, HEAD_SIZE * 0.55);
      ctx.closePath();
      ctx.fill();

      // Brow ridges
      ctx.strokeStyle = "rgba(0, 230, 255, 0.8)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 0.6, -HEAD_SIZE * 0.5);
      ctx.lineTo(HEAD_SIZE * 0.1, -HEAD_SIZE * 0.95);
      ctx.lineTo(-HEAD_SIZE * 0.4, -HEAD_SIZE * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 0.6, HEAD_SIZE * 0.5);
      ctx.lineTo(HEAD_SIZE * 0.1, HEAD_SIZE * 0.95);
      ctx.lineTo(-HEAD_SIZE * 0.4, HEAD_SIZE * 0.85);
      ctx.stroke();

      // --- FIERCE EYES: slanted, glowing ---
      const eyeX = HEAD_SIZE * 0.2, eyeYu = -HEAD_SIZE * 0.45, eyeYd = HEAD_SIZE * 0.45;
      // Eye glow
      const eg = ctx.createRadialGradient(eyeX, eyeYu, 0, eyeX, eyeYu, 10);
      eg.addColorStop(0, "rgba(255, 60, 60, 0.6)"); eg.addColorStop(1, "rgba(255, 60, 60, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(eyeX, eyeYu, 10, 0, Math.PI * 2); ctx.fill();
      const eg2 = ctx.createRadialGradient(eyeX, eyeYd, 0, eyeX, eyeYd, 10);
      eg2.addColorStop(0, "rgba(255, 60, 60, 0.6)"); eg2.addColorStop(1, "rgba(255, 60, 60, 0)");
      ctx.fillStyle = eg2;
      ctx.beginPath(); ctx.arc(eyeX, eyeYd, 10, 0, Math.PI * 2); ctx.fill();

      // Eye whites — slanted diamond
      ctx.fillStyle = "#ff3333";
      ctx.beginPath();
      ctx.moveTo(eyeX + 5, eyeYu);
      ctx.lineTo(eyeX, eyeYu - 3.5);
      ctx.lineTo(eyeX - 5, eyeYu);
      ctx.lineTo(eyeX, eyeYu + 3.5);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(eyeX + 5, eyeYd);
      ctx.lineTo(eyeX, eyeYd - 3.5);
      ctx.lineTo(eyeX - 5, eyeYd);
      ctx.lineTo(eyeX, eyeYd + 3.5);
      ctx.closePath(); ctx.fill();

      // Pupils — slit
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(eyeX + 1, eyeYu, 1.2, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(eyeX + 1, eyeYd, 1.2, 3, 0, 0, Math.PI * 2); ctx.fill();

      // --- JAWS / FANGS ---
      ctx.fillStyle = "rgba(220, 240, 255, 0.9)";
      // Upper fangs
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.2, -HEAD_SIZE * 0.15);
      ctx.lineTo(HEAD_SIZE * 1.7, -HEAD_SIZE * 0.05);
      ctx.lineTo(HEAD_SIZE * 1.2, HEAD_SIZE * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 0.9, -HEAD_SIZE * 0.4);
      ctx.lineTo(HEAD_SIZE * 1.3, -HEAD_SIZE * 0.55);
      ctx.lineTo(HEAD_SIZE * 0.95, -HEAD_SIZE * 0.2);
      ctx.closePath(); ctx.fill();
      // Lower fangs
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.2, HEAD_SIZE * 0.15);
      ctx.lineTo(HEAD_SIZE * 1.7, HEAD_SIZE * 0.05);
      ctx.lineTo(HEAD_SIZE * 1.2, -HEAD_SIZE * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 0.9, HEAD_SIZE * 0.4);
      ctx.lineTo(HEAD_SIZE * 1.3, HEAD_SIZE * 0.55);
      ctx.lineTo(HEAD_SIZE * 0.95, HEAD_SIZE * 0.2);
      ctx.closePath(); ctx.fill();

      // Jaw line
      ctx.strokeStyle = "rgba(0, 180, 220, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.5, 0);
      ctx.lineTo(HEAD_SIZE * 0.8, HEAD_SIZE * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.5, 0);
      ctx.lineTo(HEAD_SIZE * 0.8, -HEAD_SIZE * 0.85);
      ctx.stroke();

      // --- HORNS: curved, majestic ---
      ctx.strokeStyle = "rgba(0, 230, 255, 0.8)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-HEAD_SIZE * 0.2, -HEAD_SIZE * 0.9);
      ctx.quadraticCurveTo(-HEAD_SIZE * 1.5, -HEAD_SIZE * 2.0, -HEAD_SIZE * 0.6, -HEAD_SIZE * 3.0);
      ctx.stroke();
      // Horn tip detail
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-HEAD_SIZE * 0.6, -HEAD_SIZE * 3.0);
      ctx.lineTo(-HEAD_SIZE * 0.3, -HEAD_SIZE * 3.3);
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-HEAD_SIZE * 0.2, HEAD_SIZE * 0.9);
      ctx.quadraticCurveTo(-HEAD_SIZE * 1.5, HEAD_SIZE * 2.0, -HEAD_SIZE * 0.6, HEAD_SIZE * 3.0);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-HEAD_SIZE * 0.6, HEAD_SIZE * 3.0);
      ctx.lineTo(-HEAD_SIZE * 0.3, HEAD_SIZE * 3.3);
      ctx.stroke();

      // --- MANE: flowing tendrils behind head ---
      const mSway = Math.sin(t * 4) * 0.2;
      ctx.strokeStyle = "rgba(0, 200, 255, 0.35)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const spread = (i - 3) * HEAD_SIZE * 0.35;
        const sw = Math.sin(t * 5 + i * 0.8) * 8;
        ctx.beginPath();
        ctx.moveTo(-HEAD_SIZE * 0.8, spread * 0.6);
        ctx.quadraticCurveTo(
          -HEAD_SIZE * 2.2, spread + sw + mSway * 15,
          -HEAD_SIZE * 3.0 - i * 2, spread * 1.3 + sw * 1.5
        );
        ctx.stroke();
      }

      // --- WHISKERS: long, wispy ---
      ctx.strokeStyle = "rgba(0, 212, 255, 0.5)";
      ctx.lineWidth = 1.5;
      const ws = Math.sin(t * 3) * 12;
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.1, -HEAD_SIZE * 0.25);
      ctx.bezierCurveTo(HEAD_SIZE * 2, -HEAD_SIZE * 0.6 + ws, HEAD_SIZE * 3, -HEAD_SIZE * 0.3 + ws, HEAD_SIZE * 3.5, -HEAD_SIZE * 1.0 + ws);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(HEAD_SIZE * 1.1, HEAD_SIZE * 0.25);
      ctx.bezierCurveTo(HEAD_SIZE * 2, HEAD_SIZE * 0.6 - ws, HEAD_SIZE * 3, HEAD_SIZE * 0.3 - ws, HEAD_SIZE * 3.5, HEAD_SIZE * 1.0 - ws);
      ctx.stroke();

      // Nostril / snout detail
      ctx.fillStyle = "rgba(0, 180, 220, 0.7)";
      ctx.beginPath(); ctx.arc(HEAD_SIZE * 1.2, -HEAD_SIZE * 0.15, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(HEAD_SIZE * 1.2, HEAD_SIZE * 0.15, 2, 0, Math.PI * 2); ctx.fill();

      // Fire breath particles
      const breathIntensity = (Math.sin(t * 6) + 1) * 0.5;
      for (let i = 0; i < 4; i++) {
        const bx = HEAD_SIZE * 1.8 + i * 8 + Math.sin(t * 10 + i) * 4;
        const by = Math.sin(t * 8 + i * 2) * (3 + i * 2);
        const bs = (4 - i) * 1.5 * breathIntensity;
        const ba = breathIntensity * (0.6 - i * 0.12);
        ctx.fillStyle = i < 2 ? `rgba(0, 220, 255, ${ba})` : `rgba(139, 92, 246, ${ba * 0.7})`;
        ctx.beginPath(); ctx.arc(bx, by, bs, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();
    };

    const drawBody = (seg: Seg, i: number, t: number) => {
      const frac = i / SEGMENT_COUNT;
      const c = lerp(C_START, C_END, frac);
      const alpha = 1 - frac * 0.65;
      const pulseScale = 0.8 + 0.12 * Math.sin(t * 5 + i * 0.5);
      const baseR = HEAD_SIZE * (1 - frac * 0.55) * pulseScale;

      // Segment glow
      if (i % 4 === 0) {
        const sg = ctx.createRadialGradient(seg.x, seg.y, 0, seg.x, seg.y, baseR * 3.5);
        sg.addColorStop(0, `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha * 0.1})`);
        sg.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0)`);
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(seg.x, seg.y, baseR * 3.5, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      ctx.translate(seg.x, seg.y);
      ctx.rotate(seg.angle);

      // Outer body — angular hexagonal cross-section
      ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha * 0.9})`;
      ctx.beginPath();
      ctx.moveTo(baseR * 1.1, 0);
      ctx.lineTo(baseR * 0.6, -baseR * 0.85);
      ctx.lineTo(-baseR * 0.6, -baseR * 0.9);
      ctx.lineTo(-baseR * 1.1, 0);
      ctx.lineTo(-baseR * 0.6, baseR * 0.9);
      ctx.lineTo(baseR * 0.6, baseR * 0.85);
      ctx.closePath();
      ctx.fill();

      // Scale armor pattern
      if (i % 2 === 0 && i < SEGMENT_COUNT - 6) {
        ctx.fillStyle = `rgba(5, 10, 20, ${alpha * 0.35})`;
        ctx.beginPath();
        ctx.moveTo(baseR * 0.5, -baseR * 0.3);
        ctx.lineTo(0, -baseR * 0.65);
        ctx.lineTo(-baseR * 0.5, -baseR * 0.3);
        ctx.lineTo(-baseR * 0.3, 0);
        ctx.lineTo(-baseR * 0.5, baseR * 0.3);
        ctx.lineTo(0, baseR * 0.65);
        ctx.lineTo(baseR * 0.5, baseR * 0.3);
        ctx.lineTo(baseR * 0.3, 0);
        ctx.closePath();
        ctx.fill();
      }

      // Dorsal spine ridge
      if (i % 3 === 0 && i < SEGMENT_COUNT - 8) {
        const spH = baseR * (1.5 + 0.4 * Math.sin(t * 6 + i * 0.6));
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha * 0.6})`;
        // Top spine
        ctx.beginPath();
        ctx.moveTo(baseR * 0.15, -baseR * 0.8);
        ctx.lineTo(-baseR * 0.3, -spH);
        ctx.lineTo(-baseR * 0.5, -baseR * 0.75);
        ctx.closePath(); ctx.fill();
        // Bottom spine
        ctx.beginPath();
        ctx.moveTo(baseR * 0.15, baseR * 0.8);
        ctx.lineTo(-baseR * 0.3, spH);
        ctx.lineTo(-baseR * 0.5, baseR * 0.75);
        ctx.closePath(); ctx.fill();
      }

      // Belly highlight
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * 0.35, baseR * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs with claws
      if ((i === 10 || i === 32) && i < SEGMENT_COUNT - 5) {
        const lSway = Math.sin(t * 7 + i) * 6;
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha * 0.7})`;
        ctx.lineWidth = 2.5; ctx.lineCap = "round";

        // Upper leg
        ctx.beginPath();
        ctx.moveTo(0, -baseR * 0.8);
        ctx.quadraticCurveTo(-baseR * 1.5, -baseR * 2.2 + lSway, -baseR * 0.4, -baseR * 3.2);
        ctx.stroke();
        // 3 Claws
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, -baseR * 3.2); ctx.lineTo(-baseR * 0.1, -baseR * 3.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, -baseR * 3.2); ctx.lineTo(-baseR * 0.5, -baseR * 3.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, -baseR * 3.2); ctx.lineTo(-baseR * 0.9, -baseR * 3.5); ctx.stroke();

        // Lower leg
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, baseR * 0.8);
        ctx.quadraticCurveTo(-baseR * 1.5, baseR * 2.2 - lSway, -baseR * 0.4, baseR * 3.2);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, baseR * 3.2); ctx.lineTo(-baseR * 0.1, baseR * 3.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, baseR * 3.2); ctx.lineTo(-baseR * 0.5, baseR * 3.7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-baseR * 0.4, baseR * 3.2); ctx.lineTo(-baseR * 0.9, baseR * 3.5); ctx.stroke();
      }

      ctx.restore();
    };

    const drawTail = (seg: Seg, t: number) => {
      ctx.save();
      ctx.translate(seg.x, seg.y);
      ctx.rotate(seg.angle);

      // Flared tail fin
      const ts = Math.sin(t * 6);
      ctx.fillStyle = "rgba(139, 92, 246, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-15, -12 + ts * 6, -30, -18 + ts * 10);
      ctx.quadraticCurveTo(-20, 0, -30, 18 - ts * 10);
      ctx.quadraticCurveTo(-15, 12 - ts * 6, 0, 0);
      ctx.closePath(); ctx.fill();

      // Sharp tail tendrils
      ctx.strokeStyle = "rgba(139, 92, 246, 0.5)";
      ctx.lineWidth = 2; ctx.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const spread = (i - 2) * 6 + ts * 5;
        ctx.beginPath();
        ctx.moveTo(-5, spread * 0.3);
        ctx.quadraticCurveTo(-18, spread, -28 - i * 3, spread * 2);
        ctx.stroke();
      }

      ctx.restore();
    };

    const animate = () => {
      time.current += 0.016;
      const t = time.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const s = segs.current;
      const head = s[0];
      const dx = mouse.current.x - head.x;
      const dy = mouse.current.y - head.y;
      head.x += dx * 0.14;
      head.y += dy * 0.14;
      head.angle = Math.atan2(dy, dx);

      for (let i = 1; i < SEGMENT_COUNT; i++) {
        const prev = s[i - 1], curr = s[i];
        const ddx = prev.x - curr.x, ddy = prev.y - curr.y;
        const angle = Math.atan2(ddy, ddx);
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist > SEGMENT_SPACING) {
          curr.x = prev.x - Math.cos(angle) * SEGMENT_SPACING;
          curr.y = prev.y - Math.sin(angle) * SEGMENT_SPACING;
        }
        curr.angle = angle;
      }

      drawTail(s[SEGMENT_COUNT - 1], t);
      for (let i = SEGMENT_COUNT - 1; i >= 1; i--) drawBody(s[i], i, t);
      drawHead(head.x, head.y, head.angle, t);

      frame.current = requestAnimationFrame(animate);
    };

    frame.current = requestAnimationFrame(animate);
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(frame.current); };
  }, [init]);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[99] hidden md:block" style={{ opacity: 0.9 }} />;
}
