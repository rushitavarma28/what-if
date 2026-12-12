import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { AppState, Scenario, Timeline, SimEvent } from './lib/types';
import { buildScenario, branchFrom, loadState, saveState, fmtYear, uid } from './lib/sim';
import HeroCanvas from './components/HeroCanvas';
import MultiverseMap from './components/MultiverseMap';
import LokiTitle from './components/LokiTitle';
import ParallaxBand from './components/ParallaxBand';
import Starfield from './components/Starfield';

type View = 'HOME' | 'CREATE' | 'CONSOLE' | 'COMPARE' | 'REGISTRY' | 'ARCHIVES' | 'SETTINGS' | 'MAP';
const CATEGORIES = ['ALTERNATE HISTORY','SCIENCE AND DISCOVERY','TECHNOLOGY AND AI','HUMAN CIVILIZATION','SPACE AND THE UNIVERSE','ENVIRONMENT AND CLIMATE','ECONOMICS AND SOCIETY','PERSONAL HYPOTHETICALS','FICTIONAL UNIVERSES','CUSTOM SCENARIOS'];
const SUGGESTIONS = [
  'What if the internet had been invented in 1850?',
  'What if dinosaurs had never gone extinct?',
  'What if the Roman Empire had survived?',
  'What if electricity disappeared worldwide tomorrow?',
  'What if humans colonized Mars in the 1960s?',
  'What if humans discovered extraterrestrial life tomorrow?',
  'What if I had taken the other job offer?',
  'What if artificial intelligence had emerged during the Industrial Revolution?',
];
const seedPrompts = [SUGGESTIONS[0], SUGGESTIONS[1], SUGGESTIONS[2]];

export default function App() {
  const [view, setView] = useState<View>('HOME');
  const [state, setState] = useState<AppState | null>(null);
  const [seedError, setSeedError] = useState('');
  const [activeTlId, setActiveTlId] = useState('');
  const [activeEvId, setActiveEvId] = useState('');
  const [compareA, setCompareA] = useState(''); const [compareB, setCompareB] = useState('');
  const [toast, setToast] = useState('');
  const [saveWarn, setSaveWarn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = loadState();
      if (loaded && loaded.scenarios.length) { if (!cancelled) { setState(loaded); setActiveTlId(loaded.timelines[0]?.id ?? ''); } return; }
      try {
        const scenarios: Scenario[] = []; const timelines: Timeline[] = []; let seq = 1;
        for (const p of seedPrompts) {
          const r = await buildScenario(p, '', undefined, seq); seq += r.timelines.length;
          scenarios.push(r.scenario); timelines.push(...r.timelines);
        }
        const s: AppState = { scenarios, timelines, seq, user: 'Archivist' };
        if (!cancelled) { setState(s); setActiveTlId(timelines[0]?.id ?? ''); if (!saveState(s)) setSaveWarn(true); }
      } catch (e: any) { if (!cancelled) setSeedError(`Could not build sample timelines (${e?.message ?? 'unknown error'}). You can still create your own scenario.`); }
    })();
    return () => { cancelled = true; };
  }, []);

  const persist = (next: AppState) => { setState(next); setSaveWarn(!saveState(next)); };
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };
  const scenarioOf = (tl?: Timeline) => state?.scenarios.find(s => s.id === tl?.scenarioId);
  const activeTl = state?.timelines.find(t => t.id === activeTlId);
  const activeEv = activeTl?.events.find(e => e.id === activeEvId);

  const nav = (v: View) => { setView(v); window.scrollTo({ top: 0 }); };

  const createTimeline = async (prompt: string, title: string) => {
    if (!state) return null;
    const r = await buildScenario(prompt, title, undefined, state.seq);
    const next: AppState = { ...state, scenarios: [r.scenario, ...state.scenarios], timelines: [...r.timelines, ...state.timelines], seq: state.seq + r.timelines.length };
    persist(next); setActiveTlId(r.scenario.timelineIds[0] ?? r.timelines[0]?.id ?? '');
    return r;
  };

  const doBranch = (parent: Timeline, from: SimEvent, name: string, note: string) => {
    if (!state) return;
    const child = branchFrom(parent, from, name, note, state.seq);
    persist({ ...state, timelines: [child, ...state.timelines], seq: state.seq + 1 });
    setActiveTlId(child.id); setActiveEvId(child.divergenceEventId ?? '');
    showToast(`Branched ${parent.code} → ${child.code}. The original timeline is unchanged.`);
    nav('CONSOLE');
  };

  return (
    <div className="min-h-screen" style={{ background: '#121A14' }}>
      <Starfield />
      <header className="sticky top-0 z-40 border-b hairline" style={{ background: 'rgba(23,22,20,.92)', backdropFilter: 'blur(6px)' }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <button onClick={() => nav('HOME')} className="text-left">
            <div className="display metallic-sheen text-2xl font-bold tracking-wide">WHAT IF?</div>
            <div className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>Temporal Scenario Simulator</div>
          </button>
          <nav className="ml-auto flex flex-wrap gap-1" aria-label="Primary">
            {(['HOME','CREATE','CONSOLE','MAP','COMPARE','REGISTRY','ARCHIVES','SETTINGS'] as View[]).map(v => (
              <button key={v} onClick={() => nav(v)} className="px-3 py-2 text-xs tracking-widest" style={{ color: view === v ? '#8FAE6B' : '#A9BC8C', borderBottom: view === v ? '2px solid #C85A1E' : '2px solid transparent' }}>
                {v === 'MAP' ? 'MULTIVERSE MAP' : v}
              </button>
            ))}
          </nav>
          <span className="hidden text-xs md:inline" style={{ color: '#A9BC8C' }}>{state ? `${state.scenarios.length} scenarios · ${state.timelines.length} timelines` : 'Loading archive…'}</span>
        </div>
        {saveWarn && <div className="px-4 py-2 text-center text-xs" style={{ background: '#C85A1E', color: '#EFE7D7' }}>⚠ Saving failed — browser storage is unavailable or full. Your timelines are NOT persisted. Export them from Settings before leaving.</div>}
      </header>

      {toast && <div className="fixed bottom-5 right-5 z-50 px-4 py-3 text-sm" style={{ background: '#1d261e', border: '1px solid #E07B2E', color: '#EFE7D7' }}>{toast}</div>}

      <main className="relative" style={{ zIndex: 1 }}>
        {view === 'HOME' && <Home onExplore={() => nav('CREATE')} onCreate={() => nav('CREATE')} onOpen={(tlId: string) => { setActiveTlId(tlId); nav('CONSOLE'); }} state={state} />}
        {view === 'CREATE' && <CreateView onCreate={createTimeline} onDone={(tlId: string) => { setActiveTlId(tlId); nav('CONSOLE'); }} state={state} />}
        {view === 'CONSOLE' && state && <Console state={state} activeTl={activeTl} activeEv={activeEv} setActiveTlId={(id: string) => { setActiveTlId(id); setActiveEvId(''); }} setActiveEvId={setActiveEvId} onBranch={doBranch} persist={persist} goCompare={(a: string, b: string) => { setCompareA(a); setCompareB(b); nav('COMPARE'); }} scenarioOf={scenarioOf} />}
        {view === 'MAP' && state && <MapView state={state} activeTlId={activeTlId} activeEvId={activeEvId} onSelect={(tlId: string, evId: string) => { setActiveTlId(tlId); setActiveEvId(evId); }} onOpenConsole={() => nav('CONSOLE')} />}
        {view === 'COMPARE' && state && <CompareView state={state} a={compareA} b={compareB} setA={setCompareA} setB={setCompareB} />}
        {view === 'REGISTRY' && state && <Registry state={state} onOpen={(tlId: string) => { setActiveTlId(tlId); nav('CONSOLE'); }} />}
        {view === 'ARCHIVES' && state && <Archives state={state} persist={persist} onOpen={(tlId: string) => { setActiveTlId(tlId); setActiveEvId(''); nav('CONSOLE'); }} showToast={showToast} />}
        {view === 'SETTINGS' && state && <Settings state={state} persist={persist} showToast={showToast} seedError={seedError} />}
        {view !== 'HOME' && !state && <p className="p-10 text-center" style={{ color: '#A9BC8C' }}>Opening the archive…</p>}
      </main>
      <footer className="relative border-t hairline px-4 py-8 text-center text-xs" style={{ zIndex: 1, color: '#65513B' }}>
        WHAT IF? — Every choice creates a possibility. Documented facts are sourced; everything else is labelled speculation.
      </footer>
    </div>
  );
}

/* ---------------- HOME / LANDING with parallax ---------------- */
function Home({ onExplore, onCreate, onOpen, state }: { onExplore: () => void; onCreate: () => void; onOpen: (id: string) => void; state: AppState | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yBg = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 120]);
  const yMid = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 60]);
  const yFg = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -50]);
  const opacity = useTransform(scrollYProgress, [0, .8], [1, .25]);

  return (
    <div ref={ref}>
      {/* HERO — 5 parallax layers */}
      <section className="grain relative overflow-hidden" style={{ minHeight: '92vh' }}>
        <motion.div style={{ y: yBg }} className="absolute inset-0">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#0E1710 0%,#1B2A1A 55%,#121A14 100%)' }} />
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="absolute top-0 h-full" style={{ left: `${6 + i * 14}%`, width: 26, background: 'linear-gradient(180deg,transparent,rgba(169,188,140,.10),transparent)' }} />
          ))}
        </motion.div>
        <motion.div style={{ y: yMid }} className="absolute inset-0"><HeroCanvas /></motion.div>
        <motion.div style={{ y: yFg, opacity }} className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 pt-28 pb-20 text-center">
          <p className="smallcaps" style={{ color: '#E07B2E' }}>Temporal Research Facility · Archive Open</p>
          <h1 className="mt-6" style={{ fontSize: 'clamp(3.2rem,11vw,8.5rem)' }}><LokiTitle /></h1>
          <p className="display mt-4 text-2xl italic" style={{ color: '#A9BC8C' }}>Explore the realities that could have been.</p>
          <p className="mt-4 max-w-xl" style={{ color: '#A9BC8C' }}>One event. Infinite possibilities. Establish what actually happened, find the exact point where it could have differed, and walk the branches — with facts and speculation never confused.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <button onClick={onExplore} className="btn-gold px-7 py-3 tracking-widest text-sm">EXPLORE THE MULTIVERSE →</button>
            <button onClick={onCreate} className="btn-ghost px-7 py-3 tracking-widest text-sm">CREATE A TIMELINE</button>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-xs" style={{ color: '#A9BC8C' }}>
            <span><strong style={{ color: '#8FAE6B' }}>Green</strong> = documented &amp; sourced</span>
            <span><strong style={{ color: '#E07B2E' }}>Bright orange</strong> = divergence point</span>
            <span><strong style={{ color: '#E07B2E' }}>Orange</strong> = hypothetical outcome</span>
          </div>
        </motion.div>
      </section>

      {/* How it works — editorial, not card grid */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="smallcaps" style={{ color: '#E07B2E' }}>The method</p>
        <h2 className="display mt-3 text-4xl" style={{ color: '#EFE7D7' }}>History first. Then the fork.</h2>
        <div className="mt-10 space-y-0">
          {[
            ['01', 'Research the real record', 'For any question touching the past, the engine first assembles a documented baseline — dated events with openable sources — and states what it does not cover.'],
            ['02', 'Fix the divergence point', 'One exact moment where the world could have gone another way. Everything before it is preserved untouched.'],
            ['03', 'Branch, with assumptions showing', 'Three causal branches per scenario, each with named assumptions and honest uncertainty. Branch again from any event in the Temporal Console.'],
          ].map(([n, t, d]) => (
            <div key={n} className="flex flex-col gap-2 border-t hairline py-7 md:flex-row md:gap-10">
              <span className="display text-4xl" style={{ color: '#65513B' }}>{n}</span>
              <div><h3 className="display text-2xl" style={{ color: '#EFE7D7' }}>{t}</h3><p className="mt-2 max-w-2xl" style={{ color: '#A9BC8C' }}>{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Sample timelines from the archive */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <p className="smallcaps" style={{ color: '#E07B2E' }}>From the archive {state ? `· ${state.timelines.length} timelines` : ''}</p>
        <h2 className="display mt-3 text-4xl" style={{ color: '#EFE7D7' }}>Open a possibility</h2>
        {!state && <p className="mt-6" style={{ color: '#A9BC8C' }}>Building sample timelines…</p>}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(state?.scenarios ?? []).slice(0, 3).map(s => (
            <button key={s.id} onClick={() => s.timelineIds[0] && onOpen(s.timelineIds[0])} className="panel p-5 text-left" style={{ borderTop: '3px solid var(--accent2)' }}>
              <div className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>{s.category} · {s.researchMode}</div>
              <div className="display mt-2 text-xl leading-snug" style={{ color: '#EFE7D7' }}>{s.title}</div>
              <div className="mt-3 text-sm" style={{ color: '#A9BC8C' }}>{s.baseline.length} documented events · {s.timelineIds.length} branches · {s.sources.length} sources</div>
              <div className="mt-3 text-xs tracking-widest" style={{ color: '#8FAE6B' }}>ENTER TIMELINE →</div>
            </button>
          ))}
        </div>
        {state && state.scenarios.length === 0 && <p className="mt-6" style={{ color: '#A9BC8C' }}>No timelines yet — create your first in the scenario engine.</p>}
      </section>
    </div>
  );
}

/* ---------------- CREATE ---------------- */
function CreateView({ onCreate, onDone, state }: { onCreate: (p: string, t: string) => Promise<any>; onDone: (tlId: string) => void; state: AppState | null }) {
  const [prompt, setPrompt] = useState('What if the internet had been invented 100 years earlier?');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [cat, setCat] = useState('');

  const run = async (p: string) => {
    setError(''); setResult(null); setBusy(true); setStep(0);
    const steps = [1, 2, 3]; const timers: any[] = [];
    steps.forEach((s, i) => timers.push(setTimeout(() => setStep(s), 350 * (i + 1))));
    try {
      const r = await onCreate(p, '');
      timers.forEach(clearTimeout); setStep(4); setResult(r); setCat(r.scenario.category);
    } catch (e: any) { setError(`Generation failed: ${e?.message ?? 'unknown error'}. Check your connection and try again — nothing was saved.`); }
    setBusy(false);
  };

  const stepLabels = ['Classifying the question', 'Researching documented history (Wikipedia API)', 'Building the baseline & coverage check', 'Fixing the divergence point', 'Generating branches'];
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <ParallaxBand kicker="Scenario Creation Engine" title="WHAT IF…?" ghost="CREATE" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Scenario Creation Engine</p>
      <h1 className="display mt-3 text-5xl" style={{ color: '#EFE7D7' }}>WHAT IF<span style={{ color: '#E07B2E' }}>…?</span></h1>
      <p className="mt-3 max-w-2xl" style={{ color: '#A9BC8C' }}>Ask about history, science, technology, a personal decision, or invent a universe. The engine researches first, labels speculation always. {state ? `${state.timelines.length} timelines already in your archive.` : ''}</p>

      <label className="smallcaps mt-10 block" style={{ color: '#A9BC8C' }} htmlFor="prompt">Your question</label>
      <div className="mt-2 flex flex-col gap-3 md:flex-row">
        <input id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="What if the internet had been invented 100 years earlier?" className="flex-1 border hairline px-4 py-3 text-lg" style={{ background: '#1d261e', color: '#EFE7D7' }} onKeyDown={e => e.key === 'Enter' && prompt.trim() && run(prompt)} />
        <button disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="btn-gold px-7 py-3 tracking-widest disabled:opacity-40">{busy ? 'RESEARCHING…' : 'CREATE TIMELINE'}</button>
      </div>
      {error && <p className="mt-4 px-4 py-3 text-sm" style={{ background: '#33200f', border: '1px solid #C85A1E' }} role="alert">{error}</p>}

      {busy && (
        <div className="panel mt-8 p-5" role="status" aria-live="polite">
          {stepLabels.map((l, i) => <p key={l} className="py-1 text-sm" style={{ color: i <= step ? '#8FAE6B' : '#65513B' }}>{i < step ? '◆' : '◇'} {l}</p>)}
          <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>These steps run for real — the middle one queries the Wikipedia API. If it cannot be reached, the curated knowledge base is used and labelled.</p>
        </div>
      )}

      {result && (
        <div className="mt-10">
          <p className="smallcaps" style={{ color: '#E07B2E' }}>Research report · {result.scenario.category}{cat === result.scenario.category ? '' : ''}</p>
          <div className="panel mt-3 p-5">
            <div className="grid gap-6 md:grid-cols-3">
              <div><div className="smallcaps" style={{ color: '#A9BC8C', fontSize: 9 }}>Period</div><p className="mt-1" style={{ color: '#EFE7D7' }}>{result.scenario.periodLabel}</p></div>
              <div><div className="smallcaps" style={{ color: '#A9BC8C', fontSize: 9 }}>Region</div><p className="mt-1" style={{ color: '#EFE7D7' }}>{result.scenario.region}</p></div>
              <div><div className="smallcaps" style={{ color: '#A9BC8C', fontSize: 9 }}>Research mode</div><p className="mt-1" style={{ color: '#EFE7D7' }}>{result.scenario.researchMode}{result.liveOk ? ` · ${result.liveHits.length} live articles` : ' (live query unavailable)'}</p></div>
            </div>
            <p className="mt-4 text-sm" style={{ color: '#A9BC8C' }}><strong style={{ color: '#EFE7D7' }}>Coverage:</strong> {result.scenario.coverageNote}</p>
            <ul className="mt-2 list-disc pl-5 text-sm" style={{ color: '#A9BC8C' }}>{result.scenario.gaps.map((g: string) => <li key={g}>{g}</li>)}</ul>
            <p className="mt-3 text-sm" style={{ color: '#A9BC8C' }}><strong style={{ color: '#EFE7D7' }}>Documented baseline:</strong> {result.scenario.baseline.length} events · <strong style={{ color: '#EFE7D7' }}>Sources:</strong> {result.scenario.sources.length} (openable in the Console)</p>
            <button onClick={() => onDone(result.scenario.timelineIds[0])} className="btn-gold mt-5 px-6 py-3 tracking-widest text-sm">ENTER THE PRIME TIMELINE →</button>
          </div>
        </div>
      )}

      <h2 className="display mt-14 text-3xl" style={{ color: '#EFE7D7' }}>Begin with a door already open</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map(s => (
          <button key={s} onClick={() => { setPrompt(s); }} className="panel p-4 text-left hover:border-[#E07B2E]">
            <span style={{ color: '#EFE7D7' }}>{s}</span>
            <span className="mt-1 block text-xs" style={{ color: '#E07B2E' }}>Tap to load above, then CREATE TIMELINE — or it is already in your archive if sampled.</span>
          </button>
        ))}
      </div>

      <h2 className="display mt-12 text-3xl" style={{ color: '#EFE7D7' }}>Territories of the multiverse</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map(c => <button key={c} onClick={() => setCat(c)} className="px-3 py-2 text-xs tracking-widest" style={{ border: `1px solid ${cat === c ? '#8FAE6B' : 'rgba(169,188,140,.35)'}`, color: cat === c ? '#8FAE6B' : '#A9BC8C' }}>{c}</button>)}
      </div>
      {cat && <p className="mt-3 text-sm" style={{ color: '#A9BC8C' }}>Selected territory: <strong style={{ color: '#EFE7D7' }}>{cat}</strong>. The classifier assigns the final category from your wording — categories describe the question, they do not constrain it. Type any question above.</p>}
    </div>
  );
}

/* ---------------- TEMPORAL CONSOLE ---------------- */
function Console({ state, activeTl, activeEv, setActiveTlId, setActiveEvId, onBranch, persist, goCompare, scenarioOf }: any) {
  const [branchName, setBranchName] = useState(''); const [branchNote, setBranchNote] = useState('');
  const [showBranch, setShowBranch] = useState(false);
  const [editAssumptions, setEditAssumptions] = useState(false);
  const [assumptionDraft, setAssumptionDraft] = useState('');
  const scn: Scenario | undefined = activeTl ? scenarioOf(activeTl) : undefined;
  const themeClass = scn ? `theme-${scn.visualTheme}` : '';

  if (!activeTl) return <p className="p-10" style={{ color: '#A9BC8C' }}>No timeline selected. Create one first.</p>;
  const consequences = activeEv ? activeTl.events.filter((e: SimEvent) => e.year > activeEv.year) : [];
  const saveAssumptions = () => {
    const list = assumptionDraft.split('\n').map(s => s.trim()).filter(Boolean);
    persist({ ...state, timelines: state.timelines.map((t: Timeline) => t.id === activeTl.id ? { ...t, assumptions: list } : t) });
    setEditAssumptions(false);
  };

  return (
    <div className={`${themeClass} mx-auto max-w-7xl px-4 py-10`}>
      <ParallaxBand kicker="Temporal Console" title={scn?.category ?? 'Console'} ghost={activeTl.code} />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Temporal Console · {scn?.category}</p>
      <div className="mt-3 flex flex-wrap items-end gap-4">
        <h1 className="display text-4xl" style={{ color: '#EFE7D7' }}>{scn?.title}</h1>
        <span className="px-3 py-1 text-xs tracking-widest" style={{ background: '#C85A1E', color: '#EFE7D7' }}>{activeTl.code} · {activeTl.branchLabel}</span>
        {activeTl.parentTimelineId && <span className="text-sm" style={{ color: '#A9BC8C' }}>Forked from {state.timelines.find((t: Timeline) => t.id === activeTl.parentTimelineId)?.code}</span>}
      </div>
      <p className="mt-2 max-w-3xl" style={{ color: '#A9BC8C' }}>{activeTl.summary}</p>

      <label className="smallcaps mt-8 block" style={{ color: '#A9BC8C', fontSize: 9 }} htmlFor="tlsel">Timeline</label>
      <select id="tlsel" value={activeTl.id} onChange={e => setActiveTlId(e.target.value)} className="mt-1 w-full max-w-xl border hairline px-3 py-2 md:w-96" style={{ background: '#1d261e', color: '#EFE7D7' }}>
        {state.timelines.map((t: Timeline) => <option key={t.id} value={t.id}>{t.code} — {t.name} ({fmtYear(t.startingYear)})</option>)}
      </select>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="display text-2xl" style={{ color: '#EFE7D7' }}>Chronology — {activeTl.events.length} events</h2>
          <p className="text-xs mt-1" style={{ color: '#A9BC8C' }}>Green = documented · Bright orange = divergence · Orange = hypothetical. Select any event to operate on it.</p>
          <ol className="mt-4 border-l-2" style={{ borderColor: '#65513B' }}>
            {[...activeTl.events].sort((a: SimEvent, b: SimEvent) => a.year - b.year).map((e: SimEvent) => (
              <li key={e.id}>
                <button onClick={() => setActiveEvId(e.id)} className="block w-full px-4 py-3 text-left" style={{ background: activeEv?.id === e.id ? '#26301f' : 'transparent', borderLeft: activeEv?.id === e.id ? '3px solid #8FAE6B' : '3px solid transparent' }}>
                  <span className="smallcaps" style={{ fontSize: 9, color: e.kind === 'DOCUMENTED' ? '#A9BC8C' : e.kind === 'DIVERGENCE' ? '#EE8B3D' : '#E07B2E' }}>{fmtYear(e.year)} · {e.kind}</span>
                  <span className="display block text-lg" style={{ color: '#EFE7D7' }}>{e.title}</span>
                  <span className="block text-sm" style={{ color: '#A9BC8C' }}>{e.description}</span>
                  {e.kind !== 'DOCUMENTED' && <span className="mt-1 block text-xs" style={{ color: '#E07B2E' }}>Reasoning constraint: {Math.round(e.confidence * 100)}% — uncertainty shown, not a prediction</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <aside className="space-y-4">
          <div className="panel p-5">
            <h3 className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>Selected event</h3>
            {activeEv ? <>
              <p className="display mt-2 text-xl" style={{ color: '#EFE7D7' }}>{activeEv.title}</p>
              <p className="mt-1 text-sm" style={{ color: '#A9BC8C' }}>{fmtYear(activeEv.year)} · {activeEv.kind}</p>
              <p className="mt-2 text-sm" style={{ color: '#A9BC8C' }}>{activeEv.description}</p>
              <div className="mt-4 flex flex-col gap-2">
                <button onClick={() => { setShowBranch(s => !s); }} className="btn-gold px-4 py-2 text-xs tracking-widest">CREATE BRANCH FROM HERE</button>
                <button onClick={() => setEditAssumptions(v => !v)} className="btn-ghost px-4 py-2 text-xs tracking-widest">MODIFY ASSUMPTION</button>
                <button onClick={() => { const other = state.timelines.find((t: Timeline) => t.id !== activeTl.id && t.scenarioId === activeTl.scenarioId); if (other) goCompare(activeTl.id, other.id); }} className="btn-ghost px-4 py-2 text-xs tracking-widest">COMPARE TIMELINES</button>
              </div>
              {showBranch && (
                <div className="mt-4 border-t hairline pt-4">
                  <input value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Branch name (e.g. Discovery delayed)" className="w-full border hairline px-3 py-2 text-sm" style={{ background: '#171614', color: '#EFE7D7' }} aria-label="Branch name" />
                  <textarea value={branchNote} onChange={e => setBranchNote(e.target.value)} placeholder="What changes at this event? e.g. The discovery happens 20 years earlier." className="mt-2 w-full border hairline px-3 py-2 text-sm" rows={3} style={{ background: '#171614', color: '#EFE7D7' }} aria-label="Branch divergence note" />
                  <button onClick={() => onBranch(activeTl, activeEv, branchName, branchNote)} className="btn-gold mt-2 w-full px-4 py-2 text-xs tracking-widest">FORK TIMELINE — ORIGINAL PRESERVED</button>
                </div>
              )}
              {editAssumptions && (
                <div className="mt-4 border-t hairline pt-4">
                  <label className="text-xs" style={{ color: '#A9BC8C' }}>One assumption per line (applies to this timeline)</label>
                  <textarea value={assumptionDraft || activeTl.assumptions.join('\n')} onChange={e => setAssumptionDraft(e.target.value)} className="mt-1 w-full border hairline px-3 py-2 text-sm" rows={4} style={{ background: '#171614', color: '#EFE7D7' }} aria-label="Assumptions" />
                  <button onClick={saveAssumptions} className="btn-gold mt-2 w-full px-4 py-2 text-xs tracking-widest">SAVE ASSUMPTIONS</button>
                </div>
              )}
              <h4 className="smallcaps mt-5" style={{ color: '#E07B2E', fontSize: 9 }}>View consequences — {consequences.length} later events</h4>
              {consequences.length === 0 && <p className="mt-1 text-sm" style={{ color: '#A9BC8C' }}>None — this is the last recorded event in this timeline.</p>}
              <ul className="mt-1 space-y-1 text-sm" style={{ color: '#A9BC8C' }}>{consequences.slice(0, 6).map((e: SimEvent) => <li key={e.id}>· {fmtYear(e.year)} — {e.title}</li>)}</ul>
            </> : <p className="mt-2 text-sm" style={{ color: '#A9BC8C' }}>Select an event in the chronology (or click a node in the Multiverse Map) to explore it.</p>}
          </div>

          <div className="panel p-5">
            <h3 className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>Simulation assumptions</h3>
            <ul className="mt-2 list-disc pl-5 text-sm" style={{ color: '#A9BC8C' }}>{activeTl.assumptions.map((a: string) => <li key={a}>{a}</li>)}</ul>
            <p className="mt-3 text-xs" style={{ color: '#A9BC8C' }}>{activeTl.uncertainty}</p>
            <p className="mt-2 text-xs" style={{ color: '#E07B2E' }}>Divergence: {activeTl.divergenceLabel}</p>
          </div>

          {scn && (
            <div className="panel p-5">
              <h3 className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>Research &amp; sources · {scn.researchMode}</h3>
              <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>{scn.coverageNote}</p>
              <ul className="mt-2 space-y-1 text-sm">{scn.gaps.map((g: string) => <li key={g} style={{ color: '#A9BC8C' }}>Gap: {g}</li>)}</ul>
              <div className="mt-3 space-y-1">
                {scn.sources.map((s: any) => <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="block text-sm underline" style={{ color: '#8FAE6B' }}>{s.title} ↗ <span style={{ color: '#A9BC8C' }}>({s.publisher})</span></a>)}
              </div>
              {scn.baseline.length > 0 && <p className="mt-3 text-xs" style={{ color: '#A9BC8C' }}>Baseline period: {scn.periodLabel} · {scn.region}</p>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ---------------- MAP VIEW ---------------- */
function MapView({ state, activeTlId, activeEvId, onSelect, onOpenConsole }: any) {
  const tls: Timeline[] = state.timelines;
  const [focusScenario, setFocusScenario] = useState('');
  const shown = focusScenario ? tls.filter((t: Timeline) => t.scenarioId === focusScenario) : tls.slice(0, 6);
  const selId = activeTlId && activeEvId ? `${activeTlId}:${activeEvId}` : undefined;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <ParallaxBand kicker="Interactive Multiverse Map" title="Every fork, drawn in gold" ghost="MAP" accent="#8FAE6B" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Interactive Multiverse Map</p>
      <h1 className="display mt-2 text-4xl" style={{ color: '#EFE7D7' }}>Every fork, drawn in gold</h1>
      <div className="mt-4 flex flex-wrap gap-3 items-center">
        <select value={focusScenario} onChange={e => setFocusScenario(e.target.value)} className="border hairline px-3 py-2" style={{ background: '#1d261e', color: '#EFE7D7' }} aria-label="Focus scenario">
          <option value="">All recent timelines ({Math.min(6, tls.length)} shown)</option>
          {state.scenarios.map((s: Scenario) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <button onClick={onOpenConsole} className="btn-gold px-5 py-2 text-xs tracking-widest">OPEN IN TEMPORAL CONSOLE</button>
        <span className="text-xs" style={{ color: '#A9BC8C' }}>Click any node to select its event, then open the Console to branch from it.</span>
      </div>
      <div className="mt-6"><MultiverseMap timelines={shown} onSelect={onSelect} selectedId={selId} /></div>
    </div>
  );
}

/* ---------------- COMPARE ---------------- */
function CompareView({ state, a, b, setA, setB }: any) {
  const tls: Timeline[] = state.timelines;
  const ta = tls.find(t => t.id === a) ?? tls[0]; const tb = tls.find(t => t.id === b) ?? tls[1];
  useEffect(() => { if (tls.length >= 2) { if (!a) setA(tls[0].id); if (!b) setB(tls[1].id); } }, [tls.length]);
  if (!ta || !tb) return <p className="p-10" style={{ color: '#A9BC8C' }}>Create at least two timelines to compare.</p>;
  const diff = (x: Timeline, y: Timeline) => x.events.filter(e => !y.events.some(z => z.title === e.title));
  const sel = (v: string, set: (s: string) => void) => (
    <select value={v} onChange={e => set(e.target.value)} className="w-full border hairline px-3 py-2" style={{ background: '#1d261e', color: '#EFE7D7' }} aria-label="Timeline">
      {tls.map(t => <option key={t.id} value={t.id}>{t.code} — {t.name}</option>)}
    </select>
  );
  const col = (t: Timeline) => (
    <div className="panel p-5">
      <div className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>{t.code} · {t.branchLabel}</div>
      <h3 className="display mt-1 text-2xl" style={{ color: '#EFE7D7' }}>{t.name}</h3>
      <p className="mt-1 text-sm" style={{ color: '#A9BC8C' }}>{t.summary}</p>
      <h4 className="smallcaps mt-4" style={{ color: '#A9BC8C', fontSize: 9 }}>Events</h4>
      <ol className="mt-1 space-y-2">{[...t.events].sort((x, y) => x.year - y.year).map(e => (
        <li key={e.id} className="text-sm" style={{ color: '#EFE7D7' }}><span style={{ color: '#E07B2E' }}>{fmtYear(e.year)}</span> — {e.title} <span className="text-xs" style={{ color: '#A9BC8C' }}>({e.kind})</span>
          <div className="mt-1 h-1.5 w-full" style={{ background: '#121A14' }}><div style={{ height: '100%', width: `${Math.round(e.confidence * 100)}%`, background: e.kind === 'DOCUMENTED' ? '#A9BC8C' : '#E07B2E' }} /></div>
          <span className="text-xs" style={{ color: '#65513B' }}>reasoning constraint {Math.round(e.confidence * 100)}%</span></li>))}</ol>
      <h4 className="smallcaps mt-4" style={{ color: '#A9BC8C', fontSize: 9 }}>Assumptions</h4>
      <ul className="mt-1 list-disc pl-5 text-sm" style={{ color: '#A9BC8C' }}>{t.assumptions.map(x => <li key={x}>{x}</li>)}</ul>
    </div>
  );
  const onlyA = diff(ta, tb); const onlyB = diff(tb, ta);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <ParallaxBand kicker="Timeline Comparison" title="Two realities, side by side" ghost="VS" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Timeline Comparison</p>
      <h1 className="display mt-2 text-4xl" style={{ color: '#EFE7D7' }}>Two realities, side by side</h1>
      <p className="mt-2 text-sm" style={{ color: '#A9BC8C' }}>Bars show how constrained the reasoning is for each event — an uncertainty indicator, not a probability forecast. No numbers are invented for drama.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>{sel(ta.id, setA)}{col(ta)}</div>
        <div>{sel(tb.id, setB)}{col(tb)}</div>
      </div>
      <div className="panel mt-6 p-5">
        <h3 className="display text-xl" style={{ color: '#EFE7D7' }}>What differs</h3>
        <div className="mt-3 grid gap-4 md:grid-cols-2 text-sm" style={{ color: '#A9BC8C' }}>
          <div><strong style={{ color: '#EFE7D7' }}>Only in {ta.code}:</strong><ul className="mt-1 list-disc pl-5">{onlyA.map(e => <li key={e.id}>{fmtYear(e.year)} — {e.title}</li>)}</ul>{onlyA.length === 0 && <p>Nothing unique detected.</p>}</div>
          <div><strong style={{ color: '#EFE7D7' }}>Only in {tb.code}:</strong><ul className="mt-1 list-disc pl-5">{onlyB.map(e => <li key={e.id}>{fmtYear(e.year)} — {e.title}</li>)}</ul>{onlyB.length === 0 && <p>Nothing unique detected.</p>}</div>
        </div>
        <p className="mt-3 text-xs" style={{ color: '#E07B2E' }}>Divergences: “{ta.divergenceLabel}” vs “{tb.divergenceLabel}”.</p>
      </div>
    </div>
  );
}

/* ---------------- REGISTRY ---------------- */
function Registry({ state, onOpen }: any) {
  const variants = state.timelines.flatMap((t: Timeline) => t.variants.map(v => ({ ...v, tl: t })));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <ParallaxBand kicker="Variant Registry" title="Alternate versions of every world" ghost="VARIANT" accent="#8FAE6B" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Variant Registry</p>
      <h1 className="display mt-2 text-4xl" style={{ color: '#EFE7D7' }}>Alternate versions of every world</h1>
      <p className="mt-2 max-w-2xl text-sm" style={{ color: '#A9BC8C' }}>For historical scenarios a variant is an alternate world-state; for personal and fictional ones, an alternate self or character. Each links back to its timeline and divergence.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {variants.map((v: any) => (
          <button key={v.id} onClick={() => onOpen(v.tl.id)} className="panel p-5 text-left" style={{ borderTop: '3px solid #C85A1E' }}>
            <div className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>{v.tl.code} · {v.id}</div>
            <div className="display mt-1 text-xl" style={{ color: '#EFE7D7' }}>{v.name}</div>
            <p className="mt-1 text-sm" style={{ color: '#A9BC8C' }}>{v.description}</p>
            <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>Current state: {v.state}</p>
            <ul className="mt-2 list-disc pl-5 text-xs" style={{ color: '#A9BC8C' }}>{v.characteristics.map((c: string) => <li key={c}>{c}</li>)}</ul>
            <div className="mt-3 text-xs tracking-widest" style={{ color: '#8FAE6B' }}>INSPECT TIMELINE →</div>
          </button>
        ))}
      </div>
      {variants.length === 0 && <p className="mt-6" style={{ color: '#A9BC8C' }}>No variants yet.</p>}
    </div>
  );
}

/* ---------------- ARCHIVES ---------------- */
function Archives({ state, persist, onOpen, showToast }: any) {
  const [q, setQ] = useState('');
  const filtered = state.scenarios.filter((s: Scenario) => (s.title + s.prompt + s.category).toLowerCase().includes(q.toLowerCase()));
  const remove = (id: string) => {
    persist({ ...state, scenarios: state.scenarios.filter((s: Scenario) => s.id !== id), timelines: state.timelines.filter((t: Timeline) => t.scenarioId !== id) });
    showToast('Scenario and its timelines deleted from the local archive.');
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ParallaxBand kicker="Archives · My Timelines" title="Everything you have branched" ghost="ARCHIVE" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Archives · My Timelines</p>
      <h1 className="display mt-2 text-4xl" style={{ color: '#EFE7D7' }}>Everything you have branched</h1>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search scenarios, categories, wording…" className="mt-6 w-full max-w-xl border hairline px-4 py-3" style={{ background: '#1d261e', color: '#EFE7D7' }} aria-label="Search scenarios" />
      <div className="mt-6 space-y-3">
        {filtered.map((s: Scenario) => (
          <div key={s.id} className="panel flex flex-col gap-3 p-5 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="smallcaps" style={{ color: '#E07B2E', fontSize: 9 }}>{s.category} · {s.researchMode} · {new Date(s.createdAt).toLocaleDateString()}</div>
              <div className="display mt-1 text-xl" style={{ color: '#EFE7D7' }}>{s.title}</div>
              <div className="text-sm" style={{ color: '#A9BC8C' }}>{s.timelineIds.length} timelines · {s.sources.length} sources · {s.baseline.length} documented events</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => s.timelineIds[0] && onOpen(s.timelineIds[0])} className="btn-gold px-4 py-2 text-xs tracking-widest">OPEN</button>
              <button onClick={() => remove(s.id)} className="btn-ghost px-4 py-2 text-xs tracking-widest" aria-label={`Delete ${s.title}`}>DELETE</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ color: '#A9BC8C' }}>Nothing matches. {state.scenarios.length === 0 ? 'Create a scenario to begin.' : 'Try a different search.'}</p>}
      </div>
    </div>
  );
}

/* ---------------- SETTINGS ---------------- */
function Settings({ state, persist, showToast, seedError }: any) {
  const [name, setName] = useState(state.user);
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'what-if-archive.json'; a.click(); URL.revokeObjectURL(a.href);
    showToast('Archive exported as JSON.');
  };
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <ParallaxBand kicker="Settings" title="The archive desk" ghost="DESK" accent="#8FAE6B" />
      <p className="smallcaps" style={{ color: '#E07B2E' }}>Settings</p>
      <h1 className="display mt-2 text-4xl" style={{ color: '#EFE7D7' }}>The archive desk</h1>
      {seedError && <p className="mt-4 px-4 py-3 text-sm" style={{ background: '#33200f', border: '1px solid #C85A1E' }}>{seedError}</p>}

      <div className="panel mt-6 p-5">
        <h2 className="display text-xl" style={{ color: '#EFE7D7' }}>Local profile</h2>
        <p className="mt-1 text-sm" style={{ color: '#A9BC8C' }}>This build stores everything in your browser (localStorage). There is no server account — no password is collected or faked. For multi-device sync, connect Supabase (see below) and move the same schema there.</p>
        <div className="mt-3 flex gap-2">
          <input value={name} onChange={e => setName(e.target.value)} className="flex-1 border hairline px-3 py-2" style={{ background: '#171614', color: '#EFE7D7' }} aria-label="Your name in the archive" />
          <button onClick={() => { persist({ ...state, user: name || 'Archivist' }); showToast('Profile saved.'); }} className="btn-gold px-4 py-2 text-xs tracking-widest">SAVE</button>
        </div>
        <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>Signed in locally as: <strong style={{ color: '#EFE7D7' }}>{state.user}</strong> · {state.scenarios.length} scenarios · {state.timelines.length} timelines</p>
      </div>

      <div className="panel mt-4 p-5">
        <h2 className="display text-xl" style={{ color: '#EFE7D7' }}>Your data</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={exportData} className="btn-ghost px-4 py-2 text-xs tracking-widest">EXPORT ARCHIVE (JSON)</button>
          <button onClick={() => { if (confirm('Reset the entire archive and rebuild the three sample scenarios?')) { localStorage.removeItem('whatif-v1'); location.reload(); } }} className="btn-ghost px-4 py-2 text-xs tracking-widest">RESET &amp; RESEED SAMPLES</button>
        </div>
        <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>If saving ever fails, this page shows a warning banner under the header and nothing is silently lost.</p>
      </div>

      <div className="panel mt-4 p-5 text-sm" style={{ color: '#A9BC8C' }}>
        <h2 className="display text-xl" style={{ color: '#EFE7D7' }}>Connecting production services</h2>
        <p className="mt-2">The app runs fully offline-capable today: curated baselines (sourced), live Wikipedia research (no key), deterministic branch engine. To add services later, set these server-side environment variables — never in frontend code:</p>
        <pre className="mt-3 overflow-x-auto p-3 text-xs" style={{ background: '#171614', color: '#8FAE6B' }}>{`VITE_AI_API_KEY=            # optional LLM reasoning server route
VITE_RESEARCH_API_KEY=     # optional research API (Tavily/Brave/etc.)
VITE_IMAGE_API_KEY=        # optional image generation (visual director)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=    # Supabase Auth + Postgres (schema in README)`}</pre>
        <p className="mt-2">Database schema (users, scenarios, timelines, events, branches, variants, sources) with full DDL is in the project README. When a key is absent the UI says so plainly — it never pretends research or generation happened.</p>
      </div>
    </div>
  );
}
