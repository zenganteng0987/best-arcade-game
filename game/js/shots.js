// Screenshot staging: ?shot=cover|play|wave|gameover (with &seed=N) builds a real
// game state from the same factories the live game uses, steps it forward so the
// belt looks lived-in, and hands it to the normal renderer. Nothing here is drawn
// by hand: every pixel comes from the game's own code.

import { createRandom } from './rng.js';
import { createPlayer } from './player.js';
import { createAsteroids } from './asteroids.js';
import { createOrbs } from './orbs.js';
import { createBullets } from './bullets.js';
import { createParticles } from './particles.js';

const IDLE_INPUT = {
  mouse: { x: 640, y: 700, inside: true, down: false },
  axisX: () => 0,
  axisY: () => 0,
  firing: () => false,
};

function settle(state, seconds) {
  const step = 1 / 60;
  const steps = Math.floor(seconds / step);
  for (let i = 0; i < steps; i++) {
    state.asteroids.update(step, state.wave);
    state.orbs.update(step);
    state.bullets.update(step);
    state.particles.update(step);
    state.player.update(step, IDLE_INPUT, i * step);
  }
}

export function buildShotState(name, seed) {
  const random = createRandom(seed);
  const player = createPlayer(640, 720);
  const asteroids = createAsteroids(random);
  const orbs = createOrbs(random);
  const bullets = createBullets();
  const particles = createParticles(random);

  const state = {
    screen: 'play',
    score: 0,
    lives: 3,
    wave: 1,
    multiplier: 1,
    best: 24850,
    deathCause: '',
    banner: null,
    now: 0,
    player, asteroids, orbs, bullets, particles,
  };

  if (name === 'cover') {
    state.score = 12480;
    state.wave = 3;
    state.multiplier = 4;
    state.best = 24850;
    player.x = 600;
    player.y = 700;
    settle(state, 4.5);
    bullets.fire(600, 690, 520, 420);
    bullets.fire(600, 690, 760, 380);
    bullets.fire(600, 690, 660, 300);
    settle(state, 0.35);
    particles.burst(520, 430, '#ff9a3d', 26, 260);
    particles.burst(760, 390, '#ff6b6b', 22, 240);
    particles.popup(520, 400, '+160', '#ffd23d');
    state.banner = { text: 'WAVE 3', sub: 'THE BELT THICKENS', color: '#ff9a3d', until: 1e9 };
    return state;
  }

  if (name === 'wave') {
    state.score = 31200;
    state.wave = 6;
    state.multiplier = 7;
    state.best = 31200;
    player.x = 430;
    player.y = 760;
    settle(state, 7);
    bullets.fire(430, 750, 380, 500);
    bullets.fire(430, 750, 560, 470);
    settle(state, 0.3);
    particles.burst(380, 510, '#c084fc', 24, 260);
    state.banner = { text: 'WAVE 6', sub: 'MAXIMUM DENSITY', color: '#ff5db1', until: 1e9 };
    return state;
  }

  if (name === 'gameover') {
    state.screen = 'over';
    state.score = 24850;
    state.wave = 6;
    state.multiplier = 1;
    state.lives = 0;
    state.best = 24850;
    state.deathCause = 'DESTROYED BY A LARGE ASTEROID';
    settle(state, 3);
    particles.burst(640, 720, '#37e6ff', 60, 380);
    particles.burst(640, 720, '#ff5db1', 40, 300);
    return state;
  }

  // Default: 'play' — an early wave, mid-action.
  state.score = 2350;
  state.wave = 1;
  state.multiplier = 2;
  state.best = 24850;
  player.x = 640;
  player.y = 700;
  settle(state, 2.5);
  bullets.fire(640, 690, 700, 430);
  settle(state, 0.3);
  return state;
}
