import { useEffect, useRef } from 'react';

/**
 * Global starfield + stardust for the whole app.
 * Mostly green starlight, with hints of light blue and deep blue.
 * Twinkle is slow and faint by design; reduced-motion draws one still frame.
 */
const COLORS = [
  '143,174,107', // temporal green
  '185,210,154', // pale green
  '159,200,232', // light blue
  '143,174,107',
  '185,210,154',
  '90,120,180', // dark blue
  '159,200,232',
  '239,231,215', // rare cream
];

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let w = 0, h = 0, t = Math.random() * 10000;

    type Star = { x: number; y: number; r: number; c: string; p: number; s: number; sparkle: boolean };
    let stars: Star[] = [];
    const seed = () => {
      const count = Math.min(200, Math.floor((w * h) / 9000));
      stars = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.4,
        c: COLORS[i % COLORS.length],
        p: Math.random() * Math.PI * 2,
        s: 0.15 + Math.random() * 0.35, // slow twinkle
        sparkle: i % 14 === 0,
      }));
    };
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; seed(); };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        const tw = 0.45 + 0.35 * Math.sin(t * 0.001 * st.s + st.p);
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${st.c},${tw.toFixed(3)})`;
        ctx.fill();
        if (st.sparkle) {
          const len = st.r * 5;
          ctx.strokeStyle = `rgba(${st.c},${(tw * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(st.x - len, st.y); ctx.lineTo(st.x + len, st.y);
          ctx.moveTo(st.x, st.y - len); ctx.lineTo(st.x, st.y + len);
          ctx.stroke();
        }
      }
      // faint stardust wash: green at top-left, deep blue at bottom-right
      const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * 0.7);
      g1.addColorStop(0, 'rgba(143,174,107,0.05)'); g1.addColorStop(1, 'rgba(143,174,107,0)');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(w, h, 0, w, h, Math.max(w, h) * 0.7);
      g2.addColorStop(0, 'rgba(58,90,140,0.10)'); g2.addColorStop(1, 'rgba(58,90,140,0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
      t += 16;
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }} />;
}
