import { useState } from 'react';
import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import ScoringHeatmap from './ScoringHeatmap.jsx';
import NeuronInspector from './NeuronInspector.jsx';

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

const TABS = [
  { id: 'fitness', label: '📊 Fitness' },
  { id: 'trend', label: '📈 Trend' },
  { id: 'heatmap', label: '🔬 Neural Score' },
  { id: 'neuron', label: '🧠 Network' },
  { id: 'table', label: '📋 Metrics' },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload) return null;
  return (
    <div className="pixel-panel p-2 text-[6px]" style={{ border: '2px solid #544332' }}>
      <div className="font-bold text-[7px] mb-1">{label}</div>
      {payload.map(entry => {
        const typeId = entry.name.replace(/_fitness|_success|_feasibility|_.+$/, '');
        const t = templateMap[typeId];
        return (
          <div key={entry.name} className="flex items-center gap-1">
            <span style={{ color: entry.color }}>{t?.icon || ''}</span>
            <span style={{ color: entry.color }}>{entry.value}</span>
          </div>
        );
      })}
    </div>
  );
}

function ResultsBarChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="text-[7px] text-[#7a5f4a] p-4 text-center">No data yet. Run simulation first.</div>;
  }

  const latest = data[data.length - 1] || {};
  const chartData = Object.keys(latest)
    .filter(k => k.endsWith('_fitness'))
    .map(k => {
      const typeId = k.replace('_fitness', '');
      const t = templateMap[typeId];
      return {
        name: t?.name || typeId,
        fitness: latest[k] || 0,
        fill: t?.color || '#888',
        icon: t?.icon || '?',
      };
    })
    .sort((a, b) => b.fitness - a.fitness);

  return (
    <div className="w-full h-48">
      <ResponsiveContainer>
        <BarChart data={chartData} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="#544332" />
          <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#2a1f14' }} />
          <YAxis tick={{ fontSize: 8, fill: '#2a1f14' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="fitness" radius={[2, 2, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ResultsLineChart({ data }) {
  if (!data || data.length < 2) {
    return <div className="text-[7px] text-[#7a5f4a] p-4 text-center">Need 2+ generations for trend data.</div>;
  }

  const typeIds = [...new Set(data.flatMap(d =>
    Object.keys(d).filter(k => k.endsWith('_fitness')).map(k => k.replace('_fitness', ''))
  ))];

  return (
    <div className="w-full h-48">
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#544332" />
          <XAxis
            dataKey="generation"
            tick={{ fontSize: 8, fill: '#2a1f14' }}
            label={{ value: 'Generation', position: 'insideBottom', fontSize: 7, offset: -5 }}
          />
          <YAxis tick={{ fontSize: 8, fill: '#2a1f14' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '7px' }}
            formatter={(value) => {
              const typeId = value.replace('_fitness', '');
              const t = templateMap[typeId];
              return t ? `${t.icon} ${t.name}` : value;
            }}
          />
          {typeIds.map(typeId => {
            const t = templateMap[typeId];
            return (
              <Line
                key={typeId}
                type="monotone"
                dataKey={`${typeId}_fitness`}
                stroke={t?.color || '#888'}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ResultsTable({ perIdeaStats }) {
  if (!perIdeaStats || perIdeaStats.length === 0) return null;

  const sorted = [...perIdeaStats].sort((a, b) => b.avgFitness - a.avgFitness);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[6px] border-collapse">
        <thead>
          <tr className="border-b-2 border-[#544332]">
            <th className="text-left p-1 font-bold">Rank</th>
            <th className="text-left p-1 font-bold">Idea</th>
            <th className="text-right p-1 font-bold">Fitness</th>
            <th className="text-right p-1 font-bold">Success%</th>
            <th className="text-right p-1 font-bold">Feasibility</th>
            <th className="text-right p-1 font-bold">Avg Energy</th>
            <th className="text-right p-1 font-bold">DNA</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((stat, i) => {
            const t = templateMap[stat.typeId];
            if (!t) return null;
            return (
              <tr key={stat.typeId} className={`border-b border-[#7a5f4a] ${i === 0 ? 'bg-[#c9a84c]/20' : ''}`}>
                <td className="p-1">{i === 0 ? '👑' : `#${i + 1}`}</td>
                <td className="p-1">
                  <span className="flex items-center gap-1">
                    <span>{t.icon}</span>
                    <span style={{ color: t.color }} className="font-bold">{t.name}</span>
                  </span>
                </td>
                <td className="text-right p-1 font-bold">{stat.avgFitness}</td>
                <td className="text-right p-1">{stat.successRate}%</td>
                <td className="text-right p-1">
                  {stat.avgFeasibility ? `${(stat.avgFeasibility * 100).toFixed(0)}%` : '-'}
                </td>
                <td className="text-right p-1">{stat.avgEnergy}</td>
                <td className="text-right p-1 text-[5px]">
                  <span title={`Speed: ${t.dna[0].toFixed(1)}, Resilience: ${t.dna[1].toFixed(1)}, Efficiency: ${t.dna[2].toFixed(1)}, Pathing: ${t.dna[3].toFixed(1)}`}>
                    {t.dna.map(v => v.toFixed(1)).join(', ')}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ResultsDashboard({
  generationHistory, perIdeaStats, neuralDimensionData, marketState,
  activeIdeaTypes, onClose, onRestart, onBackToSetup,
}) {
  const [activeTab, setActiveTab] = useState('fitness');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="pixel-panel p-3 mx-2" style={{ maxWidth: '850px', width: '95%', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="flex items-center justify-between mb-2 border-b-2 border-[#544332] pb-2">
          <div className="text-[10px] font-bold flex items-center gap-2">
            📈 SIMULATION RESULTS
          </div>
          <div className="flex gap-1">
            <button className="pixel-btn text-[6px] px-2 py-1" onClick={onRestart}>🔄 RERUN</button>
            <button className="pixel-btn text-[6px] px-2 py-1" onClick={onBackToSetup}>⬅ SETUP</button>
            <button className="pixel-btn text-[6px] px-2 py-1" onClick={onClose}>✕ CLOSE</button>
          </div>
        </div>

        <div className="flex gap-1 mb-2 flex-wrap">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`pixel-btn text-[6px] px-2 py-1 ${
                activeTab === tab.id ? '!bg-[#c9a84c] !text-[#1a1410]' : ''
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'fitness' && (
          <div>
            <div className="text-[7px] font-bold mb-1">🏆 FINAL FITNESS (Last Generation)</div>
            <ResultsBarChart data={generationHistory} />
          </div>
        )}

        {activeTab === 'trend' && (
          <div>
            <div className="text-[7px] font-bold mb-1">📈 FITNESS TREND (Across Generations)</div>
            <ResultsLineChart data={generationHistory} />
          </div>
        )}

        {activeTab === 'heatmap' && (
          <div>
            <div className="text-[7px] font-bold mb-1">🔬 NEURAL SCORING HEATMAP</div>
            <div className="text-[5px] text-[#7a5f4a] mb-1">
              Red = difficult/weak, Yellow = moderate, Green = easy/ready for this dimension.
              The neural network evaluates each idea across 5 dimensions.
            </div>
            <ScoringHeatmap
              neuralDimensionData={neuralDimensionData}
              perIdeaStats={perIdeaStats}
            />
          </div>
        )}

        {activeTab === 'neuron' && (
          <div>
            <NeuronInspector
              neuralDimensionData={neuralDimensionData}
              marketState={marketState}
              activeIdeaTypes={activeIdeaTypes}
            />
          </div>
        )}

        {activeTab === 'table' && (
          <div>
            <div className="text-[7px] font-bold mb-1">📋 DETAILED METRICS</div>
            <ResultsTable perIdeaStats={perIdeaStats} />

            {perIdeaStats && perIdeaStats.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-1 mt-2">
                {perIdeaStats.slice(0, 4).map(stat => {
                  const t = templateMap[stat.typeId];
                  if (!t) return null;
                  return (
                    <div key={stat.typeId} className="bg-[#e8dfc5] p-1.5 rounded text-center"
                         style={{ borderLeft: `3px solid ${t.color}` }}>
                      <div className="text-[10px]">{t.icon}</div>
                      <div className="text-[6px] font-bold" style={{ color: t.color }}>{t.name}</div>
                      <div className="text-[8px] font-bold">{stat.avgFitness}</div>
                      <div className="text-[5px] text-[#7a5f4a]">fitness</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center mt-2">
          <div className="text-[5px] text-[#7a5f4a] text-center">
            Fitness = Survival (30%) + Neural Feasibility (70%). Heatmap shows the neural network's raw dimension scores.
          </div>
        </div>
      </div>
    </div>
  );
}
