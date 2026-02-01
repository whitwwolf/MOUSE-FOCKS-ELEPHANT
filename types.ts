export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface Position {
  x: number;
  y: number;
}

export interface Entity extends Position {
  radius: number;
  speed: number;
  angle: number;
}

export interface GameConfig {
  story: string;
  difficultyMultiplier: number; // AI modifier
  difficultyLevel: Difficulty;  // User selected difficulty
  catSpeedModifier: number;
  elephantSizeModifier: number;
}

export interface GeneratedScenario {
  story: string;
  catSpeed: number; // 0.5 to 2.0
  elephantSize: number; // 0.8 to 1.5
  themeColor: string;
}