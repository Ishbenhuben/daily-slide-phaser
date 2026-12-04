import { Assets, Container, Graphics, Rectangle, Sprite, Text } from 'pixi.js';

const leaderboardIconUrl = new URL(
  '../assets/leaderboard_icon.png?no-inline',
  import.meta.url
).href;

export function createMenuScreen(
  screenWidth: number,
  screenHeight: number,
  onStandardMode: () => void,
  onChallengeMode: () => void,
  onLeaderboard: () => void
): Container {
  const screen = new Container();

  const brand = new Container();
  brand.position.set(24, 24);

  const logo = new Graphics()
    .roundRect(0, 0, 15, 15, 5)
    .fill(0xffcd38)
    .roundRect(19, 0, 15, 15, 5)
    .fill(0xff4d61)
    .roundRect(0, 19, 15, 15, 5)
    .fill(0x3c79ff)
    .roundRect(19, 19, 15, 15, 5)
    .fill(0x2ecf7d);
  brand.addChild(logo);

  const title = new Text({
    text: 'twistie',
    style: {
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize: 28,
      fontWeight: '700',
    },
  });
  title.anchor.set(0, 0.5);
  title.position.set(44, 17);
  brand.addChild(title);
  screen.addChild(brand);

  const leaderboardButtonSize = 44;
  const leaderboardButton = new Container();
  leaderboardButton.position.set(screenWidth - leaderboardButtonSize - 24, 24);
  leaderboardButton.eventMode = 'static';
  leaderboardButton.cursor = 'pointer';
  leaderboardButton.hitArea = new Rectangle(
    0,
    0,
    leaderboardButtonSize,
    leaderboardButtonSize
  );
  leaderboardButton.on('pointertap', onLeaderboard);
  leaderboardButton.addChild(
    new Graphics()
      .roundRect(0, 0, leaderboardButtonSize, leaderboardButtonSize, 12)
      .fill(0xffffff)
      .stroke({ color: 0xd1d5db, width: 1 })
  );
  screen.addChild(leaderboardButton);

  void Assets.load(leaderboardIconUrl)
    .then((texture) => {
      if (leaderboardButton.destroyed) {
        return;
      }

      const icon = new Sprite(texture);
      const iconSize = leaderboardButtonSize - 14;
      icon.width = iconSize;
      icon.height = iconSize;
      icon.position.set(7, 7);
      leaderboardButton.addChild(icon);
    })
    .catch((error: unknown) => {
      console.error('Failed to load leaderboard icon:', error);
    });

  const gridSize = Math.max(
    28,
    Math.min(300, screenWidth - 48, screenHeight * 0.5, screenHeight - 344)
  );
  const tileGap = 8;
  const tileSize = (gridSize - tileGap * 3) / 4;
  const gridY = (screenHeight - gridSize) / 2;
  const gridTitle = new Text({
    text: "untwist today's puzzle",
    style: {
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize: 18,
      fontWeight: '600',
    },
  });
  gridTitle.anchor.set(0.5, 1);
  gridTitle.position.set(screenWidth / 2, gridY - 12);
  screen.addChild(gridTitle);

  const placeholderGrid = new Container();
  placeholderGrid.eventMode = 'none';
  placeholderGrid.position.set((screenWidth - gridSize) / 2, gridY);
  const tileColors = [0xffcd38, 0xff4d61, 0x3c79ff, 0x2ecf7d];

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const tileColor = tileColors[(row * 3 + column) % tileColors.length];
      if (tileColor === undefined) {
        throw new Error('Placeholder grid tile color is missing');
      }

      const tile = new Graphics()
        .roundRect(0, 0, tileSize, tileSize, 8)
        .fill(tileColor);
      tile.position.set(
        column * (tileSize + tileGap),
        row * (tileSize + tileGap)
      );
      placeholderGrid.addChild(tile);
    }
  }
  screen.addChild(placeholderGrid);

  const buttonGap = 12;
  const buttonWidth = Math.max(
    1,
    Math.min(280, (screenWidth - 48 - buttonGap) / 2)
  );
  const buttonsWidth = buttonWidth * 2 + buttonGap;
  const buttonsX = (screenWidth - buttonsWidth) / 2;
  const buttonHeight = 56;
  const buttonsY = Math.min(
    (screenHeight + gridSize) / 2 + 32,
    screenHeight - buttonHeight * 2 - 12 - 24
  );
  screen.addChild(
    createButton(
      buttonWidth,
      buttonsX,
      buttonsY,
      'Standard',
      0x2d63e0,
      onStandardMode
    )
  );
  screen.addChild(
    createButton(
      buttonWidth,
      buttonsX + buttonWidth + buttonGap,
      buttonsY,
      'Challenge',
      0xe8364a,
      onChallengeMode
    )
  );
  const communityButtonWidth = Math.min(280, Math.max(1, screenWidth - 48));
  screen.addChild(
    createComingSoonButton(
      communityButtonWidth,
      (screenWidth - communityButtonWidth) / 2,
      buttonsY + buttonHeight + 12
    )
  );

  return screen;
}

function createComingSoonButton(
  width: number,
  x: number,
  y: number
): Container {
  const height = 56;
  const button = new Container();
  button.position.set(x, y);
  button.eventMode = 'none';

  button.addChild(
    new Graphics()
      .roundRect(0, 0, width, height, 12)
      .fill(0xf3f4f6)
      .stroke({ color: 0xd1d5db, width: 1 })
  );

  const title = new Text({
    text: 'Community Puzzles',
    style: {
      fill: 0x6b7280,
      fontFamily: 'Rubik',
      fontSize: Math.max(12, Math.min(18, (width - 24) / 9.5)),
      fontWeight: '600',
    },
  });
  title.anchor.set(0.5);
  title.position.set(width / 2, 20);
  button.addChild(title);

  const subtitle = new Text({
    text: 'Coming soon',
    style: {
      fill: 0x9ca3af,
      fontFamily: 'Rubik',
      fontSize: 11,
      fontWeight: '500',
    },
  });
  subtitle.anchor.set(0.5);
  subtitle.position.set(width / 2, 41);
  button.addChild(subtitle);

  return button;
}

function createButton(
  width: number,
  x: number,
  y: number,
  label: string,
  color: number,
  onClick: () => void
): Container {
  const height = 56;
  const button = new Container();
  button.position.set(x, y);
  button.eventMode = 'static';
  button.cursor = 'pointer';
  button.hitArea = new Rectangle(0, 0, width, height);
  button.on('pointertap', onClick);

  const background = new Graphics();
  background.roundRect(0, 0, width, height, 12).fill(color);
  button.addChild(background);

  const text = new Text({
    text: label,
    style: {
      fill: 0xffffff,
      fontFamily: 'Rubik',
      fontSize: Math.max(
        12,
        Math.min(22, (width - 16) / (label.length * 0.55))
      ),
    },
  });
  text.anchor.set(0.5);
  text.position.set(width / 2, height / 2);
  button.addChild(text);

  return button;
}
