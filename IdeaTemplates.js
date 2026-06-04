export const IDEA_TEMPLATES = [
  {
    id: 'health-app',
    name: 'Health Tracker',
    icon: '❤️',
    color: '#ef4444',
    bgColor: 'rgba(239,68,68,0.2)',
    dna: [1.8, 3.0, 1.2, -0.1],
    desc: 'Mobile health monitoring & fitness tracking',
    category: 'Mobile App',
  },
  {
    id: 'workflow-ai',
    name: 'Workflow AI',
    icon: '⚡',
    color: '#f59e0b',
    bgColor: 'rgba(245,158,11,0.2)',
    dna: [2.4, 2.0, 0.9, 0.15],
    desc: 'Automated workflow optimization engine',
    category: 'SaaS',
  },
  {
    id: 'bio-agri',
    name: 'Bio-Agriculture',
    icon: '🌱',
    color: '#22c55e',
    bgColor: 'rgba(34,197,94,0.2)',
    dna: [1.2, 4.5, 1.3, -0.2],
    desc: 'Sustainable bio-based farming solutions',
    category: 'Research',
  },
  {
    id: 'edtech',
    name: 'EdTech Platform',
    icon: '📚',
    color: '#3b82f6',
    bgColor: 'rgba(59,130,246,0.2)',
    dna: [1.6, 2.5, 1.4, 0.05],
    desc: 'Personalized digital learning ecosystem',
    category: 'Platform',
  },
  {
    id: 'fintech',
    name: 'FinTech Tool',
    icon: '💰',
    color: '#8b5cf6',
    bgColor: 'rgba(139,92,246,0.2)',
    dna: [2.1, 2.8, 1.1, -0.15],
    desc: 'Decentralized financial planning suite',
    category: 'FinTech',
  },
  {
    id: 'social',
    name: 'Social Network',
    icon: '🌐',
    color: '#ec4899',
    bgColor: 'rgba(236,72,153,0.2)',
    dna: [2.0, 1.8, 0.7, 0.4],
    desc: 'Interest-based community connect platform',
    category: 'Social',
  },
  {
    id: 'game-engine',
    name: 'Game Engine',
    icon: '🎮',
    color: '#14b8a6',
    bgColor: 'rgba(20,184,166,0.2)',
    dna: [2.6, 2.2, 1.3, -0.3],
    desc: 'Lightweight cross-platform game runtime',
    category: 'Tooling',
  },
  {
    id: 'security',
    name: 'Security Suite',
    icon: '🔒',
    color: '#f97316',
    bgColor: 'rgba(249,115,22,0.2)',
    dna: [1.0, 4.8, 1.0, 0.1],
    desc: 'Zero-trust endpoint security framework',
    category: 'Security',
  },
];

export const IDEA_COLORS = Object.fromEntries(
  IDEA_TEMPLATES.map(t => [t.id, t.color])
);

export const IDEA_BG_COLORS = Object.fromEntries(
  IDEA_TEMPLATES.map(t => [t.id, t.bgColor])
);
