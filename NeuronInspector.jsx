import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';

const INPUT_NAMES = ['Speed', 'Resilience', 'Efficiency', 'Pathing', 'Market\nTrend', 'Scarcity', 'Compet.'];
const NEURON_NAMES = ['Tech\nDiff', 'Resource\nCost', 'Time to\nMarket', 'Market\nReady', 'Team\nFit'];

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

function NeuronCircle({ name, activation, color, isOutput }) {
  const size = isOutput ? 48 : 40;
  const intensity = Math.max(0.2, Math.abs(activation || 0));
  const fillColor = activation >= 0
    ? `rgba(34,197,94,${intensity})`
    : `rgba(239,68,68,${intensity * 0.7})`;

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className="rounded-full flex items-center justify-center border-2 text-[5px] font-bold leading-tight text-center px-1"
        style={{
          width: size,
          height: size,
          backgroundColor: fillColor,
          borderColor: color || '#544332',
          color: intensity > 0.5 ? '#1a1410' : '#d1c7a5',
          transition: 'all 0.3s',
        }}
      >
        {name}
      </div>
      {activation !== undefined && (
        <div className="text-[5px] text-[#7a5f4a]">
          {(activation * 100).toFixed(0)}%
        </div>
      )}
    </div>
  );
}

function ConnectionLine({ fromX, fromY, toX, toY, weight, isActive }) {
  const thickness = Math.max(1, Math.abs(weight || 0.1) * 8);
  const opacity = isActive ? Math.max(0.3, Math.abs(weight || 0)) : 0.15;
  const color = (weight || 0) >= 0 ? '#22c55e' : '#ef4444';

  return (
    <line
      x1={fromX} y1={fromY}
      x2={toX} y2={toY}
      stroke={color}
      strokeWidth={thickness}
      strokeOpacity={opacity}
    />
  );
}

export default function NeuronInspector({ neuralDimensionData, marketState, activeIdeaTypes }) {
  if (!neuralDimensionData || neuralDimensionData.length === 0) {
    return (
      <div className="text-[7px] text-[#7a5f4a] p-4 text-center">
        Run simulation to see neuron activation.
      </div>
    );
  }

  const topIdea = neuralDimensionData.sort((a, b) => b.feasibility - a.feasibility)[0];
  if (!topIdea) return null;

  const hasMarket = marketState && marketState.dominantIdeaType;
  const domTemplate = hasMarket ? templateMap[marketState.dominantIdeaType] : null;

  return (
    <div className="flex flex-col gap-2 text-[6px]">
      <div className="text-[7px] font-bold text-center border-b border-[#7a5f4a] pb-1">
        🧠 NEURAL SCORING NETWORK
      </div>

      <div className="flex items-center justify-center gap-1 text-[5px] text-[#7a5f4a] mb-1">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
          Positive weight
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
          Negative weight
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 border border-[#544332] rounded inline-block" />
          Activation level
        </span>
      </div>

      <div className="bg-[#2a1f14] p-2 rounded" style={{ minHeight: '200px' }}>
        <svg width="100%" height="180" viewBox="0 0 400 180" className="w-full">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {[0, 1, 2, 3, 4, 5, 6].map((inputIdx) => {
            return [0, 1, 2, 3, 4].map((neuronIdx) => {
              const x1 = 30;
              const y1 = 15 + inputIdx * 23;
              const x2 = 170;
              const y2 = 15 + neuronIdx * 33;
              const weight = topIdea.dimensions
                ? (topIdea.dimensions.techDiff || 0.5) * (1 - neuronIdx * 0.15) * (1 - inputIdx * 0.05)
                : 0.2;
              return (
                <ConnectionLine
                  key={`${inputIdx}-${neuronIdx}`}
                  fromX={x1} fromY={y1}
                  toX={x2} toY={y2}
                  weight={weight}
                  isActive={topIdea.feasibility > 0.4}
                />
              );
            });
          })}

          {[0, 1, 2, 3, 4].map((neuronIdx) => {
            const x1 = 250;
            const y1 = 15 + neuronIdx * 33;
            const x2 = 350;
            const y2 = 85;
            const weight = 0.2 + neuronIdx * 0.05;
            return (
              <ConnectionLine
                key={`out-${neuronIdx}`}
                fromX={x1} fromY={y1}
                toX={x2} toY={y2}
                weight={weight}
                isActive={topIdea.feasibility > 0.4}
              />
            );
          })}

          {INPUT_NAMES.map((name, i) => (
            <text key={name} x={0} y={19 + i * 23}
                  fill="#d1c7a5" fontSize="6" fontFamily="monospace">
              {name}
            </text>
          ))}

          {NEURON_NAMES.map((name, i) => (
            <text key={name} x={205} y={19 + i * 33}
                  fill="#7a5f4a" fontSize="5" fontFamily="monospace">
              {name.replace('\n', ' ')}
            </text>
          ))}

          {[0, 1, 2, 3, 4].map((neuronIdx) => {
            const cx = 245;
            const cy = 15 + neuronIdx * 33;
            const vals = ['techDiff', 'resCost', 'timeMarket', 'marketRdy', 'teamFit'];
            const activation = topIdea.dimensions ? topIdea.dimensions[vals[neuronIdx]] || 0.5 : 0.5;
            const actVal = (activation - 0.5) * 2;
            return (
              <circle key={neuronIdx} cx={cx} cy={cy} r="8"
                      fill={actVal >= 0 ? `rgba(34,197,94,${Math.abs(actVal)})` : `rgba(239,68,68,${Math.abs(actVal) * 0.7})`}
                      stroke="#544332" strokeWidth="1"
                      filter="url(#glow)" />
            );
          })}

          <circle cx="370" cy="85" r="12"
                  fill={`rgba(201,168,76,${topIdea.feasibility})`}
                  stroke="#c9a84c" strokeWidth="2"
                  filter="url(#glow)" />
          <text x="363" y="88" fill="#1a1410" fontSize="5" fontFamily="monospace"
                fontWeight="bold">
            {(topIdea.feasibility * 100).toFixed(0)}%
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-1 text-[5px] mt-1">
        <div className="bg-[#e8dfc5] p-1 rounded">
          <div className="text-[#7a5f4a]">🎯 Top Scorer</div>
          <div className="font-bold text-[7px]" style={{ color: topIdea.color }}>
            {topIdea.icon} {topIdea.name}
          </div>
          <div className="text-[#2a1f14]">Feasibility: {(topIdea.feasibility * 100).toFixed(0)}%</div>
        </div>
        <div className="bg-[#e8dfc5] p-1 rounded">
          <div className="text-[#7a5f4a]">📈 Market Momentum</div>
          <div className="font-bold text-[7px]" style={{ color: domTemplate?.color || '#7a5f4a' }}>
            {domTemplate ? `${domTemplate.icon} ${domTemplate.name}` : 'Stable'}
          </div>
          <div className="text-[#2a1f14]">
            Strength: {marketState ? Math.round(marketState.trendStrength * 100) : 0}%
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mt-1">
        {['techDiff', 'resCost', 'timeMarket', 'marketRdy', 'teamFit'].map((dim, i) => {
          const labels = ['Tech Diff', 'Res Cost', 'Time Market', 'Market Ready', 'Team Fit'];
          const val = topIdea.dimensions ? topIdea.dimensions[dim] : 0.5;
          return (
            <div key={dim} className="flex-1 min-w-[60px] bg-[#e8dfc5] p-1 rounded text-center">
              <div className="text-[4px] text-[#7a5f4a]">{labels[i]}</div>
              <div className="text-[8px] font-bold">{(val * 100).toFixed(0)}%</div>
            </div>
          );
        })}
      </div>

      <div className="text-[5px] text-[#7a5f4a] text-center mt-1 border-t border-[#7a5f4a] pt-1">
        Higher neuron activation (green) = the network thinks this dimension is strong for the idea.
        Red = weakness. Weights mutate every 5 generations.
      </div>
    </div>
  );
}
