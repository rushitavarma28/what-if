export type Category =
  | 'ALTERNATE HISTORY' | 'SCIENCE AND DISCOVERY' | 'TECHNOLOGY AND AI'
  | 'HUMAN CIVILIZATION' | 'SPACE AND THE UNIVERSE' | 'ENVIRONMENT AND CLIMATE'
  | 'ECONOMICS AND SOCIETY' | 'PERSONAL HYPOTHETICALS' | 'FICTIONAL UNIVERSES' | 'CUSTOM SCENARIOS';

export type EventKind = 'DOCUMENTED' | 'DIVERGENCE' | 'HYPOTHETICAL' | 'DECISION';

export interface SourceRef { id: string; title: string; url: string; publisher: string; sourceType: string; note?: string; }

export interface SimEvent {
  id: string; timelineId: string; title: string; description: string;
  year: number; kind: EventKind; // DOCUMENTED = sourced fact, others = speculation
  confidence: number; // 0..1 expressed uncertainty for hypotheticals; 1 for documented
  assumption?: string; dependsOn?: string; sourceIds?: string[];
}

export interface Variant {
  id: string; timelineId: string; name: string; description: string;
  state: string; characteristics: string[]; divergenceEventId: string;
}

export interface Timeline {
  id: string; code: string; scenarioId: string; name: string;
  parentTimelineId?: string; divergenceEventId?: string;
  divergenceLabel: string; startingYear: number; summary: string;
  assumptions: string[]; uncertainty: string; events: SimEvent[]; variants: Variant[];
  branchLabel: string; createdAt: number;
}

export interface BaselineFact { year: number; title: string; description: string; sourceTitle: string; sourceUrl: string; }

export interface Scenario {
  id: string; title: string; prompt: string; category: Category;
  visualTheme: VisualTheme; periodLabel: string; region: string;
  baseline: BaselineFact[]; // documented history BEFORE divergence
  sources: SourceRef[]; coverageNote: string; researchMode: 'LIVE WIKIPEDIA' | 'CURATED KNOWLEDGE BASE' | 'STRUCTURED INTERPRETATION';
  gaps: string[]; createdAt: number; timelineIds: string[];
}

export type VisualTheme = 'archival' | 'cosmic' | 'circuit' | 'nature' | 'civic' | 'fictional' | 'personal' | 'empire';

export interface AppState { scenarios: Scenario[]; timelines: Timeline[]; seq: number; user: string; }
