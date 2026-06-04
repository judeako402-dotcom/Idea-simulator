import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

export default function StatsPanel({
  perIdeaStats, generation, activeIdeas, apexFitness,
  neuralDimensionData, marketState,
}) {
  if (!perIdeaStats || perIdeaStats.length === 0) {
    return (
      <div className="pixel-panel p-2 text-[6px] text-[#7a5f4a] text-center" style={{ minWidth: '180px', borderLeft: '4px solid #544332' }}>
        <div className="font-bold text-[7px] mb-1">📊 LIVE STATS</div>
        <div>Start simulation to see stats</div>
      </div>
    );
  }

  const topIdea = perIdeaStats[0];
  const topTemplate = topIdea ? templateMap[topIdea.typeId] : null;
  const domType = marketState?.dominantIdeaType;
  const domTemplate = domType ? templateMap[domType] : null;

  const ndMap = {};
  if (neuralDimensionData) {
    neuralDimensionData.forEach(d => { ndMap[d.typeId] = d; });
  }

  return (
    <div className="pixel-panel p-2 flex flex-col gap-1.5 text-[6px]"
         style={{ minWidth: '180px', borderLeft: '4px solid #544332' }}>
      <div className="font-bold text-[7px] text-center border-b border-[#7a5f4a] pb-1">
        📊 LIVE STATS
      </div>

      <div className="grid grid-cols-2 gap-1 text-[6px]">
        <div className="bg-[#e8dfc5] p-1 rounded">
          <div className="text-[#7a5f4a]">Generation</div>
          <div className="font-bold text-[9px]">{generation}</div>
        </div>
        <div className="bg-[#e8dfc5] p-1 rounded">
          <div className="text-[#7a5f4a]">Alive</div>
          <div className="font-bold text-[9px]">{activeIdeas}</div>
        </div>
      </div>

      <div className="font-bold text-[6px] text-[#7a5f4a] mt-1">🏆 LEADERBOARD</div>

      <div className="flex flex-col gap-0.5">
        {perIdeaStats.slice(0, 5).map((stat, i) => {
          const t = templateMap[stat.typeId];
          if (!t) return null;
          const nd = ndMap[stat.typeId];
          const feasibility = nd?.feasibility ?? stat.avgFeasibility ?? 0.5;
          const barWidth = perIdeaStats[0].avgFitness > 0
            ? Math.max(5, (stat.avgFitness / perIdeaStats[0].avgFitness) * 100)
            : 0;
          return (
            <div key={stat.typeId} className="flex items-center gap-1">
              <span className="text-[10px] w-4">{t.icon}</span>
              <div className="flex-1">
                <div className="flex justify-between text-[5px]">
                  <span style={{ color: t.color }} className="font-bold truncate max-w-[55px]">
                    {t.name}
                  </span>
                  <span className="text-[#2a1f14]">{stat.avgFitness}</span>
                </div>
                <div className="h-1.5 bg-[#1a1410] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: t.color,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[4px] text-[#7a5f4a]">
                  <span>Neural: {(feasibility * 100).toFixed(0)}%</span>
                  <span>{stat.successRate}% success</span>
                </div>
              </div>
              {i === 0 && <span className="text-[8px]">👑</span>}
            </div>
          );
        })}
      </div>

      {domTemplate && (
        <div className="border-t border-[#7a5f4a] pt-1 mt-1">
          <div className="text-[5px] text-[#7a5f4a]">📈 Market Momentum</div>
          <div className="text-[6px] flex items-center gap-1">
            <span>{domTemplate.icon}</span>
            <span style={{ color: domTemplate.color }} className="font-bold">{domTemplate.name}</span>
            <span className="text-[5px] text-[#7a5f4a]">
              ({marketState ? Math.round(marketState.trendStrength * 100) : 0}%)
            </span>
          </div>
        </div>
      )}

      {topTemplate && (
        <div className="bg-[#2a1f14] text-[#c9a84c] text-[5px] p-1 rounded text-center mt-1">
          🧠 Neural Net says: {topTemplate.icon} {topTemplate.name}
          <br />({apexFitness} fitness)
        </div>
      )}
    </div>
  );
}
