import type { Scenario, Timeline, SimEvent, Variant, SourceRef, AppState, VisualTheme } from './types';
import { classify, genericTopic, liveResearch, type Topic, type LiveHit } from './research';

let counter = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(++counter).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const fmtYear = (y: number) => y < 0 ? `${Math.abs(y).toLocaleString()} BCE` : y.toLocaleString();

export interface BuildResult { scenario: Scenario; timelines: Timeline[]; liveHits: LiveHit[]; liveOk: boolean; }

export async function buildScenario(promptRaw: string, titleRaw: string, forcedTopic?: Topic, seqStart = 1): Promise<BuildResult> {
  const prompt = promptRaw.trim();
  const cls = classify(prompt);
  const topic: Topic = forcedTopic ?? cls.topic ?? genericTopic(prompt, cls);

  // Live research (honest: failure is reported, curated baseline still stands)
  let liveHits: LiveHit[] = []; let liveOk = false;
  try { liveHits = await liveResearch(topic.keywords || prompt); liveOk = liveHits.length > 0; } catch { /* surfaced in UI */ }

  const scenarioId = uid('SCN');
  const sources: SourceRef[] = [];
  const addSource = (title: string, url: string, publisher: string, note?: string) => {
    if (sources.some(s => s.url === url)) return sources.find(s => s.url === url)!.id;
    const id = uid('SRC'); sources.push({ id, title, url, publisher, sourceType: 'Reference', note }); return id;
  };
  for (const b of topic.baseline) addSource(b.sourceTitle, b.sourceUrl, 'Wikipedia', 'Baseline reference — open to verify');
  for (const h of liveHits) addSource(h.title, h.url, 'Wikipedia (live query)', h.extract.slice(0, 140));

  const scenario: Scenario = {
    id: scenarioId,
    title: titleRaw.trim() || prompt.replace(/\?$/, ''),
    prompt, category: topic.category as Scenario['category'], visualTheme: topic.theme as VisualTheme,
    periodLabel: topic.period, region: topic.region,
    baseline: [...topic.baseline].sort((a, b) => a.year - b.year),
    sources,
    coverageNote: topic.coverageNote,
    researchMode: liveOk ? 'LIVE WIKIPEDIA' : 'CURATED KNOWLEDGE BASE',
    gaps: topic.gaps, createdAt: Date.now(), timelineIds: [],
  };

  const timelines: Timeline[] = [];
  topic.branchSpecs.forEach((spec, i) => {
    const tid = uid('TL');
    const code = `T-${String(seqStart + i).padStart(3, '0')}`;
    const divId = uid('EV');
    const events: SimEvent[] = [];
    // documented baseline facts that fall before divergence become DOCUMENTED events
    for (const b of scenario.baseline) {
      if (b.year <= topic.divergenceYear || topic.divergenceYear < 0) {
        events.push({ id: uid('EV'), timelineId: tid, title: b.title, description: b.description, year: b.year, kind: 'DOCUMENTED', confidence: 1, sourceIds: [] });
      }
    }
    events.push({ id: divId, timelineId: tid, title: 'Divergence point', description: topic.divergenceLabel + '.', year: topic.divergenceYear, kind: 'DIVERGENCE', confidence: .8, assumption: 'Everything after this line is hypothetical.' });
    let prev = divId;
    for (const [year, title, desc, conf] of spec.events) {
      const id = uid('EV');
      events.push({ id, timelineId: tid, title, description: desc, year, kind: 'HYPOTHETICAL', confidence: conf, dependsOn: prev, assumption: spec.assumptions.join('; ') });
      prev = id;
    }
    events.sort((a, b) => a.year - b.year);
    const variant: Variant = {
      id: uid('VAR'), timelineId: tid, name: topic.variantNames[i] ?? spec.name,
      description: spec.summary, state: spec.events[spec.events.length - 1]?.[1] ?? 'Established',
      characteristics: spec.assumptions, divergenceEventId: divId,
    };
    timelines.push({
      id: tid, code, scenarioId, name: spec.name, divergenceEventId: divId,
      divergenceLabel: topic.divergenceLabel, startingYear: topic.divergenceYear,
      summary: spec.summary, assumptions: spec.assumptions,
      uncertainty: 'Hypothetical events carry low-to-moderate confidence by design. Confidence here expresses how constrained the reasoning is — not a probability that the future will cooperate.',
      events, variants: [variant], branchLabel: spec.label, createdAt: Date.now(),
    });
    scenario.timelineIds.push(tid);
  });
  // attach source ids to documented events by title match
  for (const tl of timelines) for (const e of tl.events) {
    if (e.kind === 'DOCUMENTED') {
      const f = scenario.baseline.find(b => b.title === e.title);
      if (f) { const s = sources.find(x => x.url === f.sourceUrl); if (s) e.sourceIds = [s.id]; }
    }
  }
  return { scenario, timelines, liveHits, liveOk };
}

/** Create a child branch from any event. Original is never overwritten. */
export function branchFrom(parent: Timeline, fromEvent: SimEvent, name: string, note: string, seq: number): Timeline {
  const tid = uid('TL');
  const kept = parent.events.filter(e => e.year <= fromEvent.year).map(e => ({ ...e, id: uid('EV'), timelineId: tid }));
  const divId = uid('EV');
  const baseYear = fromEvent.year;
  const child: Timeline = {
    id: tid, code: `T-${String(seq).padStart(3, '0')}`, scenarioId: parent.scenarioId,
    name: name || `Branch from ${fromEvent.title}`, parentTimelineId: parent.id, divergenceEventId: divId,
    divergenceLabel: note || `Diverges at “${fromEvent.title}” (${fmtYear(baseYear)})`,
    startingYear: baseYear,
    summary: `A new possibility forks from ${parent.code} at “${fromEvent.title}”. Earlier events are preserved verbatim; everything after is yours to reason about.`,
    assumptions: [note || 'User-defined divergence', 'Events before the fork are unchanged'],
    uncertainty: 'User-authored branch. Treat forward events as structured speculation.',
    events: [...kept,
      { id: divId, timelineId: tid, title: 'New divergence', description: note || 'The user changes this event and the timeline answers differently.', year: baseYear, kind: 'DIVERGENCE' as const, confidence: .55, assumption: note },
      { id: uid('EV'), timelineId: tid, title: 'Immediate consequences', description: 'Dependents of the changed event must be re-thought. This node is the audit trail: what depended on the old event?', year: baseYear + 2, kind: 'HYPOTHETICAL' as const, confidence: .4, dependsOn: divId },
      { id: uid('EV'), timelineId: tid, title: 'Downstream divergence', description: 'Later events no longer follow the parent timeline. Add consequences in the Temporal Console by editing this assumption.', year: baseYear + 9, kind: 'HYPOTHETICAL' as const, confidence: .32, dependsOn: divId },
    ].sort((a, b) => a.year - b.year),
    variants: [{ id: uid('VAR'), timelineId: tid, name: name || 'User variant', description: note || 'User-created variant.', state: 'Forked', characteristics: parent.assumptions, divergenceEventId: divId }],
    branchLabel: 'USER BRANCH', createdAt: Date.now(),
  };
  // rewire dependsOn for kept events that pointed at replaced ids: keep simple sequential links
  return child;
}

export const KEY = 'whatif-v1';
export function loadState(): AppState | null {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as AppState) : null; } catch { return null; }
}
export function saveState(s: AppState): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export function uidSeed(): string { return uid('U'); }
