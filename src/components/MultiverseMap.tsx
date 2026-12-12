import { useMemo, useState } from 'react';
import { ReactFlow, Background, Controls, MiniMap, type Node, type Edge, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Timeline } from '../lib/types';
import { fmtYear } from '../lib/sim';

function EventNode({ data }: { data: any }) {
  const e = data.event;
  const color = e.kind === 'DOCUMENTED' ? '#8FAE6B' : e.kind === 'DIVERGENCE' ? '#E07B2E' : '#D98A4A';
  return (
    <div style={{ background: 'linear-gradient(180deg,#232E22 0%,#1A231B 100%)', border: `1px solid ${color}`, borderRadius: 4, padding: '8px 10px', width: 200, color: '#EFE7D7', boxShadow: data.selected ? '0 0 16px rgba(224,123,46,.45)' : '0 4px 14px rgba(0,0,0,.45)' }}>
      <Handle type="target" position={Position.Left} style={{ background: color }} />
      <div style={{ fontFamily: 'ui-monospace,monospace', fontSize: 9, letterSpacing: '.18em', color }}>{e.kind} · {fmtYear(e.year)}</div>
      <div style={{ fontSize: 13, lineHeight: 1.25, marginTop: 3 }}>{e.title}</div>
      <Handle type="source" position={Position.Right} style={{ background: color }} />
    </div>
  );
}
const nodeTypes = { event: EventNode };

export default function MultiverseMap({ timelines, onSelect, selectedId }: { timelines: Timeline[]; onSelect: (tlId: string, evId: string) => void; selectedId?: string }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const { nodes, edges, tlPos } = useMemo(() => {
    const nodes: Node[] = []; const edges: Edge[] = []; const tlPos: Record<string, number> = {};
    timelines.forEach((tl, ti) => {
      const y = ti * 240; tlPos[tl.id] = y;
      const evs = [...tl.events].sort((a, b) => a.year - b.year);
      evs.forEach((e, i) => {
        const id = `${tl.id}:${e.id}`;
        nodes.push({ id, type: 'event', position: { x: i * 260, y }, data: { event: e, selected: id === selectedId } });
        if (i > 0) edges.push({ id: `${id}-e`, source: `${tl.id}:${evs[i - 1].id}`, target: id, animated: e.kind !== 'DOCUMENTED', style: { stroke: e.kind === 'DOCUMENTED' ? '#6E8F52' : e.kind === 'DIVERGENCE' ? '#E07B2E' : '#C97A3D', strokeWidth: e.kind === 'DIVERGENCE' ? 2.4 : 1.6 } });
      });
      if (timelines.length > 1 && ti > 0) {
        const parent = timelines[ti - 1];
        const div = evs.find(e => e.kind === 'DIVERGENCE') ?? evs[0];
        const pDiv = parent.events.find(e => e.id === parent.divergenceEventId) ?? parent.events[0];
        if (div && pDiv) edges.push({ id: `fork-${tl.id}`, source: `${parent.id}:${pDiv.id}`, target: `${tl.id}:${div.id}`, animated: true, style: { stroke: '#E07B2E', strokeWidth: 2, strokeDasharray: '6 4' }, label: tl.name });
      }
    });
    return { nodes, edges, tlPos };
  }, [timelines, selectedId]);

  const visible = nodes.filter(n => {
    const tlId = n.id.split(':')[0];
    const idx = timelines.findIndex(t => t.id === tlId);
    return !(collapsed[tlId] && idx > 0);
  });
  const visibleEdges = edges.filter(e => visible.some(n => n.id === e.source) && visible.some(n => n.id === e.target));

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2 items-center">
        <span className="smallcaps" style={{ color: '#E07B2E' }}>Multiverse Map — drag to pan · scroll to zoom · click a node</span>
        {timelines.map(t => (
          <button key={t.id} onClick={() => setCollapsed(c => ({ ...c, [t.id]: !c[t.id] }))} className="btn-ghost px-3 py-1 text-xs">
            {collapsed[t.id] ? 'Expand' : 'Collapse'} {t.code}
          </button>
        ))}
      </div>
      <div style={{
        height: 520,
        border: '1px solid rgba(169,188,140,.28)',
        boxShadow: 'inset 0 0 80px rgba(58,90,140,.18), inset 0 0 40px rgba(143,174,107,.08)',
        backgroundColor: '#0F150F',
        backgroundImage: [
          'radial-gradient(ellipse 55% 45% at 28% 42%, rgba(143,174,107,.16), transparent 70%)',
          'radial-gradient(ellipse 50% 42% at 74% 64%, rgba(58,90,140,.24), transparent 70%)',
          'radial-gradient(ellipse 38% 30% at 62% 26%, rgba(224,123,46,.10), transparent 70%)',
          'radial-gradient(rgba(185,210,154,.5) 1px, transparent 1px)',
          'radial-gradient(rgba(159,200,232,.4) 1px, transparent 1px)',
        ].join(','),
        backgroundSize: '100% 100%,100% 100%,100% 100%,150px 150px,97px 97px',
        backgroundPosition: '0 0,0 0,0 0,12px 28px,54px 71px',
      }}>
        <ReactFlow nodes={visible} edges={visibleEdges} nodeTypes={nodeTypes} fitView onNodeClick={(_, n) => { const [tlId, evId] = n.id.split(':'); onSelect(tlId, evId); }} colorMode="dark">
          <Background color="#33473A" gap={42} />
          <Controls />
          <MiniMap nodeColor={(n: any) => n.data?.event?.kind === 'DOCUMENTED' ? '#8FAE6B' : n.data?.event?.kind === 'DIVERGENCE' ? '#E07B2E' : '#D98A4A'} style={{ background: '#1d261e' }} />
        </ReactFlow>
      </div>
      <p className="mt-2 text-xs" style={{ color: '#A9BC8C' }}>Documented events are green; divergences are bright orange; hypotheticals are orange. Dashed lines show where a timeline forks from its parent.</p>
    </div>
  );
}
