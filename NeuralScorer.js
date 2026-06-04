const DIMENSIONS = [
  { id: 'techDiff',   name: 'Technical Difficulty', desc: 'How hard is this to build? Lower = easier.' },
  { id: 'resCost',    name: 'Resource Cost',        desc: 'How much funding/team does it need? Lower = cheaper.' },
  { id: 'timeMarket', name: 'Time to Market',       desc: 'How fast can this launch? Higher = faster.' },
  { id: 'marketRdy',  name: 'Market Readiness',     desc: 'Is the timing right for this idea?' },
  { id: 'teamFit',    name: 'Team-Idea Fit',        desc: 'How well does the team match the idea?' },
];

const INPUT_NAMES = ['Speed', 'Resilience', 'Efficiency', 'Pathing', 'MarketTrend', 'Scarcity', 'Competition'];

function sigmoid(x) {
  return 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, x))));
}

function tanh(x) {
  const clamped = Math.max(-10, Math.min(10, x));
  return Math.tanh(clamped);
}

function buildSeedWeights(templateDna) {
  const w = [];
  for (let n = 0; n < 5; n++) {
    const neuronWeights = [];
    for (let i = 0; i < 7; i++) {
      let val = (Math.random() - 0.5) * 0.4;
      if (n === 0 && (i === 0 || i === 1)) val += 0.3;
      if (n === 1 && (i === 2 || i === 5)) val += 0.3;
      if (n === 2 && (i === 0 || i === 3)) val += 0.3;
      if (n === 3 && (i === 4 || i === 6)) val += 0.3;
      if (n === 4) val += 0.15;
      if (templateDna) {
        val += (templateDna[Math.min(i, 3)] - 2) * 0.05;
      }
      neuronWeights.push(Math.max(-1, Math.min(1, val)));
    }
    const bias = (Math.random() - 0.5) * 0.3;
    w.push({ weights: neuronWeights, bias });
  }
  const outputWeights = [];
  for (let n = 0; n < 5; n++) {
    outputWeights.push(0.2 + Math.random() * 0.1);
  }
  w.push({ weights: outputWeights, bias: 0 });
  return w;
}

export default class NeuralScorer {
  constructor(seedWeights = null) {
    this.seedWeights = seedWeights || buildSeedWeights(null);
    this.weights = this.cloneWeights(this.seedWeights);
    this.mutationRate = 0.01;
  }

  cloneWeights(w) {
    return w.map(layer => ({
      weights: [...layer.weights],
      bias: layer.bias,
    }));
  }

  resetToSeed() {
    this.weights = this.cloneWeights(this.seedWeights);
  }

  evaluate(inputs) {
    const hidden = [];
    for (let n = 0; n < 5; n++) {
      let sum = this.weights[n].bias;
      for (let i = 0; i < 7; i++) {
        sum += this.weights[n].weights[i] * inputs[i];
      }
      hidden.push(tanh(sum));
    }

    let output = this.weights[5].bias;
    for (let n = 0; n < 5; n++) {
      output += this.weights[5].weights[n] * hidden[n];
    }
    const feasibility = sigmoid(output);

    return {
      techDiff: Math.round((1 - hidden[0]) * 1000) / 1000,
      resCost: Math.round((1 - hidden[1]) * 1000) / 1000,
      timeMarket: Math.round((hidden[2] + 1) * 500) / 1000,
      marketRdy: Math.round((hidden[3] + 1) * 500) / 1000,
      teamFit: Math.round((hidden[4] + 1) * 500) / 1000,
      feasibility: Math.round(feasibility * 1000) / 1000,
      hiddenActivations: hidden.map(h => Math.round(h * 1000) / 1000),
    };
  }

  mutateWeights() {
    this.weights = this.weights.map(layer => ({
      weights: layer.weights.map(w => {
        if (Math.random() < this.mutationRate) {
          return Math.max(-1, Math.min(1, w + (Math.random() - 0.5) * 0.1));
        }
        return w;
      }),
      bias: Math.random() < this.mutationRate
        ? layer.bias + (Math.random() - 0.5) * 0.05
        : layer.bias,
    }));
  }

  getDimensionWeights(dimensionIndex) {
    if (dimensionIndex < 0 || dimensionIndex > 4) return null;
    return {
      weights: this.weights[dimensionIndex].weights,
      bias: this.weights[dimensionIndex].bias,
      inputNames: INPUT_NAMES,
    };
  }

  getAllDimensionData(inputs) {
    const result = this.evaluate(inputs);
    return DIMENSIONS.map((dim, i) => {
      const values = ['techDiff', 'resCost', 'timeMarket', 'marketRdy', 'teamFit'];
      return {
        ...dim,
        value: result[values[i]],
        activation: result.hiddenActivations[i],
      };
    });
  }

  static getDimensions() {
    return DIMENSIONS;
  }

  static getInputNames() {
    return INPUT_NAMES;
  }

  static buildSeedWeights(dna) {
    return buildSeedWeights(dna);
  }
}
