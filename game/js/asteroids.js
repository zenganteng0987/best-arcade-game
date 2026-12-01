// Asteroids: jagged neon rocks that drift down the belt, spin, and split when shot.
// A big rock breaks into two medium ones; a medium one into two small ones.

import { ASTEROID_RADIUS, ASTEROID_SCORE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

const ROCK_COLORS = ['#ff9a3d', '#ff6b6b', '#c084fc'];

function makeRock(random, x, y, size, speedScale) {
  const radius = ASTEROID_RADIUS[size];
  const points = [];
  const corners = 9;
  for (let i = 0; i < corners; i++) {
    const angle = (i / corners) * Math.PI * 2;
    const wobble = random.range(0.72, 1.18);
    points.push({ angle, distance: radius * wobble });
  }
  return {
    x, y, size, radius,
    points,
    rotation: random.range(0, Math.PI * 2),
    spin: random.range(-1.4, 1.4),
    vx: random.range(-40, 40),
    vy: random.range(55, 110) * speedScale,
    color: random.pick(ROCK_COLORS),
    scoredNearMiss: false,
  };
}

export function createAsteroids(random) {
  const rocks = [];
  let spawnTimer = 0.4;

  function spawnOne(wave, edgeOnly = false) {
    const speedScale = 1 + (wave - 1) * 0.14;
    const roll = random.next();
    const size = roll < 0.45 ? 'large' : roll < 0.8 ? 'medium' : 'small';
    const x = edgeOnly
      ? random.pick([random.range(30, 220), random.range(1060, 1250)])
      : random.range(50, VIEW_WIDTH - 50);
    rocks.push(makeRock(random, x, -70, size, speedScale));
  }

  return {
    rocks,
    update(dt, wave) {
      spawnTimer -= dt;
      const interval = Math.max(0.28, 0.95 - wave * 0.07);
      if (spawnTimer <= 0) {
        spawnTimer = interval * random.range(0.7, 1.3);
        spawnOne(wave);
        if (wave >= 3 && random.next() < 0.4) spawnOne(wave, true);
      }
      for (let i = rocks.length - 1; i >= 0; i--) {
        const rock = rocks[i];
        rock.x += rock.vx * dt;
        rock.y += rock.vy * dt;
        rock.rotation += rock.spin * dt;
        if (rock.x < -rock.radius) rock.x = VIEW_WIDTH + rock.radius;
        if (rock.x > VIEW_WIDTH + rock.radius) rock.x = -rock.radius;
        if (rock.y - rock.radius > VIEW_HEIGHT + 20) rocks.splice(i, 1);
      }
    },
    /** Split a rock the player shot; returns the score it was worth. */
    shatter(index) {
      const rock = rocks[index];
      rocks.splice(index, 1);
      const childSize = rock.size === 'large' ? 'medium' : rock.size === 'medium' ? 'small' : null;
      if (childSize) {
        for (let i = 0; i < 2; i++) {
          const child = makeRock(random, rock.x + random.range(-14, 14), rock.y + random.range(-14, 14), childSize, 1);
          child.vx = random.range(-90, 90);
          child.vy = rock.vy * random.range(1.1, 1.5);
          rocks.push(child);
        }
      }
      return ASTEROID_SCORE[rock.size];
    },
    clear() {
      rocks.length = 0;
    },
    draw(ctx) {
      for (const rock of rocks) {
        ctx.save();
        ctx.translate(rock.x, rock.y);
        ctx.rotate(rock.rotation);
        ctx.shadowColor = rock.color;
        ctx.shadowBlur = 12;
        ctx.strokeStyle = rock.color;
        ctx.fillStyle = 'rgba(20, 8, 16, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        rock.points.forEach((point, i) => {
          const px = Math.cos(point.angle) * point.distance;
          const py = Math.sin(point.angle) * point.distance;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        // A bright core so the eye finds the rock's centre at a glance.
        ctx.fillStyle = rock.color;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, rock.radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
      }
    },
  };
}
