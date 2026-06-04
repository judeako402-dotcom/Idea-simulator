export default class GeneticAlgorithm {
  constructor(populationSize = 100, mutationRate = 0.05) {
    this.populationSize = populationSize;
    this.mutationRate = mutationRate;
  }

  evolve(agents) {
    const fitnessScores = agents.map(a => ({ agent: a, fitness: a.getFitness() }));
    fitnessScores.sort((a, b) => b.fitness - a.fitness);

    const eliteCount = Math.max(1, Math.floor(this.populationSize * 0.1));
    const elites = fitnessScores.slice(0, eliteCount);

    const top20Count = Math.max(2, Math.floor(this.populationSize * 0.2));
    const top20 = fitnessScores.slice(0, top20Count);

    const newDNAPool = elites.map(e => [...e.agent.dna]);

    while (newDNAPool.length < this.populationSize) {
      const parent1 = this.rouletteSelect(top20);
      const parent2 = this.rouletteSelect(top20);
      const child = this.crossover(parent1.agent.dna, parent2.agent.dna);
      newDNAPool.push(child);
    }

    return newDNAPool;
  }

  rouletteSelect(population) {
    const totalFitness = population.reduce((s, p) => s + Math.max(0, p.fitness), 0);
    if (totalFitness <= 0) {
      return population[Math.floor(Math.random() * population.length)];
    }
    let target = Math.random() * totalFitness;
    for (const p of population) {
      target -= Math.max(0, p.fitness);
      if (target <= 0) return p;
    }
    return population[population.length - 1];
  }

  crossover(dna1, dna2) {
    return [
      dna1[0],
      dna1[1],
      dna2[2],
      dna2[3],
    ].map(gene => this.mutate(gene));
  }

  mutate(gene) {
    if (Math.random() < this.mutationRate) {
      return gene + this.gaussianRandom() * 0.5;
    }
    return gene;
  }

  gaussianRandom() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
}
