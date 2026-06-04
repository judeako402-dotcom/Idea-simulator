import { useState } from 'react';

export default function SettingsPanel({
  mutationRate, populationSize, fastMode, paused,
  onMutationRateChange, onPopulationSizeChange, onFastModeChange,
  onClose,
}) {
  const [localMutRate, setLocalMutRate] = useState(mutationRate);
  const [localPopSize, setLocalPopSize] = useState(populationSize);
  const [localFastMode, setLocalFastMode] = useState(fastMode);

  const handleSave = () => {
    onMutationRateChange(localMutRate);
    onPopulationSizeChange(localPopSize);
    onFastModeChange(localFastMode);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
      <div className="pixel-panel p-4 text-[8px]" style={{ maxWidth: '400px', width: '90%' }}>
        <div className="text-[10px] font-bold text-center mb-3 border-b-2 border-[#544332] pb-2">
          ⚙ SIMULATION SETTINGS
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <div className="flex justify-between mb-1">
              <span>MUTATION RATE:</span>
              <span className="font-bold">{Math.round(localMutRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={Math.round(localMutRate * 100)}
              onChange={e => setLocalMutRate(Number(e.target.value) / 100)}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span>POPULATION SIZE:</span>
              <span className="font-bold">{localPopSize}</span>
            </div>
            <input
              type="range"
              min="10"
              max="500"
              step="10"
              value={localPopSize}
              onChange={e => setLocalPopSize(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={localFastMode}
              onChange={e => setLocalFastMode(e.target.checked)}
              className="w-4 h-4 accent-[#c9a84c]"
            />
            <span>FAST SIMULATION MODE (BYPASS CANVAS RENDERING)</span>
          </label>

          <div className="text-[6px] text-[#7a5f4a] border-t border-[#7a5f4a] pt-2 mt-1">
            Changes apply on next evolution cycle.
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button className="pixel-btn text-[7px] py-2 px-4" onClick={handleCancel}>
            CANCEL
          </button>
          <button className="pixel-btn gold text-[7px] py-2 px-4" onClick={handleSave}>
            SAVE
          </button>
        </div>
      </div>
    </div>
  );
}
