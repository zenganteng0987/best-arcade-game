// Short-lived sparks: explosion shards, engine trail, floating score popups, and the
// three-layer starfield the ship flies through.

export function createParticles(random) {
  const sparks = [];
  const popups = [];
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = 46 - layer * 12;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: random.range(0, 1280),
        y: random.range(0, 960),
        speed: 22 + layer * 34,
        size: 1 + layer * 0.7,
        twinkle: random.range(0, Math.PI * 2),
      });
    }
  }

  return {
    burst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const angle = random.range(0, Math.PI * 2);
        const velocity = random.range(speed * 0.3, speed);
        sparks.push({
          x, y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          life: random.range(0.35, 0.8),
          maxLife: 0.8,
          size: random.range(2, 5),
          color,
        });
      }
    },
    trail(x, y) {
      sparks.push({
        x: x + random.range(-3, 3),
        y: y + random.range(-2, 2),
        vx: random.range(-12, 12),
        vy: random.range(30, 80),
        life: 0.35,
        maxLife: 0.35,
        size: random.range(2, 4),
        color: '#37e6ff',
      });
    },
    popup(x, y, text, color) {
      popups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
    },
    update(dt) {
      for (const star of stars) {
        star.y += star.speed * dt;
        star.twinkle += dt * 3;
        if (star.y > 960) {
          star.y = -4;
          star.x = random.range(0, 1280);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.life -= dt;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vx *= 0.985;
        spark.vy *= 0.985;
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const popup = popups[i];
        popup.life -= dt;
        popup.y -= 42 * dt;
        if (popup.life <= 0) popups.splice(i, 1);
      }
    },
    drawBackground(ctx) {
      ctx.fillStyle = '#05060f';
      ctx.fillRect(0, 0, 1280, 960);
      // A faint nebula wash so the black never reads flat.
      const wash = ctx.createRadialGradient(960, 300, 60, 960, 300, 620);
      wash.addColorStop(0, 'rgba(64, 32, 120, 0.20)');
      wash.addColorStop(1, 'rgba(64, 32, 120, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 1280, 960);
      const wash2 = ctx.createRadialGradient(220, 780, 40, 220, 780, 480);
      wash2.addColorStop(0, 'rgba(0, 90, 110, 0.18)');
      wash2.addColorStop(1, 'rgba(0, 90, 110, 0)');
      ctx.fillStyle = wash2;
      ctx.fillRect(0, 0, 1280, 960);
      for (const star of stars) {
        const alpha = 0.35 + 0.35 * Math.sin(star.twinkle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#cfe9ff';
        ctx.fillRect(star.x, star.y, star.size, star.size);
      }
      ctx.globalAlpha = 1;
    },
    drawSparks(ctx) {
      for (const spark of sparks) {
        ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
        ctx.fillStyle = spark.color;
        ctx.fillRect(spark.x - spark.size / 2, spark.y - spark.size / 2, spark.size, spark.size);
      }
      ctx.globalAlpha = 1;
    },
    drawPopups(ctx) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
      for (const popup of popups) {
        ctx.globalAlpha = Math.min(1, popup.life / popup.maxLife);
        ctx.fillStyle = popup.color;
        ctx.fillText(popup.text, popup.x, popup.y);
      }
      ctx.globalAlpha = 1;
    },
  };
}
