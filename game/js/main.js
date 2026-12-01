// LUMEN DRIFT boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and game over.
//
// ?seed=N fixes the belt. ?shot=cover|play|wave|gameover (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.

import {
  BEST_SCORE_KEY,
  BULLET_FIRE_INTERVAL,
  NEAR_MISS_DISTANCE,
  NEAR_MISS_SCORE,
  ORB_SCORE,
  SHIP_START_LIVES,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WAVE_SCORE_STEP,
} from './config.js';
import { createRandom } from './rng.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { createPlayer } from './player.js';
import { createAsteroids } from './asteroids.js';
import { createOrbs } from './orbs.js';
import { createBullets } from './bullets.js';
import { drawGameOver, drawHud, drawPaused, drawTitle } from './hud.js';
import { buildShotState } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_SCORE_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // A browser that refuses storage still plays; the best score just does not persist.
  }
}

function newRun(random) {
  return {
    screen: 'title',
    score: 0,
    lives: SHIP_START_LIVES,
    wave: 1,
    multiplier: 1,
    streak: 0,
    best: readBest(),
    deathCause: '',
    banner: null,
    fireTimer: 0,
    now: 0,
    player: createPlayer(VIEW_WIDTH / 2, VIEW_HEIGHT * 0.75),
    asteroids: createAsteroids(random),
    orbs: createOrbs(random),
    bullets: createBullets(),
    particles: createParticles(random),
  };
}

let state = newRun(createRandom(seed));

function showBanner(text, sub, color) {
  state.banner = { text, sub, color, until: state.now + 2.4 };
}

function resetRun() {
  const best = Math.max(state.best, state.score);
  state = newRun(createRandom(Math.floor(Math.random() * 4294967296)));
  state.best = best;
  state.screen = 'play';
  showBanner('WAVE 1', 'DODGE · COLLECT · SURVIVE', '#37e6ff');
  announce('Playing. Wave 1.');
}

function announce(text) {
  status.textContent = text;
}

function award(points, x, y, label) {
  state.score += points;
  if (label) state.particles.popup(x, y, label, '#ffd23d');
  const nextWave = 1 + Math.floor(state.score / WAVE_SCORE_STEP);
  if (nextWave > state.wave) {
    state.wave = nextWave;
    showBanner(`WAVE ${nextWave}`, nextWave >= 6 ? 'MAXIMUM DENSITY' : 'THE BELT THICKENS', '#ff9a3d');
    audio.wave();
  }
}

function shipDestroyed(rock) {
  state.lives -= 1;
  state.multiplier = 1;
  state.streak = 0;
  state.deathCause = `DESTROYED BY A ${rock.size.toUpperCase()} ASTEROID`;
  state.particles.burst(state.player.x, state.player.y, '#37e6ff', 50, 380);
  state.particles.burst(state.player.x, state.player.y, '#ff5db1', 30, 300);
  state.asteroids.clear();
  state.bullets.clear();
  audio.explosion();
  if (state.lives <= 0) {
    state.screen = 'over';
    if (state.score > state.best) {
      state.best = state.score;
      saveBest(state.score);
    }
    audio.gameOver();
    announce(`Game over. Final score ${state.score}.`);
  } else {
    state.player.hit(state.now);
    showBanner('SHIP LOST', state.deathCause, '#ff5d5d');
    announce(`Ship lost. ${state.lives} lives left.`);
  }
}

function updatePlay(dt) {
  const { player, asteroids, orbs, bullets, particles } = state;
  state.now += dt;
  player.update(dt, input, state.now);
  if (player.trailTimer <= 0) {
    particles.trail(player.x, player.y + 16);
    player.trailTimer = 0.03;
  }
  asteroids.update(dt, state.wave);
  orbs.update(dt);
  bullets.update(dt);
  particles.update(dt);

  // Firing: toward the mouse when it is over the game, straight up otherwise.
  state.fireTimer -= dt;
  if (input.firing() && state.fireTimer <= 0) {
    state.fireTimer = BULLET_FIRE_INTERVAL;
    const aimX = input.mouse.inside ? input.mouse.x : player.x;
    const aimY = input.mouse.inside ? input.mouse.y : player.y - 100;
    bullets.fire(player.x, player.y, aimX, aimY);
    audio.shoot();
  }

  // Shots against rocks: a rock splits, its children keep flying.
  for (let b = bullets.bullets.length - 1; b >= 0; b--) {
    const bullet = bullets.bullets[b];
    let spent = false;
    for (let r = asteroids.rocks.length - 1; r >= 0; r--) {
      const rock = asteroids.rocks[r];
      const dx = bullet.x - rock.x;
      const dy = bullet.y - rock.y;
      const hitDistance = rock.radius + bullet.radius;
      if (dx * dx + dy * dy < hitDistance * hitDistance) {
        const points = asteroids.shatter(r);
        award(points * state.multiplier, rock.x, rock.y, `+${points * state.multiplier}`);
        particles.burst(rock.x, rock.y, rock.color, rock.size === 'large' ? 26 : 16, 260);
        audio.explosion();
        spent = true;
        break;
      }
    }
    if (spent) bullets.remove(b);
  }

  // Rocks against the ship, and the near miss that pays for risk.
  for (const rock of asteroids.rocks) {
    const dx = rock.x - player.x;
    const dy = rock.y - player.y;
    const distance = Math.hypot(dx, dy);
    const hitDistance = rock.radius * 0.85 + player.radius * 0.8;
    if (distance < hitDistance) {
      if (!player.isInvulnerable(state.now)) shipDestroyed(rock);
      break;
    }
    if (!rock.scoredNearMiss && distance < rock.radius + NEAR_MISS_DISTANCE) {
      rock.scoredNearMiss = true;
      award(NEAR_MISS_SCORE, player.x, player.y - 40, `NEAR MISS +${NEAR_MISS_SCORE}`);
      audio.nearMiss();
    }
  }

  // Orbs feed the multiplier: every five in a row raises it, one hit resets it.
  for (let i = orbs.orbs.length - 1; i >= 0; i--) {
    const orb = orbs.orbs[i];
    const dx = orb.x - player.x;
    const dy = orb.y - player.y;
    const grabDistance = orb.radius + player.radius;
    if (dx * dx + dy * dy < grabDistance * grabDistance) {
      orbs.take(i);
      state.streak += 1;
      state.multiplier = Math.min(8, 1 + Math.floor(state.streak / 5));
      award(ORB_SCORE * state.multiplier, orb.x, orb.y - 20, `+${ORB_SCORE * state.multiplier}`);
      particles.burst(orb.x, orb.y, '#ffd23d', 12, 180);
      audio.orb(state.multiplier);
    }
  }
}

function updateTitle(dt) {
  state.now += dt;
  state.asteroids.update(dt, 1);
  state.orbs.update(dt);
  state.particles.update(dt);
}

function render() {
  const { player, asteroids, orbs, bullets, particles } = state;
  particles.drawBackground(ctx);
  orbs.draw(ctx);
  asteroids.draw(ctx);
  bullets.draw(ctx);
  if (state.screen !== 'over') player.draw(ctx, state.now);
  particles.drawSparks(ctx);
  particles.drawPopups(ctx);
  if (state.screen === 'title') {
    drawTitle(ctx, state.best);
    return;
  }
  drawHud(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx);
  if (state.screen === 'over') drawGameOver(ctx, state);
}

function handleActions(actions) {
  if (actions.has(ACTION_MUTE)) {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
  if (state.screen === 'title') {
    if (actions.has(ACTION_CONFIRM)) {
      audio.unlock();
      audio.startMusic();
      resetRun();
    }
    return;
  }
  if (state.screen === 'over') {
    if (actions.has(ACTION_CONFIRM) || actions.has(ACTION_RESTART)) resetRun();
    return;
  }
  if (actions.has(ACTION_PAUSE)) {
    state.screen = state.screen === 'paused' ? 'play' : 'paused';
    announce(state.screen === 'paused' ? 'Paused.' : 'Playing.');
  }
  if (actions.has(ACTION_RESTART)) resetRun();
}

let lastTime = 0;
let accumulated = 0;

function frame(time) {
  const actions = input.takeActions();
  if (actions.size > 0) {
    audio.unlock();
    audio.startMusic();
  }
  handleActions(actions);
  const elapsed = Math.min(MAX_FRAME, (time - lastTime) / 1000 || 0);
  lastTime = time;
  accumulated += elapsed;
  while (accumulated >= STEP) {
    accumulated -= STEP;
    if (state.screen === 'play') updatePlay(STEP);
    else if (state.screen === 'title') updateTitle(STEP);
    else if (state.screen === 'over') state.particles.update(STEP);
  }
  render();
  window.requestAnimationFrame(frame);
}

// A staged screenshot: paint the scene twice and signal readiness.
if (shot) {
  state = buildShotState(shot, seed);
  render();
  render();
  window.__shotReady = true;
} else {
  window.requestAnimationFrame((time) => {
    lastTime = time;
    window.requestAnimationFrame(frame);
  });
}
