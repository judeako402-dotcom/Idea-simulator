import HumanIdeaAgent from './HumanIdeaAgent.js';
import GeneticAlgorithm from './GeneticAlgorithm.js';
import NeuralScorer from './NeuralScorer.js';
import MarketSimulator from './MarketSimulator.js';
import { IDEA_TEMPLATES } from './IdeaTemplates.js';

export default class SimulationEngine {
  constructor() {
    this.width = 800;
    this.height = 480;
    this.populationSize = 100;
    this.mutationRate = 0.05;
    this.generation = 0;
    this.agents = [];
    this.obstacles = [];
    this.targetNode = { x: 750, y: 240 };
    this.paused = true;
    this.fastMode = false;
    this.running = false;
    this.animFrameId = null;
    this.ga = new GeneticAlgorithm(this.populationSize, this.mutationRate);
    this.activeIdeas = 0;
    this.apexFitness = 0;
    this.socketedItems = [];
    this.onUpdate = null;
    this.lastTime = 0;
    this.frictionOverride = 0;

    this.activeIdeaTypes = [];
    this.generationHistory = [];
    this.totalSimulationTime = 0;
    this.lastTimestamp = 0;

    this.neuralScorer = new NeuralScorer();
    this.market = new MarketSimulator();
    this.useNeuralScoring = true;
  }

  setActiveIdeas(ideaTypeIds) {
    this.activeIdeaTypes = ideaTypeIds;
  }

  init(level) {
    this.agents = [];
    this.generation = 0;
    this.generationHistory = [];
    this.totalSimulationTime = 0;
    this.market.reset();
    this.neuralScorer.resetToSeed();
    this.applyLevel(level);
    this.spawnGeneration();
  }

  applyLevel(level) {
    const w = this.width;
    const h = this.height;
    this.obstacles = level.obstacles.map(o => ({
      x: o.x * w,
      y: o.y * h,
      w: o.w * w,
      h: o.h * h,
      severity: o.severity,
    }));
    this.targetNode = { x: w - 50, y: level.targetY * h };
  }

  spawnGeneration() {
    const activeTypes = this.activeIdeaTypes.length > 0
      ? this.activeIdeaTypes
      : IDEA_TEMPLATES.map(t => t.id);

    const agentsPerType = Math.floor(this.populationSize / activeTypes.length);
    const extra = this.populationSize - (agentsPerType * activeTypes.length);

    this.agents = [];
    activeTypes.forEach((typeId, i) => {
      const count = agentsPerType + (i < extra ? 1 : 0);
      for (let j = 0; j < count; j++) {
        this.agents.push(new HumanIdeaAgent(this.width, this.height, null, typeId));
      }
    });

    this.generation++;
    this.applySocketedItems();
  }

  evolveGeneration() {
    this.market.update(this.agents);

    if (this.useNeuralScoring) {
      this.scoreAllAgentsNeurally();
    }

    const byType = {};
    this.agents.forEach(a => {
      if (!byType[a.ideaType]) byType[a.ideaType] = [];
      byType[a.ideaType].push(a);
    });

    const newAgents = [];
    Object.entries(byType).forEach(([typeId, typeAgents]) => {
      if (typeAgents.length < 2) {
        for (let j = 0; j < typeAgents.length; j++) {
          newAgents.push(new HumanIdeaAgent(this.width, this.height, null, typeId));
        }
        return;
      }
      const newDNA = this.ga.evolve(typeAgents);
      newDNA.forEach(dna => {
        const agent = new HumanIdeaAgent(this.width, this.height, dna, typeId);
        newAgents.push(agent);
      });
    });

    while (newAgents.length < this.populationSize) {
      const typeId = this.activeIdeaTypes.length > 0
        ? this.activeIdeaTypes[Math.floor(Math.random() * this.activeIdeaTypes.length)]
        : IDEA_TEMPLATES[Math.floor(Math.random() * IDEA_TEMPLATES.length)].id;
      newAgents.push(new HumanIdeaAgent(this.width, this.height, null, typeId));
    }

    this.agents = newAgents.slice(0, this.populationSize);
    this.generation++;
    this.applySocketedItems();

    if (this.useNeuralScoring && this.generation % 5 === 0) {
      this.neuralScorer.mutateWeights();
    }
  }

  scoreAllAgentsNeurally() {
    const marketTrend = this.market.getMarketTrend();
    this.agents.forEach(agent => {
      const inputs = this.market.getInputFeatures(agent, { id: this.generation });
      const scores = this.neuralScorer.evaluate(inputs);
      agent.setNeuralScores(scores);
    });
  }

  applySocketedItems() {
    if (!this.socketedItems.length) return;
    let mutRateBonus = 0;
    let energyBonus = 0;
    const dnaBonuses = [0, 0, 0, 0];
    let dnaAllBonus = 0;

    this.socketedItems.forEach(item => {
      const e = item.effect;
      switch (e.type) {
        case 'mutationRate': mutRateBonus += e.value; break;
        case 'energyBonus': energyBonus += e.value; break;
        case 'dnaBonus': dnaBonuses[e.gene] += e.value; break;
        case 'dnaAll': dnaAllBonus += e.value; break;
      }
    });

    this.ga.mutationRate = Math.max(0.001, this.mutationRate + mutRateBonus);

    this.agents.forEach(agent => {
      if (energyBonus > 0) agent.energy += energyBonus;
      if (dnaAllBonus > 0) {
        agent.dna[0] += dnaAllBonus * 0.3;
        agent.dna[1] += dnaAllBonus * 0.3;
        agent.dna[2] += dnaAllBonus * 0.3;
      }
      if (dnaBonuses[0]) agent.dna[0] += dnaBonuses[0];
      if (dnaBonuses[1]) agent.dna[1] += dnaBonuses[1];
      if (dnaBonuses[2]) agent.dna[2] += dnaBonuses[2];
      if (dnaBonuses[3]) agent.dna[3] += dnaBonuses[3];
    });
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this.lastTimestamp = this.lastTime;
    this.loop(this.lastTime);
  }

  stop() {
    this.running = false;
    this.paused = true;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  loop(timestamp) {
    if (!this.running) return;

    const dt = timestamp - this.lastTime;
    this.lastTime = timestamp;
    if (!this.paused) {
      this.totalSimulationTime += dt;
    }

    if (!this.fastMode) {
      this.lastTimestamp = timestamp;
      this.updateAgents();
      this.updateStats();
      if (this.onUpdate) this.onUpdate(this.getState());
    }

    this.animFrameId = requestAnimationFrame((ts) => this.loop(ts));

    if (this.fastMode) {
      for (let i = 0; i < 10; i++) {
        this.updateAgents();
      }
      this.updateStats();
      if (this.onUpdate) this.onUpdate(this.getState());
    }
  }

  updateAgents() {
    const aliveCount = this.agents.filter(a => !a.isDead && !a.hasSucceeded).length;

    if (aliveCount === 0) {
      this.recordGenerationHistory();
      this.evolveGeneration();
      return;
    }

    this.frictionOverride = Math.sin(Date.now() / 10000) * 0.3 + 0.5;

    this.agents.forEach(agent => {
      if (this.frictionOverride > 0.7) {
        agent.vy += 0.05;
      }
      agent.update(this.obstacles, this.targetNode);
    });
  }

  recordGenerationHistory() {
    const byType = {};
    this.agents.forEach(a => {
      if (!byType[a.ideaType]) {
        byType[a.ideaType] = {
          count: 0, fitness: 0, success: 0, energy: 0,
          techDiff: 0, resCost: 0, timeMarket: 0,
          marketRdy: 0, teamFit: 0, feasibility: 0,
        };
      }
      const stats = byType[a.ideaType];
      stats.count++;
      stats.fitness += a.getFitness();
      stats.energy += a.energy;
      if (a.hasSucceeded) stats.success++;
      if (a.neuralScores) {
        stats.techDiff += a.neuralScores.techDiff || 0.5;
        stats.resCost += a.neuralScores.resCost || 0.5;
        stats.timeMarket += a.neuralScores.timeMarket || 0.5;
        stats.marketRdy += a.neuralScores.marketRdy || 0.5;
        stats.teamFit += a.neuralScores.teamFit || 0.5;
        stats.feasibility += a.neuralScores.feasibility || 0.5;
      }
    });

    const entry = {
      generation: this.generation,
      types: {},
    };

    Object.entries(byType).forEach(([typeId, stats]) => {
      const c = stats.count || 1;
      entry.types[typeId] = {
        avgFitness: Math.round((stats.fitness / c) * 10) / 10,
        successRate: Math.round((stats.success / c) * 100),
        avgEnergy: Math.round(stats.energy / c),
        count: stats.count,
        avgTechDiff: Math.round((stats.techDiff / c) * 1000) / 1000,
        avgResCost: Math.round((stats.resCost / c) * 1000) / 1000,
        avgTimeMarket: Math.round((stats.timeMarket / c) * 1000) / 1000,
        avgMarketRdy: Math.round((stats.marketRdy / c) * 1000) / 1000,
        avgTeamFit: Math.round((stats.teamFit / c) * 1000) / 1000,
        avgFeasibility: Math.round((stats.feasibility / c) * 1000) / 1000,
      };
    });

    this.generationHistory.push(entry);
  }

  updateStats() {
    this.activeIdeas = this.agents.filter(a => !a.isDead && !a.hasSucceeded).length;
    const fitnesses = this.agents.map(a => a.getFitness());
    this.apexFitness = fitnesses.length ? Math.round(Math.max(...fitnesses) * 10) / 10 : 0;
  }

  getPerIdeaStats() {
    const byType = {};
    this.agents.forEach(a => {
      if (!byType[a.ideaType]) {
        byType[a.ideaType] = {
          count: 0, alive: 0, dead: 0, success: 0,
          fitness: 0, energy: 0,
          techDiff: 0, resCost: 0, timeMarket: 0,
          marketRdy: 0, teamFit: 0, feasibility: 0,
        };
      }
      const stats = byType[a.ideaType];
      stats.count++;
      stats.fitness += a.getFitness();
      stats.energy += a.energy;
      if (a.isDead) stats.dead++;
      if (a.hasSucceeded) stats.success++;
      if (!a.isDead && !a.hasSucceeded) stats.alive++;
      if (a.neuralScores) {
        stats.techDiff += a.neuralScores.techDiff || 0.5;
        stats.resCost += a.neuralScores.resCost || 0.5;
        stats.timeMarket += a.neuralScores.timeMarket || 0.5;
        stats.marketRdy += a.neuralScores.marketRdy || 0.5;
        stats.teamFit += a.neuralScores.teamFit || 0.5;
        stats.feasibility += a.neuralScores.feasibility || 0.5;
      }
    });

    return Object.entries(byType).map(([typeId, stats]) => {
      const c = stats.count || 1;
      return {
        typeId,
        count: stats.count,
        alive: stats.alive,
        dead: stats.dead,
        success: stats.success,
        avgFitness: Math.round((stats.fitness / c) * 10) / 10,
        avgEnergy: Math.round(stats.energy / c),
        successRate: Math.round((stats.success / c) * 100),
        avgTechDiff: Math.round((stats.techDiff / c) * 1000) / 1000,
        avgResCost: Math.round((stats.resCost / c) * 1000) / 1000,
        avgTimeMarket: Math.round((stats.timeMarket / c) * 1000) / 1000,
        avgMarketRdy: Math.round((stats.marketRdy / c) * 1000) / 1000,
        avgTeamFit: Math.round((stats.teamFit / c) * 1000) / 1000,
        avgFeasibility: Math.round((stats.feasibility / c) * 1000) / 1000,
      };
    }).sort((a, b) => b.avgFitness - a.avgFitness);
  }

  getGenerationHistoryData() {
    return this.generationHistory.map(entry => {
      const row = { generation: entry.generation };
      Object.entries(entry.types).forEach(([typeId, stats]) => {
        row[`${typeId}_fitness`] = stats.avgFitness;
        row[`${typeId}_success`] = stats.successRate;
        row[`${typeId}_feasibility`] = stats.avgFeasibility;
        row[`${typeId}_techDiff`] = stats.avgTechDiff;
        row[`${typeId}_resCost`] = stats.avgResCost;
        row[`${typeId}_timeMarket`] = stats.avgTimeMarket;
        row[`${typeId}_marketRdy`] = stats.avgMarketRdy;
        row[`${typeId}_teamFit`] = stats.avgTeamFit;
      });
      return row;
    });
  }

  getNeuralDimensionData() {
    const marketTrend = this.market.getMarketTrend();
    const data = [];
    IDEA_TEMPLATES.forEach(t => {
      if (!this.activeIdeaTypes.includes(t.id) && this.activeIdeaTypes.length > 0) return;
      const inputs = this.market.getInputFeatures(
        { dna: t.dna, energy: 500 },
        { id: this.generation }
      );
      const scores = this.neuralScorer.evaluate(inputs);
      data.push({
        typeId: t.id,
        name: t.name,
        icon: t.icon,
        color: t.color,
        dimensions: {
          techDiff: scores.techDiff,
          resCost: scores.resCost,
          timeMarket: scores.timeMarket,
          marketRdy: scores.marketRdy,
          teamFit: scores.teamFit,
        },
        feasibility: scores.feasibility,
      });
    });
    return data;
  }

  getMarketState() {
    return this.market.getMarketTrend();
  }

  setUseNeuralScoring(val) {
    this.useNeuralScoring = val;
  }

  getState() {
    return {
      generation: this.generation,
      activeIdeas: this.activeIdeas,
      apexFitness: this.apexFitness,
      agents: this.agents.map(a => ({
        x: Math.round(a.x),
        y: Math.round(a.y),
        energy: Math.round(a.energy),
        isDead: a.isDead,
        hasSucceeded: a.hasSucceeded,
        dna: [...a.dna],
        ideaType: a.ideaType,
        color: a.color,
        neuralScores: a.neuralScores ? { ...a.neuralScores } : null,
      })),
      obstacles: this.obstacles,
      targetNode: this.targetNode,
      paused: this.paused,
      fastMode: this.fastMode,
      perIdeaStats: this.getPerIdeaStats(),
      generationHistory: this.getGenerationHistoryData(),
      neuralDimensionData: this.getNeuralDimensionData(),
      marketState: this.getMarketState(),
      useNeuralScoring: this.useNeuralScoring,
    };
  }

  togglePause() {
    if (this.paused) {
      this.paused = false;
      this.start();
    } else {
      this.paused = true;
      this.stop();
    }
  }

  setFastMode(val) {
    this.fastMode = val;
  }

  setPopulationSize(n) {
    this.populationSize = Math.max(10, Math.min(500, n));
    this.ga.populationSize = this.populationSize;
  }

  setMutationRate(r) {
    this.mutationRate = Math.max(0, Math.min(1, r));
  }

  setSocketedItems(items) {
    this.socketedItems = items;
  }

  resized(width, height) {
    const scaleX = width / this.width;
    const scaleY = height / this.height;
    this.width = width;
    this.height = height;
    this.obstacles.forEach(o => {
      o.x *= scaleX;
      o.y *= scaleY;
      o.w *= scaleX;
      o.h *= scaleY;
    });
    this.targetNode.x *= scaleX;
    this.targetNode.y *= scaleY;
    this.agents.forEach(a => {
      a.canvasWidth = width;
      a.canvasHeight = height;
    });
  }

  destroy() {
    this.stop();
    this.agents = [];
    this.onUpdate = null;
  }
}
