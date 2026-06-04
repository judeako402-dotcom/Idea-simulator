import { LEVELS } from '../engine/LevelDefinitions.js';

export default function LevelsGrid({ currentLevel, onSelect, active }) {
  return (
    <div className="pixel-panel p-2" style={{ borderTop: '4px solid #544332' }}>
      <div className="text-[6px] text-[#7a5f4a] text-center mb-1 border-b-2 border-[#7a5f4a] pb-1">
        LEVELS
      </div>
      <div className="grid grid-cols-3 gap-1">
        {LEVELS.map(level => (
          <button
            key={level.id}
            className={`pixel-btn text-[5px] p-1 text-center leading-tight ${
              currentLevel?.id === level.id ? '!bg-[#c9a84c] !text-[#1a1410]' : ''
            }`}
            onClick={() => onSelect(level)}
            disabled={!active}
            style={{ minHeight: '32px' }}
          >
            <div className="font-bold">{level.id}</div>
            <div>{level.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
