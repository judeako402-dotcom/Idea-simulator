import { IDEA_TEMPLATES, IDEA_COLORS } from './IdeaTemplates.js';

export default class HumanIdeaAgent {
  constructor(canvasWidth, canvasHeight, inheritedDNA = null, ideaType = null) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.x = 20;
    this.y = Math.random() * (canvasHeight - 60) + 30;
    this.vx = 0;
    this.vy = 0;
    this.energy = 1000;
    this.collisions = 0;
    this.isDead = false;
    this.hasSucceeded = false;
    this.elapsed = 0;
    this.maxDist = 0;

    this.ideaType = ideaType || IDEA_TEMPLATES[Math.floor(Math.random() * IDEA_TEMPLATES.length)].id;
    this.color = IDEA_COLORS[this.ideaType] || '#d1c7a5';

    this.neuralScores = {
      techDiff: 0.5,
      resCost: 0.5,
      timeMarket: 0.5,
      marketRdy: 0.5,
      teamFit: 0.5,
      feasibility: 0.5,
      hiddenActivations: [0, 0, 0, 0, 0],
    };

    if (inheritedDNA) {
      this.dna = [...inheritedDNA];
    } else {
      const template = IDEA_TEMPLATES.find(t => t.id === this.ideaType);
      if (template) {
        this.dna = [
          template.dna[0] + (Math.random() - 0.5) * 0.5,
          template.dna[1] + (Math.random() - 0.5) * 0.5,
          template.dna[2] + (Math.random() - 0.5) * 0.3,
          template.dna[3] + (Math.random() - 0.5) * 0.2,
        ];
      } else {
        this.dna = [
          Math.random() * 2 + 1,
          Math.random() * 5,
          Math.random() * 1.5,
          (Math.random() - 0.5),
        ];
      }
    }
  }

  update(obstacles, targetNode) {
    if (this.isDead || this.hasSucceeded) return;

    this.energy -= (1.0 + (this.dna[0] * 0.5)) / (1.0 + this.dna[2]);
    if (this.energy <= 0) { this.isDead = true; return; }

    const dx = targetNode.x - this.x;
    const dy = targetNode.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 15) { this.hasSucceeded = true; return; }

    if (distance > this.maxDist) this.maxDist = distance;

    this.vx = (dx / distance) * this.dna[0];
    this.vy = (dy / distance) * this.dna[0] + this.dna[3];

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0) this.x = 0;
    if (this.x > this.canvasWidth) this.x = this.canvasWidth;
    if (this.y < 0) this.y = 0;
    if (this.y > this.canvasHeight) this.y = this.canvasHeight;

    obstacles.forEach(obs => {
      if (this.x > obs.x && this.x < obs.x + obs.w &&
          this.y > obs.y && this.y < obs.y + obs.h) {
        this.collisions++;
        if (this.dna[1] < obs.severity) {
          this.x -= this.vx * 1.5;
          this.y -= this.vy * 1.5;
        }
      }
    });

    this.elapsed++;
  }

  getSurvivalFitness() {
    return this.hasSucceeded
      ? (100 / Math.max(1, this.elapsed)) + (this.energy * 0.1) - (this.collisions * 0.5)
      : (this.maxDist * 0.1) + (this.energy * 0.05) - (this.collisions * 0.5);
  }

  getFitness() {
    const survival = this.getSurvivalFitness();
    const neural = (this.neuralScores.feasibility || 0.5) * 100;
    return survival * 0.3 + neural * 0.7;
  }

  setNeuralScores(scores) {
    this.neuralScores = { ...scores };
  }

  reset(canvasWidth, canvasHeight, inheritedDNA = null) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.x = 20;
    this.y = Math.random() * (canvasHeight - 60) + 30;
    this.vx = 0;
    this.vy = 0;
    this.energy = 1000;
    this.collisions = 0;
    this.isDead = false;
    this.hasSucceeded = false;
    this.elapsed = 0;
    this.maxDist = 0;
    this.neuralScores = {
      techDiff: 0.5, resCost: 0.5, timeMarket: 0.5,
      marketRdy: 0.5, teamFit: 0.5, feasibility: 0.5,
      hiddenActivations: [0, 0, 0, 0, 0],
    };
    if (inheritedDNA) {
      this.dna = [...inheritedDNA];
    }
  }
}
