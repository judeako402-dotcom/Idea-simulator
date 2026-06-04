import { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from './components/TopBar.jsx';
import LeftNavigation from './components/LeftNavigation.jsx';
import SimulationCanvas from './components/SimulationCanvas.jsx';
import LevelsGrid from './components/LevelsGrid.jsx';
import InventoryMatrix from './components/InventoryMatrix.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import IdeaSelector from './components/IdeaSelector.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';
import { useSimulation } from './hooks/useSimulation.js';
import { DEFAULT_LEVEL } from './engine/LevelDefinitions.js';
import { IDEA_TEMPLATES } from './engine/IdeaTemplates.js';

export default function App() {
  const {
    simState, currentLevel, initSim, startSim, stopSim,
    togglePause, restartSim, setFastMode, setPopulationSize,
    setMutationRate, setSocketedItems, saveSim, loadSim, getEngine,
  } = useSimulation();

  const [showSettings, setShowSettings] = useState(false);
  const [socketedItems, setLocalSocketedItems] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 500, height: 350 });
  const simStarted = useRef(false);
  const activeIdeaTypes = useRef(IDEA_TEMPLATES.map(t => t.id));
  const [selectedIdeas, setSelectedIdeas] = useState(IDEA_TEMPLATES.map(t => t.id));
  const [phase, setPhase] = useState('setup');

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({
          width: Math.max(300, Math.floor(rect.width)),
          height: Math.max(250, Math.floor(rect.height)),
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleToggleIdea = useCallback((id) => {
    setSelectedIdeas(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  }, []);

  const handleStartAll = useCallback(() => {
    setSelectedIdeas(IDEA_TEMPLATES.map(t => t.id));
  }, []);

  const handleStartSimulation = useCallback(() => {
    if (selectedIdeas.length < 2) return;
    activeIdeaTypes.current = selectedIdeas;
    stopSim();
    simStarted.current = true;
    setPhase('simulating');
    initSim(currentLevel, selectedIdeas);
    startSim();
  }, [selectedIdeas, currentLevel, initSim, startSim, stopSim]);

  const handleTogglePause = useCallback(() => {
    if (simStarted.current) {
      togglePause();
    }
  }, [togglePause]);

  const handleRestart = useCallback(() => {
    simStarted.current = true;
    setPhase('simulating');
    setShowResults(false);
    stopSim();
    initSim(currentLevel, activeIdeaTypes.current);
    startSim();
  }, [currentLevel, initSim, startSim, stopSim]);

  const handleBackToSetup = useCallback(() => {
    stopSim();
    simStarted.current = false;
    setPhase('setup');
    setShowResults(false);
  }, [stopSim]);

  const handleLevelSelect = useCallback((level) => {
    if (simStarted.current) {
      stopSim();
      initSim(level, activeIdeaTypes.current);
      startSim();
    } else {
      initSim(level, selectedIdeas);
    }
  }, [initSim, startSim, stopSim, selectedIdeas]);

  const handleShowResults = useCallback(() => {
    setShowResults(true);
  }, []);

  const handleCloseResults = useCallback(() => {
    setShowResults(false);
  }, []);

  const handleSave = useCallback(() => {
    saveSim();
  }, [saveSim]);

  const handleLoad = useCallback(() => {
    stopSim();
    simStarted.current = false;
    setPhase('setup');
    setShowResults(false);
    setShowSettings(false);
    loadSim();
  }, [stopSim, loadSim]);

  const handleSocketChange = useCallback((items) => {
    setLocalSocketedItems(items);
    setSocketedItems(items);
  }, [setSocketedItems]);

  const handleOpenSettings = useCallback(() => {
    stopSim();
    setShowSettings(true);
  }, [stopSim]);

  const handleSettingsClose = useCallback(() => {
    setShowSettings(false);
    if (simStarted.current) {
      startSim();
    }
  }, [startSim]);

  const engine = getEngine();

  return (
    <div className="flex flex-col h-full w-full" style={{ backgroundColor: '#1a1410' }}>
      <TopBar
        generation={simState.generation}
        activeIdeas={simState.activeIdeas}
        apexFitness={simState.apexFitness}
      />

      {phase === 'setup' && (
        <IdeaSelector
          selectedIdeas={selectedIdeas}
          onToggleIdea={handleToggleIdea}
          onStartAll={handleStartAll}
          onStart={handleStartSimulation}
        />
      )}

      <div className="flex flex-1 overflow-hidden">
        <LeftNavigation
          paused={simState.paused}
          fastMode={simState.fastMode}
          onTogglePause={handleTogglePause}
          onRestart={handleRestart}
          onSave={handleSave}
          onLoad={handleLoad}
          onOpenSettings={handleOpenSettings}
          currentLevel={currentLevel}
          onShowResults={handleShowResults}
          hasResults={simStarted.current}
          onBackToSetup={handleBackToSetup}
          phase={phase}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex gap-0 flex-1 overflow-hidden">
            <div
              ref={containerRef}
              className="flex-1 flex items-center justify-center p-1 overflow-hidden"
              style={{ backgroundColor: '#2a1f14' }}
            >
              <SimulationCanvas
                simState={simState}
                width={canvasSize.width}
                height={canvasSize.height}
                activeIdeaTypes={activeIdeaTypes.current}
              />
            </div>

            {simStarted.current && (
              <div className="hidden lg:block">
                <StatsPanel
                  perIdeaStats={simState.perIdeaStats}
                  generation={simState.generation}
                  activeIdeas={simState.activeIdeas}
                  apexFitness={simState.apexFitness}
                  neuralDimensionData={simState.neuralDimensionData}
                  marketState={simState.marketState}
                />
              </div>
            )}
          </div>

          <div className="flex gap-1 p-1" style={{ borderTop: '4px solid #544332', backgroundColor: '#1a1410' }}>
            <div className="flex-1 min-w-0">
              <LevelsGrid
                currentLevel={currentLevel}
                onSelect={handleLevelSelect}
                active={true}
              />
            </div>
            <div className="flex-1 min-w-0">
              <InventoryMatrix
                socketedItems={socketedItems}
                onSocketChange={handleSocketChange}
                active={simStarted.current}
              />
            </div>
          </div>
        </div>
      </div>

      {showSettings && (
        <SettingsPanel
          mutationRate={engine.mutationRate}
          populationSize={engine.populationSize}
          fastMode={engine.fastMode}
          paused={simState.paused}
          onMutationRateChange={(v) => { engine.setMutationRate(v); setMutationRate(v); }}
          onPopulationSizeChange={(v) => { engine.setPopulationSize(v); setPopulationSize(v); }}
          onFastModeChange={(v) => { engine.setFastMode(v); setFastMode(v); }}
          onClose={handleSettingsClose}
        />
      )}

      {showResults && (
        <ResultsDashboard
          generationHistory={simState.generationHistory}
          perIdeaStats={simState.perIdeaStats}
          neuralDimensionData={simState.neuralDimensionData}
          marketState={simState.marketState}
          activeIdeaTypes={activeIdeaTypes.current}
          onClose={handleCloseResults}
          onRestart={handleRestart}
          onBackToSetup={handleBackToSetup}
        />
      )}

      <div className="fixed bottom-2 left-2 z-10 flex gap-1">
        {phase === 'simulating' && simStarted.current && (
          <button
            className="pixel-btn gold text-[7px] px-2 py-1"
            onClick={handleShowResults}
          >
            📊 VIEW RESULTS
          </button>
        )}
      </div>
    </div>
  );
}
