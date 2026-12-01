import { Container, Text } from 'pixi.js';

export function createMenuScreen(
  screenWidth: number,
  onPlay: () => void
): Container {
  const screen = new Container();

  const title = new Text({
    text: 'Main Menu',
    style: { fill: 0x1c1c1c, fontSize: 32 },
  });
  title.anchor.set(0.5);
  title.position.set(screenWidth / 2, 100);
  screen.addChild(title);

  const play = new Text({
    text: 'Play',
    style: { fill: 0x3366cc, fontSize: 24 },
  });
  play.anchor.set(0.5);
  play.position.set(200, 180);
  play.eventMode = 'static';
  play.cursor = 'pointer';
  play.on('pointertap', onPlay);

  screen.addChild(play);

  return screen;
}