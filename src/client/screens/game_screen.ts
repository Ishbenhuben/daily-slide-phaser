import { Container, Graphics, Text } from 'pixi.js';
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
  const gridWidth = tileSize * columns + tileGap * (columns - 1);
  const gridHeight = tileSize * rows + tileGap * (rows - 1);
  const gridX = (screenWidth - gridWidth) / 2;
  const gridY = (screenHeight - gridHeight) / 2;
  grid.position.set(gridX, gridY);
  board.addChild(grid);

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
  let selectedTileColor = 0;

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
      tile.on('pointertap', () => {
        if (selectedTile) {
          drawTile(selectedTile, selectedTileColor, false);
        }

        drawTile(tile, color, true);
        selectedTile = tile;
        selectedTileColor = color;
        selectedLabel.text = `Selected: column ${column + 1}, row ${row + 1}`;
        console.log(`Clicked tile at column ${column + 1}, row ${row + 1}`);
      });
      grid.addChild(tile);
    }
  }

  return board;
}