// Energy orbs: golden cells of light that drift down slowly. Catching one feeds the
// multiplier; the streak is what turns a good run into a great score.

import { ORB_RADIUS, ORB_SPAWN_INTERVAL, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export function createOrbs(random) {
  const orbs = [];
  let spawnTimer = 0.8;

  return {
    orbs,
    update(dt) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = ORB_SPAWN_INTERVAL * random.range(0.8, 1.4);
        orbs.push({
          x: random.range(60, VIEW_WIDTH - 60),
          y: -30,
          vx: random.range(-18, 18),
          vy: random.range(45, 85),
          radius: ORB_RADIUS,
          pulse: random.range(0, Math.PI * 2),
        });
      }
      for (let i = orbs.length - 1; i >= 0; i--) {
        const orb = orbs[i];
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        orb.pulse += dt * 5;
        if (orb.y - orb.radius > VIEW_HEIGHT + 20) orbs.splice(i, 1);
      }
    },
    take(index) {
      orbs.splice(index, 1);
    },
    clear() {
      orbs.length = 0;
    },
    draw(ctx) {
      for (const orb of orbs) {
        const glow = 0.75 + 0.25 * Math.sin(orb.pulse);
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.shadowColor = '#ffd23d';
        ctx.shadowBlur = 16 * glow;
        ctx.fillStyle = '#ffe98a';
        ctx.beginPath();
        ctx.arc(0, 0, orb.radius * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffd23d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, orb.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },
  };
}
