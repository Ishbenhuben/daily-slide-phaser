import { BoardData } from '../models/board_data';

export class Level {
  readonly initialBoardData: BoardData;
  readonly goalBoards: readonly [BoardData, BoardData, BoardData];

  constructor(initialBoardData: BoardData) {
    this.initialBoardData = initialBoardData;
    this.goalBoards = [
      initialBoardData.shuffledCopy(),
      initialBoardData.shuffledCopy(),
      initialBoardData.shuffledCopy(),
    ];
  }
}