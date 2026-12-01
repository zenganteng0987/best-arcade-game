// Shots: bright bolts that fly toward the mouse pointer (or straight up when the
// player fires with the keyboard). One bolt, one rock.

import { BULLET_RADIUS, BULLET_SPEED, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export function createBullets() {
  const bullets = [];

  return {
    bullets,
    fire(fromX, fromY, aimX, aimY) {
      const dx = aimX - fromX;
      const dy = aimY - fromY;
      const distance = Math.hypot(dx, dy) || 1;
      bullets.push({
        x: fromX + (dx / distance) * 24,
        y: fromY + (dy / distance) * 24,
        vx: (dx / distance) * BULLET_SPEED,
        vy: (dy / distance) * BULLET_SPEED,
        radius: BULLET_RADIUS,
      });
    },
    update(dt) {
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.x += bullet.vx * dt;
        bullet.y += bullet.vy * dt;
        if (bullet.x < -20 || bullet.x > VIEW_WIDTH + 20 || bullet.y < -20 || bullet.y > VIEW_HEIGHT + 20) {
          bullets.splice(i, 1);
        }
      }
    },
    remove(index) {
      bullets.splice(index, 1);
    },
    clear() {
      bullets.length = 0;
    },
    draw(ctx) {
      for (const bullet of bullets) {
        ctx.save();
        ctx.shadowColor = '#7df9ff';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#d9fbff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bullet.x - bullet.vx * 0.016, bullet.y - bullet.vy * 0.016);
        ctx.lineTo(bullet.x, bullet.y);
        ctx.stroke();
        ctx.restore();
      }
    },
  };
}
