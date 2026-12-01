// The HUD: score across the top, lives as little ships in the top-left corner,
// wave in the top-right, multiplier under the score, and the banners that name
// each wave and each death.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export function drawHud(ctx, state) {
  const { score, lives, wave, multiplier, banner } = state;
  ctx.textBaseline = 'alphabetic';

  // Top bar: a dim strip so the numbers stay readable over any backdrop.
  ctx.fillStyle = 'rgba(4, 6, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 64);

  // Lives, top-left, as small ships.
  ctx.save();
  ctx.translate(28, 34);
  for (let i = 0; i < lives; i++) {
    ctx.save();
    ctx.translate(i * 34, 0);
    ctx.fillStyle = '#aef4ff';
    ctx.shadowColor = '#37e6ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, 10);
    ctx.lineTo(-9, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#8fd8ea';
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 28, 58);

  // Score, top-centre, big.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`SCORE ${score.toLocaleString('en-US')}`, VIEW_WIDTH / 2, 36);
  ctx.fillStyle = multiplier > 1 ? '#ffd23d' : '#7d8aa8';
  ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(multiplier > 1 ? `x${multiplier} MULTIPLIER` : 'COLLECT ORBS TO RAISE THE MULTIPLIER', VIEW_WIDTH / 2, 58);

  // Wave, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff9a3d';
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`WAVE ${wave}`, VIEW_WIDTH - 28, 36);
  ctx.fillStyle = '#8fd8ea';
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LUMEN DRIFT', VIEW_WIDTH - 28, 58);

  // A centre banner (wave change, death reason) fades on its own.
  if (banner && banner.until > performance.now() / 1000) {
    const left = banner.until - performance.now() / 1000;
    ctx.globalAlpha = Math.min(1, left / 0.6);
    ctx.textAlign = 'center';
    ctx.fillStyle = banner.color;
    ctx.font = '700 44px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(banner.text, VIEW_WIDTH / 2, 300);
    if (banner.sub) {
      ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#cfe9ff';
      ctx.fillText(banner.sub, VIEW_WIDTH / 2, 334);
    }
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(4, 6, 18, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#37e6ff';
  ctx.shadowColor = '#37e6ff';
  ctx.shadowBlur = 30;
  ctx.font = '800 96px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LUMEN DRIFT', VIEW_WIDTH / 2, 330);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff5db1';
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('RIDE THE BELT · DODGE THE ROCKS · FEED ON LIGHT', VIEW_WIDTH / 2, 392);
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '400 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Mouse steers · Click or Space fires · Arrows / WASD also steer', VIEW_WIDTH / 2, 470);
  ctx.fillText('Graze a rock for a NEAR MISS bonus · Chain orbs to raise the multiplier', VIEW_WIDTH / 2, 504);
  ctx.fillStyle = '#ffd23d';
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', VIEW_WIDTH / 2, 590);
  if (best > 0) {
    ctx.fillStyle = '#8fd8ea';
    ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`BEST SCORE ${best.toLocaleString('en-US')}`, VIEW_WIDTH / 2, 648);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 6, 18, 0.66)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 64px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, 460);
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '400 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Press P or Esc to keep flying', VIEW_WIDTH / 2, 512);
}

export function drawGameOver(ctx, state) {
  const { score, best, wave, deathCause } = state;
  ctx.fillStyle = 'rgba(6, 2, 10, 0.78)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5d5d';
  ctx.shadowColor = '#ff5d5d';
  ctx.shadowBlur = 28;
  ctx.font = '800 92px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('GAME OVER', VIEW_WIDTH / 2, 330);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd23d';
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_WIDTH / 2, 420);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(score.toLocaleString('en-US'), VIEW_WIDTH / 2, 516);
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '400 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Reached WAVE ${wave} · Best ${best.toLocaleString('en-US')}`, VIEW_WIDTH / 2, 570);
  ctx.fillStyle = '#ff9a9a';
  ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(deathCause, VIEW_WIDTH / 2, 618);
  ctx.fillStyle = '#37e6ff';
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', VIEW_WIDTH / 2, 700);
}
