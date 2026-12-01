import {
  Container,
  Graphics,
  Rectangle,
  Text,
  type FederatedPointerEvent,
} from 'pixi.js';
import { BoardData } from '../models/board_data';

export function createGameScreen(
  screenWidth: number,
  screenHeight: number,
  columns: number,
  rows: number,
  onBackToMenu: () => void
): Container {
  const screen = new Container();

  const title = new Text({
    text: 'Game Screen',
    style: { fill: 0x1c1c1c, fontSize: 32 },
  });
  title.anchor.set(0.5);
  title.position.set(screenWidth / 2, 100);
  screen.addChild(title);

  const menu = new Text({
    text: 'Menu',
    style: { fill: 0x3366cc, fontSize: 24 },
  });
  menu.anchor.set(0.0);
  menu.position.set(0, 0);
  menu.eventMode = 'static';
  menu.cursor = 'pointer';
  menu.on('pointertap', onBackToMenu);

  screen.addChild(menu);
  screen.addChild(createBoard(columns, rows, screenWidth, screenHeight));

  return screen;
}

function createBoard(
  columns: number,
  rows: number,
  screenWidth: number,
  screenHeight: number
): Container {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new RangeError('Board columns must be a positive integer');
  }
  if (!Number.isInteger(rows) || rows < 1) {
    throw new RangeError('Board rows must be a positive integer');
  }

  const board = new Container();
  const grid = new Container();
  const boardData = new BoardData(columns, rows, [
    0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e,
  ]);
  const tileGap = 8;
  const availableWidth = Math.max(1, screenWidth - 48);
  const availableHeight = Math.max(1, screenHeight - 280);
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
  const gridY = (screenHeight - gridHeight) / 2;
  grid.position.set(gridX, gridY);
  board.addChild(grid);
  const gridMask = new Graphics()
    .rect(0, 0, gridWidth, gridHeight)
    .fill(0xffffff);
  gridMask.position.set(gridX, gridY);
  board.addChild(gridMask);
  grid.mask = gridMask;

  const selectedLabel = new Text({
    text: 'Select a tile',
    style: { fill: 0x1c1c1c, fontSize: 20 },
  });
  selectedLabel.anchor.set(0.5);
  selectedLabel.position.set(screenWidth / 2, gridY + gridHeight + 32);
  board.addChild(selectedLabel);

  const drawTile = (
    tile: Graphics,
    color: number,
    selected: boolean
  ): void => {
    tile
      .clear()
      .roundRect(0, 0, tileSize, tileSize, 8)
      .fill(selected ? 0x75b798 : color)
      .stroke({ color: selected ? 0x287a53 : 0x9ca3af, width: 2 });
  };

  let selectedTile: Graphics | undefined;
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

  const redrawBoard = (): void => {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const tile = tiles[row * columns + column];
        if (!tile) {
          throw new Error('Board tile is missing');
        }

        drawTile(
          tile,
          boardData.getColorAt(column, row),
          tile === selectedTile
        );
      }
    }
  };

  const updateDrag = (event: FederatedPointerEvent): void => {
    const drag = dragStart;
    if (!drag) {
      return;
    }

    const deltaX = event.global.x - drag.x;
    const deltaY = event.global.y - drag.y;
    const threshold = Math.max(6, tileSize * 0.25);

    if (!drag.axis) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < threshold) {
        return;
      }

      drag.axis =
        Math.abs(deltaX) >= Math.abs(deltaY) ? 'row' : 'column';
      selectedTile = undefined;
      redrawBoard();

      const start = 0;
      const end = drag.axis === 'row' ? columns : rows;
      const fixedColumn = drag.axis === 'row' ? undefined : drag.column;
      for (let index = start; index < end; index += 1) {
        const column = fixedColumn ?? index;
        const row = drag.axis === 'row' ? drag.row : index;
        const tile = new Graphics();
        drawTile(tile, boardData.getColorAt(column, row), false);
        wrapTiles.push({ tile, column, row });
        grid.addChild(tile);
      }
    }

    const distance = drag.axis === 'row' ? deltaX : deltaY;
    const period =
      (drag.axis === 'row' ? columns : rows) * cellStride;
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

    selectedLabel.text =
      drag.axis === 'row'
        ? `Moving row ${drag.row + 1}`
        : `Moving column ${drag.column + 1}`;
  };

  const finishDrag = (event: FederatedPointerEvent): void => {
    const drag = dragStart;
    if (!drag) {
      return;
    }

    updateDrag(event);
    dragStart = undefined;

    if (drag.axis) {
      const distance =
        drag.axis === 'row' ? event.global.x - drag.x : event.global.y - drag.y;
      const shift =
        Math.sign(distance) *
        Math.round(Math.abs(distance) / (tileSize + tileGap));

      if (shift !== 0) {
        if (drag.axis === 'row') {
          boardData.shiftRow(drag.row, shift);
          selectedLabel.text = `Shifted row ${drag.row + 1} ${shift > 0 ? 'right' : 'left'}`;
        } else {
          boardData.shiftColumn(drag.column, shift);
          selectedLabel.text = `Shifted column ${drag.column + 1} ${shift > 0 ? 'down' : 'up'}`;
        }
      } else {
        selectedLabel.text = 'Select a tile';
      }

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

      if (shift !== 0) {
        redrawBoard();
      }
      return;
    }

    if (event.type !== 'pointerup') {
      return;
    }

    const tile = tiles[drag.row * columns + drag.column];
    if (!tile) {
      throw new Error('Board tile is missing');
    }
    selectedTile = tile;
    selectedLabel.text = `Selected: column ${drag.column + 1}, row ${drag.row + 1}`;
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
      drawTile(tile, color, false);
      tile.on('pointerdown', (event) => {
        dragStart = {
          column,
          row,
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

  return board;
}