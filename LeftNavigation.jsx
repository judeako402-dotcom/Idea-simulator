export default function LeftNavigation({
  paused, fastMode, onTogglePause, onRestart, onSave, onLoad,
  onOpenSettings, currentLevel, onShowResults, hasResults,
  onBackToSetup, phase,
}) {
  return (
    <div className="pixel-panel flex flex-col gap-2 p-2"
         style={{ width: '140px', minWidth: '140px', borderRight: '4px solid #544332' }}>
      <div className="text-[6px] text-[#7a5f4a] text-center mb-1 border-b-2 border-[#7a5f4a] pb-1">
        NAVIGATION
      </div>

      {phase === 'simulating' && (
        <button className="pixel-btn w-full text-[7px] py-2 px-2" onClick={onTogglePause}>
          {paused ? '▶ RESUME' : '⏸ PAUSE'}
        </button>
      )}

      <button className="pixel-btn w-full text-[7px] py-2 px-2" onClick={onRestart}>
        🔄 RESTART
      </button>

      {hasResults && (
        <button className="pixel-btn gold w-full text-[7px] py-2 px-2" onClick={onShowResults}>
          📊 RESULTS
        </button>
      )}

      <button className="pixel-btn w-full text-[7px] py-2 px-2" onClick={onSave}>
        💾 SAVE
      </button>

      <button className="pixel-btn w-full text-[7px] py-2 px-2" onClick={onLoad}>
        📂 LOAD
      </button>

      <button className="pixel-btn w-full text-[7px] py-2 px-2" onClick={onOpenSettings}>
        ⚙ SETTINGS
      </button>

      <button className="pixel-btn w-full text-[7px] py-2 px-2 mt-1" onClick={onBackToSetup}>
        ⬅ SETUP
      </button>

      {fastMode && (
        <div className="text-[6px] text-[#b03a3a] text-center mt-1 animate-pulse">
          ⚡ FAST MODE
        </div>
      )}

      <div className="mt-auto border-t-2 border-[#7a5f4a] pt-2">
        <div className="text-[6px] text-[#7a5f4a] text-center mb-1">
          LEVEL
        </div>
        <div className="text-[7px] text-[#2a1f14] text-center font-bold">
          {currentLevel?.name || 'N/A'}
        </div>
        <div className="text-[5px] text-[#7a5f4a] text-center mt-1 leading-tight">
          {currentLevel?.desc || ''}
        </div>
      </div>
    </div>
  );
}
