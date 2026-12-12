import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-linked parallax band used at the top of every sub-view.
 * Three depth layers move at different rates (deep background, mid
 * architectural slits, foreground title). Motion is small and respects
 * prefers-reduced-motion, so sections stay calm and usable.
 */
export default function ParallaxBand({ kicker, title, ghost, accent = '#E07B2E' }: { kicker: string; title: string; ghost: string; accent?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yDeep = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 26, reduced ? 0 : -26]);
  const yMid = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 14, reduced ? 0 : -14]);
  const yText = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : -10, reduced ? 0 : 10]);
  const yGhost = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 34, reduced ? 0 : -34]);

  return (
    <div ref={ref} className="relative mb-8 overflow-hidden" style={{ height: 168, border: '1px solid rgba(169,188,140,.25)', background: '#101812' }} aria-hidden="false">
      {/* Layer 1 — deep environment */}
      <motion.div style={{ y: yDeep }} className="absolute inset-0">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(115deg,#0E1710 0%,#1A2A18 48%,#2A1A0E 100%)' }} />
        <div className="absolute rounded-full" style={{ width: 340, height: 340, right: '-60px', top: -150, background: 'radial-gradient(circle, rgba(224,123,46,.28), transparent 65%)' }} />
        <div className="absolute rounded-full" style={{ width: 300, height: 300, left: '-70px', bottom: -170, background: 'radial-gradient(circle, rgba(143,174,107,.26), transparent 65%)' }} />
        <div className="absolute rounded-full" style={{ width: 260, height: 260, right: '18%', top: -170, background: 'radial-gradient(circle, rgba(159,200,232,.20), transparent 65%)' }} />
        <div className="absolute rounded-full" style={{ width: 320, height: 320, left: '30%', bottom: -220, background: 'radial-gradient(circle, rgba(58,90,140,.30), transparent 65%)' }} />
      </motion.div>
      {/* Layer 2 — architectural slits + metallic rail */}
      <motion.div style={{ y: yMid }} className="absolute inset-0">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="absolute top-0 h-full" style={{ left: `${8 + i * 12}%`, width: 14, background: 'linear-gradient(180deg,transparent,rgba(169,188,140,.14),transparent)' }} />
        ))}
        <div className="absolute left-0 right-0" style={{ bottom: 22, height: 2, background: 'linear-gradient(90deg,transparent,#8FAE6B 25%,#E07B2E 55%,#EFE7D7 78%,transparent)' }} />
        <div className="absolute left-0 right-0" style={{ top: 22, height: 1, background: 'linear-gradient(90deg,transparent,rgba(224,123,46,.7),rgba(143,174,107,.7),transparent)' }} />
      </motion.div>
      {/* Ghost word — furthest foreground drift, low opacity */}
      <motion.div style={{ y: yGhost }} className="pointer-events-none absolute inset-0 flex items-center justify-end pr-4">
        <span className="display font-bold" style={{ fontSize: 'clamp(2.6rem,7vw,5.2rem)', color: 'transparent', WebkitTextStroke: '1px rgba(239,231,215,.22)', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{ghost}</span>
      </motion.div>
      {/* Layer 3 — foreground heading */}
      <motion.div style={{ y: yText }} className="relative z-10 flex h-full flex-col justify-center px-6">
        <p className="smallcaps" style={{ color: accent }}>{kicker}</p>
        <p className="metallic-sheen display mt-1 text-3xl font-bold md:text-4xl">{title}</p>
      </motion.div>
    </div>
  );
}
