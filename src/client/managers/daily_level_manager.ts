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
  private readonly standardLevel = this.createRandomLevel(
    4,
    4,
    STANDARD_GAME_COLORS
  );
  private readonly challengeLevel = this.createRandomLevel(
    5,
    5,
    CHALLENGE_GAME_COLORS
  );

  getStandardLevel(): Level {
    return this.standardLevel;
  }

  getChallengeLevel(): Level {
    return this.challengeLevel;
  }

  private createRandomLevel(
    columns: number,
    rows: number,
    colors: readonly number[]
  ): Level {
    return new Level(new BoardData(columns, rows, colors));
  }
}
