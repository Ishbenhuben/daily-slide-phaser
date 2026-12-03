import { Container, Graphics, Rectangle, Text } from 'pixi.js';

export function createMenuScreen(
  screenWidth: number,
  onStandardMode: () => void,
  onChallengeMode: () => void,
  onLeaderboard: () => void
): Container {
  const screen = new Container();

  const title = new Text({
    text: 'twistie',
    style: { fill: 0x1c1c1c, fontFamily: 'Rubik', fontSize: 32 },
  });
  title.anchor.set(0.5);
  title.position.set(screenWidth / 2, 100);
  screen.addChild(title);

  screen.addChild(
    createModeButton(screenWidth, 190, 'Standard Mode', 0x3366cc, onStandardMode)
  );
  screen.addChild(
    createModeButton(screenWidth, 270, 'Challenge Mode', 0x7c3aed, onChallengeMode)
  );
  screen.addChild(
    createModeButton(screenWidth, 350, 'Leaderboard', 0x15803d, onLeaderboard)
  );

  return screen;
}

function createModeButton(
  screenWidth: number,
  y: number,
  label: string,
  color: number,
  onClick: () => void
): Container {
  const width = Math.min(280, Math.max(1, screenWidth - 48));
  const height = 56;
  const button = new Container();
  button.position.set((screenWidth - width) / 2, y);
  button.eventMode = 'static';
  button.cursor = 'pointer';
  button.hitArea = new Rectangle(0, 0, width, height);
  button.on('pointertap', onClick);

  const background = new Graphics();
  background.roundRect(0, 0, width, height, 12).fill(color);
  button.addChild(background);

  const text = new Text({
    text: label,
    style: { fill: 0xffffff, fontFamily: 'Rubik', fontSize: 22 },
  });
  text.anchor.set(0.5);
  text.position.set(width / 2, height / 2);
  button.addChild(text);

  return button;
}