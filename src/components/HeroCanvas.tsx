import { useEffect, useRef } from 'react';

/** Original procedural golden branching timeline — no external assets. */
export default function HeroCanvas({ theme = 'archival' }: { theme?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0; let w = 0, h = 0; let t = 0;
    const resize = () => { const r = canvas.parentElement!.getBoundingClientRect(); w = canvas.width = Math.max(300, r.width); h = canvas.height = Math.max(300, r.height); };
    resize(); window.addEventListener('resize', resize);

    type Pt = { x: number; y: number };
    const branches: Pt[][] = [];
    const build = () => {
      branches.length = 0;
      const root: Pt[] = [];
      for (let x = 0; x <= w; x += 18) root.push({ x, y: h * .58 + Math.sin(x * .008) * 26 });
      branches.push(root);
      const forks = [0.22, 0.42, 0.58, 0.74];
      forks.forEach((f, i) => {
        const sx = w * f; const dir = i % 2 ? 1 : -1;
        const line: Pt[] = [{ x: sx, y: h * .58 + Math.sin(sx * .008) * 26 }];
        for (let s = 0; s < 26; s++) line.push({ x: sx + s * 16, y: line[0].y + dir * s * (4 + i * 2) + Math.sin(s * .7) * 3 });
        branches.push(line);
        const sub: Pt[] = [{ x: line[12].x, y: line[12].y }];
        for (let s = 0; s < 16; s++) sub.push({ x: sub[0].x + s * 14, y: sub[0].y - dir * s * 5 });
        branches.push(sub);
      });
    };
    build();

    const pColors = ['143,174,107','185,210,154','159,200,232','90,120,180','143,174,107'];
    const particles = Array.from({ length: theme === 'cosmic' ? 80 : 42 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.8 + .4, v: Math.random() * .12 + .03, c: pColors[i % pColors.length] }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // distant architectural columns
      ctx.save();
      for (let i = 0; i < 9; i++) {
        const x = (i / 8) * w + Math.sin(t * .0002 + i) * 6;
        const grad = ctx.createLinearGradient(x, 0, x, h);
        grad.addColorStop(0, 'rgba(169,188,140,0)'); grad.addColorStop(.5, 'rgba(143,174,107,0.16)'); grad.addColorStop(1, 'rgba(169,188,140,0)');
        ctx.fillStyle = grad; ctx.fillRect(x, 0, 10, h);
      }
      ctx.restore();
      // horizon glow
      const hg = ctx.createRadialGradient(w * .5, h * .58, 10, w * .5, h * .58, w * .6);
      hg.addColorStop(0, 'rgba(224,123,46,0.20)'); hg.addColorStop(1, 'rgba(23,22,20,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, w, h);
      // branches
      branches.forEach((line, li) => {
        ctx.beginPath();
        line.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = li === 0 ? 'rgba(143,174,107,0.95)' : 'rgba(224,123,46,0.6)';
        ctx.lineWidth = li === 0 ? 2.4 : 1.2;
        ctx.shadowColor = 'rgba(143,174,107,.8)'; ctx.shadowBlur = li === 0 ? 5 : 2;
        ctx.stroke(); ctx.shadowBlur = 0;
        // travelling pulse
        if (!reduced) {
          const idx = Math.floor(((t * .00035 + li * .23) % 1) * (line.length - 1));
          const p = line[Math.max(0, idx)]; if (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#F3A65A'; ctx.fill(); }
        }
        // nodes
        line.forEach((p, i) => { if (i % 7 === 0) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(143,174,107,.9)'; ctx.fill(); } });
      });
      // particles
      particles.forEach(p => {
        p.y -= p.v / h * 60 * .016; if (p.y < 0) { p.y = 1; p.x = Math.random(); }
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},0.6)`; ctx.fill();
      });
      if (theme === 'cosmic') {
        ctx.beginPath(); ctx.arc(w * .82, h * .2, 34, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(169,188,140,.5)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(w * .82, h * .2, 52, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(143,174,107,.25)'; ctx.stroke();
      }
      if (theme === 'nature') {
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(w * (.1 + i * .16), h * .86, 30 + i * 6, Math.PI, 0); ctx.strokeStyle = 'rgba(169,188,140,.18)'; ctx.stroke(); }
      }
      t += 16;
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [theme]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
