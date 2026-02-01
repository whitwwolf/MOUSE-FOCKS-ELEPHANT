
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const DEFAULT_CAT_SPEED = 3;
export const DEFAULT_ELEPHANT_SPEED = 4;
export const DEFAULT_CAT_RADIUS = 20;
export const DEFAULT_ELEPHANT_RADIUS = 40;

export const PEANUT_SCORE_VALUE = 10;
export const MOUSE_SCORE_VALUE = 50; // Golden mouse powerup

export const BOMB_SCORE_THRESHOLD = 50;
export const BOMB_DURATION_MS = 12000;

export const DIFFICULTY_SETTINGS = {
  EASY: { catSpeed: 0.7, elephantSpeed: 1.0 },
  MEDIUM: { catSpeed: 1.0, elephantSpeed: 1.0 },
  HARD: { catSpeed: 1.4, elephantSpeed: 1.1 } // Elephant slightly faster to compensate for insane cat
};

export const DEFAULT_STORY = "The elephant accidentally sat on the cat's favorite pillow. Now Whiskers is out for revenge!";

export const GAME_COLORS = {
  background: '#87CEEB', // Sky blue
  ground: '#90EE90', // Light green
  uiPrimary: '#FF6B6B',
  uiSecondary: '#4ECDC4',
};