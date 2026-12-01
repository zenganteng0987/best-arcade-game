// LUMEN DRIFT tuning: one place for every number the game balances on.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 960;

export const SHIP_START_LIVES = 3;
export const SHIP_RADIUS = 18;
export const SHIP_ACCEL = 2600;
export const SHIP_MAX_SPEED = 560;
export const SHIP_DRAG = 3.2;
export const SHIP_HIT_FLASH_SECONDS = 2.0;

export const BULLET_SPEED = 900;
export const BULLET_RADIUS = 5;
export const BULLET_FIRE_INTERVAL = 0.16;

export const ORB_RADIUS = 13;
export const ORB_SCORE = 50;
export const ORB_SPAWN_INTERVAL = 1.6;

export const NEAR_MISS_DISTANCE = 64;
export const NEAR_MISS_SCORE = 25;

export const ASTEROID_SCORE = { large: 40, medium: 80, small: 120 };
export const ASTEROID_RADIUS = { large: 52, medium: 32, small: 18 };

/** Score needed to reach the next wave, multiplied by the wave number. */
export const WAVE_SCORE_STEP = 1500;

export const BEST_SCORE_KEY = 'lumen-drift-best-score';
