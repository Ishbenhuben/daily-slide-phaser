import {
  Container,
  Graphics,
  Rectangle,
  Ticker,
  Text,
  type FederatedPointerEvent,
} from 'pixi.js';
import { BoardData } from '../models/board_data';
import type { Level } from '../managers/game_manager';
import type {
  LeaderboardMode,
  SubmitLeaderboardScoreResponse,
} from '../../shared/api';
import { createBackButton } from './back_button';
import { createLeaderboardComponent } from './leaderboard_component';

type TargetBoardsRow = {
  container: Container;
  markSatisfiedGoal: (goalIndex: number) => void;
  resetSatisfiedGoal: (goalIndex: number) => void;
  resetSatisfiedGoals: () => void;
};

type BoardControls = {
  container: Container;
  undo: () => boolean;
  restart: () => void;
};

export function createGameScreen(
  screenWidth: number,
  screenHeight: number,
  level: Level,
  mode: LeaderboardMode,
  onBackToMenu: () => void,
  onGameComplete: (moves: number) => Promise<SubmitLeaderboardScoreResponse>
): Container {
  const screen = new Container();

  let swipeCount = 0;
  const swipeCountLabel = new Text({
    text: 'Swipes: 0',
    style: { fill: 0x1c1c1c, fontFamily: 'Rubik', fontSize: 18 },
  });
  swipeCountLabel.anchor.set(0.5, 0);
  swipeCountLabel.position.set(screenWidth / 2, 80);
  screen.addChild(swipeCountLabel);

  screen.addChild(createBackButton(onBackToMenu));
  const controls = new Container();
  const undoButton = createActionButton('Undo');
  undoButton.anchor.set(0.5);
  undoButton.position.set(screenWidth - 130, 24);
  const restartButton = createActionButton('Restart');
  restartButton.anchor.set(0.5);
  restartButton.position.set(screenWidth - 48, 24);
  controls.addChild(undoButton, restartButton);
  screen.addChild(controls);

  const setControlsEnabled = (canUndo: boolean, busy = false): void => {
    undoButton.eventMode = canUndo && !busy ? 'static' : 'none';
    undoButton.alpha = canUndo && !busy ? 1 : 0.45;
    restartButton.eventMode = busy ? 'none' : 'static';
    restartButton.alpha = busy ? 0.45 : 1;
  };
  setControlsEnabled(false);

  const targetRowHeight = getTargetRowHeight(screenHeight);
  const targetRowBottomMargin = 30;
  const targetBoardsRow = createTargetBoardsRow(
    level.targetBoards,
    screenWidth,
    screenHeight,
    targetRowHeight,
    targetRowBottomMargin
  );
  const leaderboardPanel = createLeaderboardPanel(
    screenWidth,
    screenHeight,
    mode
  );
  const satisfiedGoalIndices = new Set<number>();
  let leaderboardSubmitted = false;
  let leaderboardRequestId = 0;
  const checkGoalProgress = (
    goalIndex: number | undefined,
    undo = false
  ): { isComplete: boolean; newlySatisfied: boolean } => {
    if (undo && goalIndex !== undefined) {
      satisfiedGoalIndices.delete(goalIndex);
      targetBoardsRow.resetSatisfiedGoal(goalIndex);
      if (leaderboardSubmitted) {
        leaderboardSubmitted = false;
        leaderboardRequestId += 1;
        leaderboardPanel.container.visible = false;
        leaderboardPanel.summary.text = '';
        leaderboardPanel.leaderboard.setMessage('Submitting score...');
      }

      return {
        isComplete: satisfiedGoalIndices.size === level.targetBoards.length,
        newlySatisfied: false,
      };
    }

    const newlySatisfied =
      goalIndex !== undefined && !satisfiedGoalIndices.has(goalIndex);
    if (goalIndex !== undefined && newlySatisfied) {
      satisfiedGoalIndices.add(goalIndex);
      targetBoardsRow.markSatisfiedGoal(goalIndex);
    }

    const isComplete = satisfiedGoalIndices.size === level.targetBoards.length;
    if (isComplete && !leaderboardSubmitted) {
      leaderboardSubmitted = true;
      leaderboardPanel.container.visible = true;
      leaderboardPanel.summary.text = '';
      leaderboardPanel.leaderboard.setMessage('Submitting score...');
      const requestId = ++leaderboardRequestId;
      void onGameComplete(swipeCount)
        .then((response) => {
          if (
            leaderboardPanel.container.destroyed ||
            requestId !== leaderboardRequestId
          ) {
            return;
          }

          leaderboardPanel.summary.text = response.isPersonalBest
            ? `New personal best: ${response.bestScore} moves`
            : `Best score: ${response.bestScore} moves`;
          leaderboardPanel.leaderboard.setEntries(response.entries);
        })
        .catch((error: unknown) => {
          console.error('Failed to submit leaderboard score:', error);
          if (
            !leaderboardPanel.container.destroyed &&
            requestId === leaderboardRequestId
          ) {
            leaderboardPanel.leaderboard.setMessage(
              'Unable to save or load the leaderboard. Please try again later.'
            );
          }
        });
    }

    return { isComplete, newlySatisfied };
  };
  const board = createBoard(
    level.initialBoardData.copy(),
    level.targetBoards,
    screenWidth,
    screenHeight,
    targetRowHeight,
    targetRowBottomMargin,
    checkGoalProgress,
    setControlsEnabled,
    (delta) => {
      swipeCount += delta;
      swipeCountLabel.text = `Swipes: ${swipeCount}`;
    }
  );
  const resetGameProgress = (): void => {
    swipeCount = 0;
    swipeCountLabel.text = 'Swipes: 0';
    satisfiedGoalIndices.clear();
    targetBoardsRow.resetSatisfiedGoals();
    leaderboardSubmitted = false;
    leaderboardRequestId += 1;
    leaderboardPanel.container.visible = false;
    leaderboardPanel.summary.text = '';
    leaderboardPanel.leaderboard.setMessage('Submitting score...');
  };
  undoButton.on('pointertap', () => {
    board.undo();
  });
  restartButton.on('pointertap', () => {
    board.restart();
    resetGameProgress();
  });
  screen.addChild(board.container);
  screen.addChild(targetBoardsRow.container);
  screen.addChild(leaderboardPanel.container);

  return screen;
}

function createLeaderboardPanel(
  screenWidth: number,
  screenHeight: number,
  mode: LeaderboardMode
): {
  container: Container;
  leaderboard: ReturnType<typeof createLeaderboardComponent>;
  summary: Text;
} {
  const container = new Container();
  const width = Math.min(320, Math.max(1, screenWidth - 24));
  const height = Math.min(340, Math.max(1, screenHeight - 80));
  container.position.set(
    (screenWidth - width) / 2,
    (screenHeight - height) / 2
  );
  container.visible = false;

  const background = new Graphics()
    .roundRect(0, 0, width, height, 12)
    .fill(0xffffff)
    .stroke({ color: 0x9ca3af, width: 2 });
  background.alpha = 0.96;
  container.addChild(background);

  const title = new Text({
    text: `${mode === 'standard' ? 'Standard' : 'Challenge'} Leaderboard`,
    style: { fill: 0x1c1c1c, fontFamily: 'Rubik', fontSize: 18 },
  });
  title.anchor.set(0.5, 0);
  title.position.set(width / 2, 16);
  container.addChild(title);

  const summary = new Text({
    text: '',
    style: {
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize: 13,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: width - 24,
    },
  });
  summary.anchor.set(0.5, 0);
  summary.position.set(width / 2, 48);
  container.addChild(summary);

  const leaderboard = createLeaderboardComponent(width - 24, {
    fontSize: 14,
    rowHeight: 24,
    messageFontSize: 14,
  });
  leaderboard.container.position.set(12, 72);
  container.addChild(leaderboard.container);

  return { container, leaderboard, summary };
}

function createBoard(
  boardData: BoardData,
  targetBoards: readonly BoardData[],
  screenWidth: number,
  screenHeight: number,
  targetRowHeight: number,
  targetRowBottomMargin: number,
  checkGoalProgress: (
    goalIndex: number | undefined,
    undo?: boolean
  ) => { isComplete: boolean; newlySatisfied: boolean },
  onControlsChanged: (canUndo: boolean, busy?: boolean) => void,
  onMoveCountChanged: (delta: number) => void
): BoardControls {
  const columns = boardData.width;
  const rows = boardData.height;
  const initialBoardData = boardData.copy();
  const board = new Container();
  const grid = new Container();
  const tileGap = 4;
  const availableWidth = Math.max(1, screenWidth - 48);
  const playAreaTop = 140;
  const playAreaBottom =
    screenHeight - targetRowHeight - targetRowBottomMargin - 16;
  const playAreaHeight = Math.max(1, playAreaBottom - playAreaTop);
  const statusSpace = 44;
  const availableHeight = Math.max(1, playAreaHeight - statusSpace);
  const tileSize = Math.max(
    1,
    Math.min(
      64,
      (availableWidth - tileGap * (columns - 1)) / columns,
      (availableHeight - tileGap * (rows - 1)) / rows
    )
  );
  const cellStride = tileSize + tileGap;
  const gridWidth = tileSize * columns + tileGap * (columns - 1);
  const gridHeight = tileSize * rows + tileGap * (rows - 1);
  grid.eventMode = 'static';
  grid.hitArea = new Rectangle(0, 0, gridWidth, gridHeight);
  const gridX = (screenWidth - gridWidth) / 2;
  const gridY =
    playAreaTop + Math.max(0, (playAreaHeight - gridHeight - statusSpace) / 2);
  grid.position.set(gridX, gridY);
  board.addChild(grid);
  const gridMask = new Graphics()
    .rect(0, 0, gridWidth, gridHeight)
    .fill(0xffffff);
  gridMask.position.set(gridX, gridY);
  board.addChild(gridMask);
  grid.mask = gridMask;

  const drawTile = (tile: Graphics, color: number): void => {
    tile.clear().roundRect(0, 0, tileSize, tileSize, 8).fill(color);
  };

  let allGoalsSatisfied = false;
  let animationCancel: (() => void) | undefined;
  let dragStart:
    | {
        column: number;
        row: number;
        x: number;
        y: number;
        axis: 'row' | 'column' | undefined;
      }
    | undefined;
  const tiles: Graphics[] = [];
  let wrapTiles: { tile: Graphics; column: number; row: number }[] = [];
  const undoHistory: {
    axis: 'row' | 'column';
    index: number;
    shift: number;
    newlySatisfiedGoalIndex: number | undefined;
  }[] = [];

  const redrawBoard = (): void => {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const tile = tiles[row * columns + column];
        if (!tile) {
          throw new Error('Board tile is missing');
        }

        drawTile(tile, boardData.getColorAt(column, row));
      }
    }
  };

  const updateDrag = (event: FederatedPointerEvent): void => {
    const drag = dragStart;
    if (!drag || allGoalsSatisfied) {
      return;
    }

    const deltaX = event.global.x - drag.x;
    const deltaY = event.global.y - drag.y;
    const threshold = Math.max(6, tileSize * 0.25);

    if (!drag.axis) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < threshold) {
        return;
      }

      drag.axis = Math.abs(deltaX) >= Math.abs(deltaY) ? 'row' : 'column';
      redrawBoard();

      const start = 0;
      const end = drag.axis === 'row' ? columns : rows;
      const fixedColumn = drag.axis === 'row' ? undefined : drag.column;
      for (let index = start; index < end; index += 1) {
        const column = fixedColumn ?? index;
        const row = drag.axis === 'row' ? drag.row : index;
        const tile = new Graphics();
        drawTile(tile, boardData.getColorAt(column, row));
        wrapTiles.push({ tile, column, row });
        grid.addChild(tile);
      }
    }

    const distance = drag.axis === 'row' ? deltaX : deltaY;
    const period = (drag.axis === 'row' ? columns : rows) * cellStride;
    const offset = distance % period;
    const wrapOffset = distance > 0 ? -period : period;

    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        const isMovingTile =
          drag.axis === 'row' ? row === drag.row : column === drag.column;
        if (!isMovingTile) {
          continue;
        }

        const tile = tiles[row * columns + column];
        if (!tile) {
          throw new Error('Board tile is missing');
        }

        const baseX = column * cellStride;
        const baseY = row * cellStride;
        tile.position.set(
          baseX + (drag.axis === 'row' ? offset : 0),
          baseY + (drag.axis === 'column' ? offset : 0)
        );
      }
    }

    for (const { tile, column, row } of wrapTiles) {
      const baseX = column * cellStride;
      const baseY = row * cellStride;
      tile.position.set(
        baseX + (drag.axis === 'row' ? offset + wrapOffset : 0),
        baseY + (drag.axis === 'column' ? offset + wrapOffset : 0)
      );
    }
  };

  const finishDrag = (event: FederatedPointerEvent): void => {
    const drag = dragStart;
    if (!drag) {
      return;
    }

    updateDrag(event);
    dragStart = undefined;

    if (drag.axis) {
      const axis = drag.axis;
      const distance =
        drag.axis === 'row' ? event.global.x - drag.x : event.global.y - drag.y;
      const shift =
        Math.sign(distance) *
        Math.round(Math.abs(distance) / (tileSize + tileGap));

      const lineLength = drag.axis === 'row' ? columns : rows;
      const period = lineLength * cellStride;
      const offset = distance % period;
      const targetOffset =
        shift * cellStride +
        Math.round((offset - shift * cellStride) / period) * period;

      if (shift !== 0) {
        onMoveCountChanged(1);
        if (drag.axis === 'row') {
          boardData.shiftRow(drag.row, shift);
        } else {
          boardData.shiftColumn(drag.column, shift);
        }
      }

      const lineTiles: { tile: Graphics; column: number; row: number }[] = [];
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const isMovingTile =
            drag.axis === 'row' ? row === drag.row : column === drag.column;
          if (!isMovingTile) {
            continue;
          }

          const tile = tiles[row * columns + column];
          if (!tile) {
            throw new Error('Board tile is missing');
          }

          lineTiles.push({ tile, column, row });
        }
      }

      const startPositions = [
        ...lineTiles.map(({ tile }) => ({ tile, x: tile.x, y: tile.y })),
        ...wrapTiles.map(({ tile }) => ({ tile, x: tile.x, y: tile.y })),
      ];
      const normalizedShift = ((shift % lineLength) + lineLength) % lineLength;
      grid.eventMode = 'none';
      onControlsChanged(undoHistory.length > 0, true);

      const ticker = Ticker.shared;
      let elapsed = 0;
      const animateTiles = (currentTicker: Ticker): void => {
        if (grid.destroyed) {
          ticker.remove(animateTiles);
          return;
        }

        elapsed += currentTicker.elapsedMS;
        const progress = Math.min(1, elapsed / 180);
        const easedProgress = 1 - (1 - progress) ** 3;
        const correction = targetOffset - offset;

        for (const { tile, x, y } of startPositions) {
          tile.position.set(
            x + (drag.axis === 'row' ? correction * easedProgress : 0),
            y + (drag.axis === 'column' ? correction * easedProgress : 0)
          );
        }

        if (progress < 1) {
          return;
        }

        ticker.remove(animateTiles);
        animationCancel = undefined;
        for (const { tile } of wrapTiles) {
          grid.removeChild(tile);
          tile.destroy();
        }
        wrapTiles = [];

        for (const { tile, column, row } of lineTiles) {
          const destinationColumn =
            drag.axis === 'row' ? (column + normalizedShift) % columns : column;
          const destinationRow =
            drag.axis === 'column' ? (row + normalizedShift) % rows : row;
          tiles[destinationRow * columns + destinationColumn] = tile;
          tile.position.set(
            destinationColumn * cellStride,
            destinationRow * cellStride
          );
        }

        redrawBoard();

        const matchedGoalIndex = targetBoards.findIndex((targetBoard) =>
          boardData.hasSameCoordinateColors(targetBoard)
        );
        const progressState = checkGoalProgress(
          matchedGoalIndex === -1 ? undefined : matchedGoalIndex
        );
        allGoalsSatisfied = progressState.isComplete;
        if (shift !== 0) {
          undoHistory.push({
            axis,
            index: axis === 'row' ? drag.row : drag.column,
            shift,
            newlySatisfiedGoalIndex: progressState.newlySatisfied
              ? matchedGoalIndex
              : undefined,
          });
        }
        grid.eventMode = allGoalsSatisfied ? 'none' : 'static';
        onControlsChanged(undoHistory.length > 0);
      };

      ticker.add(animateTiles);
      animationCancel = () => {
        ticker.remove(animateTiles);
        animationCancel = undefined;
        for (const { tile } of wrapTiles) {
          grid.removeChild(tile);
          tile.destroy();
        }
        wrapTiles = [];
        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const tile = tiles[row * columns + column];
            if (!tile) {
              throw new Error('Board tile is missing');
            }
            tile.position.set(column * cellStride, row * cellStride);
          }
        }
        redrawBoard();
      };
      return;
    }

    if (event.type !== 'pointerup') {
      return;
    }

    const tile = tiles[drag.row * columns + drag.column];
    if (!tile) {
      throw new Error('Board tile is missing');
    }
    console.log(
      `Clicked tile at column ${drag.column + 1}, row ${drag.row + 1}`
    );
    redrawBoard();
  };

  grid.on('globalpointermove', updateDrag);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const tile = new Graphics();
      const color = boardData.getColorAt(column, row);
      tile.position.set(
        column * (tileSize + tileGap),
        row * (tileSize + tileGap)
      );
      tile.eventMode = 'static';
      tile.cursor = 'pointer';
      drawTile(tile, color);
      tile.on('pointerdown', (event) => {
        const tileIndex = tiles.indexOf(tile);
        if (tileIndex === -1) {
          throw new Error('Board tile is missing');
        }

        dragStart = {
          column: tileIndex % columns,
          row: Math.floor(tileIndex / columns),
          x: event.global.x,
          y: event.global.y,
          axis: undefined,
        };
      });
      tile.on('pointerup', finishDrag);
      tile.on('pointerupoutside', finishDrag);
      tiles.push(tile);
      grid.addChild(tile);
    }
  }

  const undo = (): boolean => {
    if (animationCancel) {
      return false;
    }
    const previousMove = undoHistory.pop();
    if (!previousMove) {
      return false;
    }

    if (previousMove.axis === 'row') {
      boardData.shiftRow(previousMove.index, -previousMove.shift);
    } else {
      boardData.shiftColumn(previousMove.index, -previousMove.shift);
    }

    if (previousMove.newlySatisfiedGoalIndex !== undefined) {
      checkGoalProgress(previousMove.newlySatisfiedGoalIndex, true);
    }
    onMoveCountChanged(-1);
    const isComplete = checkGoalProgress(undefined).isComplete;
    allGoalsSatisfied = isComplete;
    redrawBoard();
    grid.eventMode = allGoalsSatisfied ? 'none' : 'static';
    onControlsChanged(undoHistory.length > 0);
    return true;
  };

  const restart = (): void => {
    animationCancel?.();
    boardData = initialBoardData.copy();
    undoHistory.length = 0;
    allGoalsSatisfied = false;
    dragStart = undefined;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const tile = tiles[row * columns + column];
        if (!tile) {
          throw new Error('Board tile is missing');
        }
        tile.position.set(column * cellStride, row * cellStride);
      }
    }
    redrawBoard();
    grid.eventMode = 'static';
    onControlsChanged(false);
  };

  return { container: board, undo, restart };
}

function createActionButton(label: string): Text {
  const button = new Text({
    text: label,
    style: { fill: 0x3366cc, fontFamily: 'Rubik', fontSize: 18 },
  });
  button.eventMode = 'static';
  button.cursor = 'pointer';
  return button;
}

function getTargetRowHeight(screenHeight: number): number {
  return Math.min(148, Math.max(132, screenHeight * 0.24 + 32));
}

function createTargetBoardsRow(
  targetBoards: readonly BoardData[],
  screenWidth: number,
  screenHeight: number,
  rowHeight: number,
  bottomMargin: number
): TargetBoardsRow {
  const targetRow = new Container();
  const labels: Text[] = [];
  const backgrounds: Graphics[] = [];
  const rowTop = screenHeight - rowHeight - bottomMargin;
  const slotWidth = screenWidth / targetBoards.length;
  const tileGap = 2;
  const maxGridSize = 70;
  const instructionHeight = 22;
  const labelHeight = 24;
  const availableHeight = Math.max(
    1,
    rowHeight - instructionHeight - labelHeight
  );
  const backgroundWidth = Math.max(1, slotWidth - 8);
  const backgroundHeight = Math.max(1, rowHeight - instructionHeight - 12);
  const instruction = new Text({
    text: 'match targets in any order',
    style: {
      fill: 0x4b5563,
      fontFamily: 'Rubik',
      fontSize: 13,
      fontWeight: '500',
    },
    resolution: 16,
  });
  instruction.anchor.set(0.5);
  instruction.position.set(screenWidth / 2, rowTop + instructionHeight / 2);
  targetRow.addChild(instruction);
  const drawBackground = (
    background: Graphics,
    color: number,
    satisfied: boolean
  ): void => {
    background
      .clear()
      .roundRect(0, 0, backgroundWidth, backgroundHeight, 8)
      .fill(color);
    if (satisfied) {
      background.stroke({ color: 0x22c55e, width: 2 });
    }
  };

  targetBoards.forEach((targetBoard, index) => {
    const background = new Graphics();
    drawBackground(background, 0xffffff, false);
    background.position.set(
      index * slotWidth + 4,
      rowTop + instructionHeight + 6
    );
    backgrounds.push(background);
    targetRow.addChild(background);

    const tileSize = Math.max(
      1,
      Math.min(
        16,
        (maxGridSize - tileGap * (targetBoard.width - 1)) / targetBoard.width,
        (maxGridSize - tileGap * (targetBoard.height - 1)) / targetBoard.height,
        (slotWidth - 24 - tileGap * (targetBoard.width - 1)) /
          targetBoard.width,
        (availableHeight - tileGap * (targetBoard.height - 1)) /
          targetBoard.height
      )
    );
    const gridWidth =
      tileSize * targetBoard.width + tileGap * (targetBoard.width - 1);
    const gridHeight =
      tileSize * targetBoard.height + tileGap * (targetBoard.height - 1);
    const grid = new Container();
    const gridY =
      rowTop +
      instructionHeight +
      labelHeight +
      (availableHeight - gridHeight) / 2;
    grid.position.set(index * slotWidth + (slotWidth - gridWidth) / 2, gridY);

    for (let row = 0; row < targetBoard.height; row += 1) {
      for (let column = 0; column < targetBoard.width; column += 1) {
        const tile = new Graphics();
        tile
          .roundRect(0, 0, tileSize, tileSize, 2)
          .fill(targetBoard.getColorAt(column, row));
        tile.position.set(
          column * (tileSize + tileGap),
          row * (tileSize + tileGap)
        );
        grid.addChild(tile);
      }
    }

    const label = new Text({
      text: `Target ${index + 1}`,
      style: { fill: 0x1c1c1c, fontFamily: 'Rubik', fontSize: 16 },
      resolution: 16,
    });
    label.anchor.set(0.5);
    label.position.set(
      index * slotWidth + slotWidth / 2,
      gridY - labelHeight / 2 - 2
    );

    labels.push(label);
    targetRow.addChild(grid);
    targetRow.addChild(label);
  });

  return {
    container: targetRow,
    markSatisfiedGoal: (goalIndex) => {
      const label = labels[goalIndex];
      const background = backgrounds[goalIndex];
      if (!label || !background) {
        throw new RangeError('Goal label index is out of bounds');
      }

      label.style.fill = 0x166534;
      drawBackground(background, 0xdcfce7, true);
    },
    resetSatisfiedGoal: (goalIndex) => {
      const label = labels[goalIndex];
      const background = backgrounds[goalIndex];
      if (!label || !background) {
        throw new RangeError('Goal label index is out of bounds');
      }
      label.style.fill = 0x1c1c1c;
      drawBackground(background, 0xffffff, false);
    },
    resetSatisfiedGoals: () => {
      for (const label of labels) {
        label.style.fill = 0x1c1c1c;
      }
      for (const background of backgrounds) {
        drawBackground(background, 0xffffff, false);
      }
    },
  };
}
