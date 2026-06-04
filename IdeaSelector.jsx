import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';

export default function IdeaSelector({ selectedIdeas, onToggleIdea, onStartAll, onStart }) {
  const allSelected = selectedIdeas.length === IDEA_TEMPLATES.length;

  return (
    <div className="pixel-panel p-3" style={{ borderBottom: '4px solid #544332' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[9px] font-bold text-[#2a1f14]">
          🧠 SELECT IDEAS TO COMPETE
        </div>
        <div className="text-[6px] text-[#7a5f4a]">
          {selectedIdeas.length}/{IDEA_TEMPLATES.length} selected
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-2">
        {IDEA_TEMPLATES.map(template => {
          const isSelected = selectedIdeas.includes(template.id);
          return (
            <button
              key={template.id}
              className={`pixel-btn flex items-center gap-1.5 px-2 py-1.5 text-[7px] transition-all ${
                isSelected
                  ? '!border-[#c9a84c] !shadow-[0_0_0_2px_rgba(201,168,76,0.5)]'
                  : 'opacity-50'
              }`}
              onClick={() => onToggleIdea(template.id)}
              title={template.desc}
              style={{
                borderColor: isSelected ? template.color : undefined,
                minWidth: '90px',
              }}
            >
              <span className="text-[12px]">{template.icon}</span>
              <div className="text-left leading-tight">
                <div className="font-bold" style={{ color: template.color }}>
                  {template.name}
                </div>
                <div className="text-[5px] text-[#7a5f4a]">{template.category}</div>
              </div>
              {isSelected && (
                <span className="text-[8px] ml-auto" style={{ color: template.color }}>✓</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 items-center">
        <button
          className="pixel-btn gold text-[8px] py-2 px-4 font-bold"
          onClick={onStart}
          disabled={selectedIdeas.length < 2}
          style={{
            opacity: selectedIdeas.length < 2 ? 0.5 : 1,
            cursor: selectedIdeas.length < 2 ? 'not-allowed' : 'pointer',
          }}
        >
          {selectedIdeas.length < 2
            ? 'SELECT 2+ IDEAS TO START'
            : `▶ START BATTLE (${selectedIdeas.length} IDEAS)`}
        </button>

        <button
          className="pixel-btn text-[7px] py-1.5 px-3"
          onClick={onStartAll}
        >
          ALL IDEAS
        </button>

        <div className="text-[6px] text-[#7a5f4a] ml-2">
          Click ideas to toggle. Need 2+ to start.
        </div>
      </div>
    </div>
  );
}
