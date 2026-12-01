// The light ship: a neon dart that chases the mouse, answers the keys the same
// frame, and leaves a glowing trail. One hit costs a life and a short blink.

import { SHIP_ACCEL, SHIP_DRAG, SHIP_HIT_FLASH_SECONDS, SHIP_MAX_SPEED, SHIP_RADIUS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export function createPlayer(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    radius: SHIP_RADIUS,
    invulnerableUntil: 0,
    alive: true,
    trailTimer: 0,
    update(dt, input, now) {
      const ax = input.axisX();
      const ay = input.axisY();
      if (ax !== 0 || ay !== 0) {
        this.vx += ax * SHIP_ACCEL * dt;
        this.vy += ay * SHIP_ACCEL * dt;
      } else if (input.mouse.inside) {
        // Mouse steering: glide toward the pointer, faster the farther it is.
        const dx = input.mouse.x - this.x;
        const dy = input.mouse.y - this.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 6) {
          const pull = Math.min(1, distance / 220) * SHIP_ACCEL;
          this.vx += (dx / distance) * pull * dt;
          this.vy += (dy / distance) * pull * dt;
        }
      }
      const drag = Math.max(0, 1 - SHIP_DRAG * dt);
      this.vx *= drag;
      this.vy *= drag;
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > SHIP_MAX_SPEED) {
        this.vx = (this.vx / speed) * SHIP_MAX_SPEED;
        this.vy = (this.vy / speed) * SHIP_MAX_SPEED;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = Math.max(this.radius, Math.min(VIEW_WIDTH - this.radius, this.x));
      this.y = Math.max(this.radius, Math.min(VIEW_HEIGHT - this.radius, this.y));
      if (speed > 60) this.angle = Math.atan2(this.vy, this.vx);
      this.trailTimer -= dt;
      return now;
    },
    isInvulnerable(now) {
      return now < this.invulnerableUntil;
    },
    hit(now) {
      this.invulnerableUntil = now + SHIP_HIT_FLASH_SECONDS;
      this.vx = 0;
      this.vy = 0;
    },
    draw(ctx, now) {
      if (this.isInvulnerable(now) && Math.floor(now * 12) % 2 === 0) return; // blink while shielded
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle + Math.PI / 2);
      ctx.shadowColor = '#37e6ff';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#aef4ff';
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(13, 14);
      ctx.lineTo(5, 9);
      ctx.lineTo(0, 14);
      ctx.lineTo(-5, 9);
      ctx.lineTo(-13, 14);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff5db1';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(5, 8);
      ctx.lineTo(-5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
  };
}
