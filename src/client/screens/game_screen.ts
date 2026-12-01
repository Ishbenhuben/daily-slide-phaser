import { Container, Graphics, Text } from 'pixi.js';

export function createGameScreen(
  screenWidth: number,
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
  screen.addChild(createBoard(screenWidth));

  return screen;
}

function createBoard(screenWidth: number): Container {
  const board = new Container();
  const grid = new Container();
  const tileGap = 8;
  const tileSize = Math.max(
    1,
    Math.min(64, (screenWidth - 48 - tileGap * 3) / 4)
  );
  const gridSize = tileSize * 4 + tileGap * 3;
  const gridX = (screenWidth - gridSize) / 2;
  const gridY = 180;
  grid.position.set(gridX, gridY);
  board.addChild(grid);

  const selectedLabel = new Text({
    text: 'Select a tile',
    style: { fill: 0x1c1c1c, fontSize: 20 },
  });
  selectedLabel.anchor.set(0.5);
  selectedLabel.position.set(screenWidth / 2, gridY + gridSize + 32);
  board.addChild(selectedLabel);

  const drawTile = (tile: Graphics, selected: boolean): void => {
    tile
      .clear()
      .roundRect(0, 0, tileSize, tileSize, 8)
      .fill(selected ? 0x75b798 : 0xe5e7eb)
      .stroke({ color: selected ? 0x287a53 : 0x9ca3af, width: 2 });
  };

  let selectedTile: Graphics | undefined;

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const tile = new Graphics();
      tile.position.set(
        column * (tileSize + tileGap),
        row * (tileSize + tileGap)
      );
      tile.eventMode = 'static';
      tile.cursor = 'pointer';
      drawTile(tile, false);
      tile.on('pointertap', () => {
        if (selectedTile) {
          drawTile(selectedTile, false);
        }

        drawTile(tile, true);
        selectedTile = tile;
        selectedLabel.text = `Selected: row ${row + 1}, column ${column + 1}`;
        console.log(`Clicked tile at row ${row + 1}, column ${column + 1}`);
      });
      grid.addChild(tile);
    }
  }

  return board;
}