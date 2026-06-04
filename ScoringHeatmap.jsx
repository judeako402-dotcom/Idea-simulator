import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

const DIMENSIONS = [
  { id: 'techDiff', label: 'Tech\nDiff', title: 'Technical Difficulty — How hard is this to build? Lower = easier.' },
  { id: 'resCost', label: 'Resource\nCost', title: 'Resource Cost — How much funding/team does it need? Lower = cheaper.' },
  { id: 'timeMarket', label: 'Time to\nMarket', title: 'Time to Market — How fast can this launch? Higher = faster.' },
  { id: 'marketRdy', label: 'Market\nReadiness', title: 'Market Readiness — Is the timing right for this idea?' },
  { id: 'teamFit', label: 'Team\nFit', title: 'Team-Idea Fit — How well does the team match the idea?' },
  { id: 'feasibility', label: 'OVERALL\nScore', title: 'Overall Feasibility Score — Weighted neural network output.' },
];

function heatColor(value) {
  const v = Math.max(0, Math.min(1, value));
  if (v < 0.3) {
    const t = v / 0.3;
    return `rgb(${Math.round(200 + t * 55)}, ${Math.round(60 - t * 20)}, ${Math.round(60 - t * 30)})`;
  }
  if (v < 0.6) {
    const t = (v - 0.3) / 0.3;
    return `rgb(${Math.round(255 - t * 60)}, ${Math.round(40 + t * 160)}, ${Math.round(30 + t * 10)})`;
  }
  const t = (v - 0.6) / 0.4;
  return `rgb(${Math.round(195 - t * 120)}, ${Math.round(200 - t * 80)}, ${Math.round(40 - t * 15)})`;
}

function heatTextColor(value) {
  return value > 0.5 ? '#1a1410' : '#d1c7a5';
}

export default function ScoringHeatmap({ neuralDimensionData, perIdeaStats }) {
  if (!neuralDimensionData || neuralDimensionData.length === 0) {
    return (
      <div className="text-[7px] text-[#7a5f4a] p-4 text-center">
        No neural scoring data yet. Run simulation to generate scores.
      </div>
    );
  }

  const statMap = {};
  if (perIdeaStats) {
    perIdeaStats.forEach(s => { statMap[s.typeId] = s; });
  }

  const sorted = [...neuralDimensionData].sort((a, b) => b.feasibility - a.feasibility);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[6px] border-collapse">
        <thead>
          <tr>
            <th className="text-left p-1 font-bold text-[7px] w-24">Idea</th>
            {DIMENSIONS.map(dim => (
              <th key={dim.id} className="text-center p-1 font-bold text-[5px] w-14"
                  title={dim.title}>
                {dim.label.split('\n').map((line, i) => <div key={i}>{line}</div>)}
              </th>
            ))}
            <th className="text-center p-1 font-bold text-[6px] w-12">Momentum</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((idea, i) => {
            const t = templateMap[idea.typeId];
            if (!t) return null;
            const stat = statMap[idea.typeId];
            const momentum = statMap[idea.typeId]
              ? Math.round((statMap[idea.typeId].alive / Math.max(1, statMap[idea.typeId].count)) * 100) / 100
              : 0;
            return (
              <tr key={idea.typeId}
                  className={`border-b border-[#7a5f4a]/50 ${i === 0 ? 'bg-[#c9a84c]/10' : ''}`}>
                <td className="p-1">
                  <span className="flex items-center gap-1">
                    <span>{t.icon}</span>
                    <span style={{ color: t.color }} className="font-bold text-[7px]">{t.name}</span>
                    {i === 0 && <span className="text-[8px]">👑</span>}
                  </span>
                </td>
                {DIMENSIONS.map(dim => {
                  const val = dim.id === 'feasibility'
                    ? idea.feasibility
                    : (idea.dimensions[dim.id] || 0.5);
                  return (
                    <td key={dim.id}
                        className="text-center p-1 font-bold text-[7px]"
                        style={{
                          backgroundColor: heatColor(val),
                          color: heatTextColor(val),
                        }}
                        title={`${t.name} — ${dim.title}: ${(val * 100).toFixed(0)}%`}>
                      {(val * 100).toFixed(0)}%
                    </td>
                  );
                })}
                <td className="text-center p-1 text-[6px]">
                  <div className="h-3 w-full bg-[#1a1410] rounded overflow-hidden">
                    <div className="h-full rounded transition-all duration-300"
                         style={{
                           width: `${momentum * 100}%`,
                           backgroundColor: t.color,
                         }} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="flex items-center justify-center gap-2 mt-2 text-[5px] text-[#7a5f4a]">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 inline-block" style={{ backgroundColor: heatColor(0.15) }} />
          Hard
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 inline-block" style={{ backgroundColor: heatColor(0.45) }} />
          Moderate
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 inline-block" style={{ backgroundColor: heatColor(0.75) }} />
          Easy/Ready
        </span>
      </div>
    </div>
  );
}
