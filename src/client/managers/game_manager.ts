import { BoardData } from '../models/board_data';

export class Level {
  readonly initialBoardData: BoardData;
  readonly targetBoards: readonly [BoardData, BoardData, BoardData];

  constructor(initialBoardData: BoardData) {
    this.initialBoardData = initialBoardData;
    this.targetBoards = [
      initialBoardData.shuffledCopy(),
      initialBoardData.shuffledCopy(),
      initialBoardData.shuffledCopy(),
    ];
  }
}