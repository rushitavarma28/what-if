/**
 * Original mismatched-letter title treatment inspired by shifting,
 * uneven logo lettering. No Marvel artwork, logo, or letterforms are
 * reproduced — this is built from standard system font stacks, with each
 * glyph offset, rotated, and scaled differently so the word looks
 * assembled rather than typeset.
 */
const LETTERS: { ch: string; font: string; weight: number; y: number; r: number; s: number; color: string; delay: string }[] = [
  { ch: 'W', font: 'Cinzel', weight: 900, y: 6, r: -2, s: 1.12, color: '#EFE7D7', delay: '0s' },
  { ch: 'H', font: 'Cinzel', weight: 400, y: -8, r: 1, s: 0.94, color: '#E07B2E', delay: '.7s' },
  { ch: 'A', font: 'Cinzel', weight: 700, y: 3, r: -1, s: 1.04, color: '#8FAE6B', delay: '1.3s' },
  { ch: 'T', font: 'Cinzel', weight: 900, y: -4, r: 2, s: 1.18, color: '#EFE7D7', delay: '.4s' },
  { ch: ' ', font: 'Cinzel', weight: 400, y: 0, r: 0, s: 1, color: '#EFE7D7', delay: '0s' },
  { ch: 'I', font: 'Cinzel', weight: 700, y: 8, r: -2, s: 0.88, color: '#8FAE6B', delay: '1.8s' },
  { ch: 'F', font: 'Cinzel', weight: 900, y: -6, r: 1, s: 1.08, color: '#E07B2E', delay: '1s' },
  { ch: '?', font: 'Cinzel', weight: 400, y: 4, r: 3, s: 1.22, color: '#E07B2E', delay: '2.2s' },
];

export default function LokiTitle({ className = '' }: { className?: string }) {
  return (
    <span className={className} role="img" aria-label="WHAT IF?" style={{ display: 'inline-block', lineHeight: 0.95 }}>
      {LETTERS.map((l, i) => (
        <span key={i} aria-hidden="true" style={{
          display: 'inline-block',
          fontFamily: l.font,
          fontWeight: l.weight,
          color: l.color,
          transform: `translateY(${l.y}px) rotate(${l.r}deg) scale(${l.s})`,
          margin: l.ch === ' ' ? '0 .18em' : undefined,
        }}><span className={`loki-letter metallic-letter ${l.color === '#E07B2E' ? 'metal-orange' : l.color === '#8FAE6B' ? 'metal-green' : 'metal-cream'}`} style={{ display: 'inline-block', animationDelay: l.delay }}>{l.ch === ' ' ? '\u00A0' : l.ch}</span></span>
      ))}
    </span>
  );
}
