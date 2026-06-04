import { useEffect, useRef, useCallback } from 'react';
import { IDEA_TEMPLATES } from '../engine/IdeaTemplates.js';

const templateMap = Object.fromEntries(IDEA_TEMPLATES.map(t => [t.id, t]));

const COLORS = {
  bg: '#3a2f22',
  wall: '#2a1f14',
  wallBorder: '#1a1410',
  target: '#c9a84c',
  targetGlow: 'rgba(201, 168, 76, 0.3)',
  spawn: '#3a7a3a',
  energyBar: '#3a7a3a',
  energyBarBg: '#1a1410',
  gridLine: 'rgba(255,255,255,0.05)',
};

function drawAgent(ctx, x, y, energy, isDead, hasSucceeded, color) {
  const px = Math.round(x);
  const py = Math.round(y);
  const size = 5;

  ctx.save();

  if (hasSucceeded) {
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(px - size, py - size, size * 2, size * 2);

    ctx.fillStyle = '#c9a84c';
    ctx.font = '6px monospace';
    ctx.fillText('★', px - 3, py + 2);
    ctx.restore();
    return;
  }

  if (isDead) {
    ctx.fillStyle = '#6b5b4a';
    ctx.fillRect(px - 2, py - size, size, size);
    ctx.fillStyle = '#4a3f2a';
    ctx.fillRect(px - 1, py - size + 1, 3, 2);
    ctx.restore();
    return;
  }

  ctx.fillStyle = color;
  ctx.fillRect(px - Math.floor(size / 2), py - size, size, size);

  ctx.fillStyle = '#2a1f14';
  ctx.fillRect(px - 2, py - size + 1, 2, 1);
  ctx.fillRect(px + 1, py - size + 1, 2, 1);
  ctx.fillRect(px - 2, py - size + 3, 4, 1);

  ctx.fillRect(px - 3, py - size - 4, 6, 3);
  ctx.fillStyle = energy > 500 ? COLORS.energyBar : '#b03a3a';
  const eWidth = Math.round((energy / 1000) * 6);
  ctx.fillRect(px - 3, py - size - 4, Math.max(0, eWidth), 3);

  ctx.restore();
}

function drawObstacle(ctx, obs) {
  const { x, y, w, h, severity } = obs;
  ctx.fillStyle = COLORS.wall;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.fillStyle = COLORS.wallBorder;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 2);
  ctx.fillRect(Math.round(x), Math.round(y), 2, Math.round(h));

  ctx.fillStyle = '#b03a3a';
  ctx.font = '5px monospace';
  ctx.fillText(`S:${severity}`, Math.round(x + 2), Math.round(y + 7));
}

function drawTarget(ctx, node) {
  const x = Math.round(node.x);
  const y = Math.round(node.y);

  ctx.fillStyle = COLORS.targetGlow;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.target;
  ctx.fillRect(x - 10, y - 2, 20, 4);
  ctx.fillRect(x - 2, y - 10, 4, 20);

  ctx.fillStyle = '#fff';
  ctx.font = '5px monospace';
  ctx.fillText('MARKET', x - 14, y + 18);
}

function drawBackground(ctx, w, h, hasSpawn) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (hasSpawn) {
    ctx.fillStyle = COLORS.spawn;
    ctx.fillRect(2, Math.round(h / 2 - 40), 6, 80);
    ctx.fillStyle = '#2a5a2a';
    ctx.fillRect(2, Math.round(h / 2 - 40), 6, 4);
    ctx.fillRect(2, Math.round(h / 2 + 36), 6, 4);
    ctx.fillStyle = '#fff';
    ctx.font = '4px monospace';
    ctx.fillText('SPAWN', 2, Math.round(h / 2 + 44));
  }
}

function drawCanvasLegend(ctx, w, activeTypes) {
  if (!activeTypes || activeTypes.length === 0) return;
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
  const startX = w - 160;
  const startY = 8;
  const rowH = 10;

  ctx.fillStyle = 'rgba(26,20,16,0.85)';
  ctx.fillRect(startX - 4, startY - 2, 164, activeTypes.length * rowH + 6);

  ctx.font = '5px monospace';
  activeTypes.forEach((typeId, i) => {
    const t = templateMap[typeId];
    if (!t) return;
    const y = startY + i * rowH;
    ctx.fillStyle = t.color || colors[i % colors.length];
    ctx.fillRect(startX, y, 6, 6);
    ctx.fillStyle = '#d1c7a5';
    ctx.font = '5px monospace';
    ctx.fillText(`${t.icon} ${t.name}`, startX + 9, y + 5);
  });
}

export default function SimulationCanvas({ simState, width, height, activeIdeaTypes }) {
  const bottomRef = useRef(null);
  const topRef = useRef(null);
  const legendRef = useRef(null);
  const animRef = useRef(null);

  const render = useCallback(() => {
    const topCtx = topRef.current?.getContext('2d');
    const legendCtx = legendRef.current?.getContext('2d');
    if (!topCtx) return;

    const w = topRef.current.width;
    const h = topRef.current.height;

    topCtx.clearRect(0, 0, w, h);

    simState.agents.forEach(a => {
      drawAgent(topCtx, a.x, a.y, a.energy, a.isDead, a.hasSucceeded, a.color || '#d1c7a5');
    });

    if (legendCtx) {
      legendCtx.clearRect(0, 0, legendRef.current.width, legendRef.current.height);
      drawCanvasLegend(legendCtx, w, activeIdeaTypes);
    }
  }, [simState.agents, activeIdeaTypes]);

  useEffect(() => {
    const bottom = bottomRef.current;
    if (!bottom) return;
    const w = bottom.width;
    const h = bottom.height;
    const bottomCtx = bottom.getContext('2d');
    drawBackground(bottomCtx, w, h, true);
    simState.obstacles.forEach(o => drawObstacle(bottomCtx, o));
    drawTarget(bottomCtx, simState.targetNode);
  }, [simState.obstacles, simState.targetNode, width, height]);

  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    let running = true;
    const loop = () => {
      if (!running) return;
      render();
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => { running = false; cancelAnimationFrame(animRef.current); };
  }, [render]);

  return (
    <div className="relative" style={{ width, height }}>
      <canvas
        ref={bottomRef}
        width={width}
        height={height}
        className="absolute top-0 left-0"
        style={{ imageRendering: 'pixelated' }}
      />
      <canvas
        ref={topRef}
        width={width}
        height={height}
        className="absolute top-0 left-0"
        style={{ imageRendering: 'pixelated' }}
      />
      <canvas
        ref={legendRef}
        width={width}
        height={200}
        className="absolute top-0 left-0 pointer-events-none"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
