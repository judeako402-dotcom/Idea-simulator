import { useRef, useState, useCallback, useEffect } from 'react';
import SimulationEngine from '../engine/SimulationEngine.js';
import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';
import { LEVELS, DEFAULT_LEVEL } from '../engine/LevelDefinitions.js';
import { saveState, loadState } from '../utils/storage.js';

export function useSimulation() {
  const engineRef = useRef(null);
  const [simState, setSimState] = useState({
    generation: 0,
    activeIdeas: 0,
    apexFitness: 0,
    agents: [],
    obstacles: [],
    targetNode: { x: 750, y: 240 },
    paused: true,
    fastMode: false,
    perIdeaStats: [],
    generationHistory: [],
  });
  const [currentLevel, setCurrentLevel] = useState(DEFAULT_LEVEL);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new SimulationEngine();
    }
    return engineRef.current;
  }, []);

  const initSim = useCallback((level, activeIdeaTypes) => {
    const engine = getEngine();
    engine.stop();
    if (activeIdeaTypes && activeIdeaTypes.length > 0) {
      engine.setActiveIdeas(activeIdeaTypes);
    }
    engine.applyLevel(level);
    engine.spawnGeneration();
    engine.updateStats();
    setSimState(engine.getState());
    setCurrentLevel(level);
  }, [getEngine]);

  const startSim = useCallback(() => {
    const engine = getEngine();
    engine.onUpdate = (state) => setSimState({ ...state });
    engine.start();
  }, [getEngine]);

  const stopSim = useCallback(() => {
    const engine = getEngine();
    engine.stop();
  }, [getEngine]);

  const togglePause = useCallback(() => {
    const engine = getEngine();
    engine.togglePause();
    setSimState(s => ({ ...s, paused: engine.paused }));
  }, [getEngine]);

  const restartSim = useCallback(() => {
    const engine = getEngine();
    initSim(currentLevel, engine.activeIdeaTypes);
    startSim();
  }, [currentLevel, initSim, startSim, getEngine]);

  const setFastMode = useCallback((val) => {
    const engine = getEngine();
    engine.setFastMode(val);
    setSimState(s => ({ ...s, fastMode: val }));
  }, [getEngine]);

  const setPopulationSize = useCallback((n) => {
    const engine = getEngine();
    engine.setPopulationSize(n);
  }, [getEngine]);

  const setMutationRate = useCallback((r) => {
    const engine = getEngine();
    engine.setMutationRate(r);
  }, [getEngine]);

  const setSocketedItems = useCallback((items) => {
    const engine = getEngine();
    engine.setSocketedItems(items);
  }, [getEngine]);

  const saveSim = useCallback(() => {
    const engine = getEngine();
    const state = {
      simState: engine.getState(),
      currentLevel,
      populationSize: engine.populationSize,
      mutationRate: engine.mutationRate,
      fastMode: engine.fastMode,
      activeIdeaTypes: engine.activeIdeaTypes,
    };
    saveState(state);
  }, [getEngine, currentLevel]);

  const loadSim = useCallback(() => {
    const saved = loadState();
    if (!saved) return false;
    const engine = getEngine();
    engine.populationSize = saved.populationSize || 100;
    engine.mutationRate = saved.mutationRate || 0.05;
    engine.fastMode = saved.fastMode || false;
    if (saved.activeIdeaTypes) engine.setActiveIdeas(saved.activeIdeaTypes);
    setCurrentLevel(saved.currentLevel || DEFAULT_LEVEL);
    if (saved.simState) {
      engine.width = 800;
      engine.height = 480;
      engine.obstacles = saved.simState.obstacles || [];
      engine.targetNode = saved.simState.targetNode || { x: 750, y: 240 };
      engine.generation = saved.simState.generation || 0;
      engine.updateStats();
      setSimState(engine.getState());
    }
    return true;
  }, [getEngine]);

  useEffect(() => {
    return () => {
      const engine = engineRef.current;
      if (engine) engine.destroy();
    };
  }, []);

  return {
    simState,
    currentLevel,
    initSim,
    startSim,
    stopSim,
    togglePause,
    restartSim,
    setFastMode,
    setPopulationSize,
    setMutationRate,
    setSocketedItems,
    saveSim,
    loadSim,
    getEngine,
  };
}
