import { Container, Text } from 'pixi.js';
import { showScreen } from '../game';
import { createGameScreen } from './game_screen';

export function createMenuScreen(): Container {
  const screen = new Container();

  const title = new Text({
    text: 'Main Menu',
    style: { fill: 0x1c1c1c, fontSize: 32 },
  });
  title.anchor.set(0.5);
  title.position.set(200, 100);
  screen.addChild(title);

  const play = new Text({
    text: 'Play',
    style: { fill: 0x3366cc, fontSize: 24 },
  });
  play.anchor.set(0.5);
  play.position.set(200, 180);
  play.eventMode = 'static';
  play.cursor = 'pointer';
  play.addEventListener('click', () => {
    showScreen(createGameScreen());
  });

  screen.addChild(play);

  return screen;
}