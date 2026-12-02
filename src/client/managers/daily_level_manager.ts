import { BoardData } from '../models/board_data';
import { Level } from './game_manager';

const STANDARD_GAME_COLORS: readonly number[] = [
  0xef4444, 0x3b82f6, 0xfacc15,
];
const CHALLENGE_GAME_COLORS: readonly number[] = [
  ...STANDARD_GAME_COLORS,
  0x22c55e,
];

export class DailyLevelManager {
  private currentDay = getCurrentUtcDay();
  private levels = this.createLevels(this.currentDay);

  getStandardLevel(): Level {
    return this.getCurrentLevels().standard;
  }

  getChallengeLevel(): Level {
    return this.getCurrentLevels().challenge;
  }

  private getCurrentLevels(): { standard: Level; challenge: Level } {
    const currentDay = getCurrentUtcDay();
    if (currentDay !== this.currentDay) {
      this.currentDay = currentDay;
      this.levels = this.createLevels(currentDay);
    }

    return this.levels;
  }

  private createLevels(day: string): { standard: Level; challenge: Level } {
    return {
      standard: this.createRandomLevel(
        4,
        4,
        STANDARD_GAME_COLORS,
        createSeededRandom(`${day}:standard`)
      ),
      challenge: this.createRandomLevel(
        5,
        5,
        CHALLENGE_GAME_COLORS,
        createSeededRandom(`${day}:challenge`)
      ),
    };
  }

  private createRandomLevel(
    columns: number,
    rows: number,
    colors: readonly number[],
    random: () => number
  ): Level {
    return new Level(new BoardData(columns, rows, colors, undefined, random));
  }
}

function getCurrentUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function createSeededRandom(seed: string): () => number {
  let state = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    state = Math.imul(state ^ seed.charCodeAt(index), 16777619) >>> 0;
  }

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}
