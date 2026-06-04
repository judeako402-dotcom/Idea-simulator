import { IDEA_TEMPLATES } from './IdeaTemplates.js';

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

export default class MarketSimulator {
  constructor() {
    this.momentum = {};
    this.trendStrength = 0.5;
    this.dominantProfile = [2, 3, 1, 0];
    this.volatility = 0.1;
    this.trendHistory = [];
    this.generation = 0;
    this.trendDirection = 0;

    IDEA_TEMPLATES.forEach(t => {
      this.momentum[t.id] = 0.5;
    });
  }

  reset() {
    this.momentum = {};
    this.trendStrength = 0.5;
    this.dominantProfile = [2, 3, 1, 0];
    this.trendHistory = [];
    this.generation = 0;
    this.trendDirection = 0;
    IDEA_TEMPLATES.forEach(t => {
      this.momentum[t.id] = 0.5;
    });
  }

  update(agents) {
    this.generation++;

    const byType = {};
    agents.forEach(a => {
      if (!byType[a.ideaType]) {
        byType[a.ideaType] = { count: 0, fitness: 0, success: 0 };
      }
      byType[a.ideaType].count++;
      byType[a.ideaType].fitness += a.getFitness();
      if (a.hasSucceeded) byType[a.ideaType].success++;
    });

    Object.entries(byType).forEach(([typeId, stats]) => {
      const successRate = stats.count > 0 ? stats.success / stats.count : 0;
      const avgFit = stats.count > 0 ? stats.fitness / stats.count : 0;
      const momentumDelta = (successRate * 0.6 + Math.min(avgFit / 100, 1) * 0.4 - this.momentum[typeId]) * 0.2;
      this.momentum[typeId] = Math.max(0, Math.min(1, this.momentum[typeId] + momentumDelta));
    });

    const topHalf = [...agents].sort((a, b) => b.getFitness() - a.getFitness()).slice(0, Math.max(5, Math.floor(agents.length * 0.2)));
    if (topHalf.length > 0) {
      const avgDna = [0, 0, 0, 0];
      topHalf.forEach(a => {
        for (let i = 0; i < 4; i++) avgDna[i] += a.dna[i];
      });
      for (let i = 0; i < 4; i++) avgDna[i] /= topHalf.length;
      const drift = 0.1;
      for (let i = 0; i < 4; i++) {
        this.dominantProfile[i] += (avgDna[i] - this.dominantProfile[i]) * drift;
      }
    }

    this.volatility = 0.05 + Math.sin(this.generation * 0.3) * 0.05 + 0.05;
    this.trendStrength = 0.3 + Math.sin(this.generation * 0.1) * 0.2;

    const topType = Object.entries(this.momentum)
      .sort((a, b) => b[1] - a[1])[0];
    if (topType) {
      const dna = templateMap[topType[0]]?.dna;
      if (dna) {
        this.trendDirection = (dna[0] - 2) * 0.3 + dna[3] * 0.2;
      }
    }

    this.trendHistory.push({
      generation: this.generation,
      momentums: { ...this.momentum },
      strength: this.trendStrength,
      direction: this.trendDirection,
    });
  }

  getMarketTrend() {
    const maxType = Object.entries(this.momentum)
      .sort((a, b) => b[1] - a[1])[0];
    return {
      trendStrength: Math.round(this.trendStrength * 1000) / 1000,
      trendDirection: Math.round(this.trendDirection * 1000) / 1000,
      dominantIdeaType: maxType ? maxType[0] : null,
      dominantMomentum: maxType ? maxType[1] : 0.5,
      volatility: Math.round(this.volatility * 1000) / 1000,
      momentums: { ...this.momentum },
    };
  }

  getInputFeatures(agent, level) {
    const speed = Math.max(0, Math.min(1, (agent.dna[0] - 1) / 3));
    const resilience = Math.max(0, Math.min(1, agent.dna[1] / 5));
    const efficiency = Math.max(0, Math.min(1, agent.dna[2] / 1.5));
    const pathing = Math.max(0, Math.min(1, (agent.dna[3] + 0.5) / 1));
    const marketTrend = this.trendStrength;
    const scarcity = Math.max(0, Math.min(1, (level.id - 1) / 8));
    const competition = Math.max(0, Math.min(1, 1 - (agent.energy / 1000)));

    return [speed, resilience, efficiency, pathing, marketTrend, scarcity, competition];
  }

  getMomentumForType(typeId) {
    return this.momentum[typeId] || 0.5;
  }

  getTrendHistory() {
    return this.trendHistory;
  }
}
