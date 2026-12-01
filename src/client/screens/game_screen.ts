import { Container, Text } from 'pixi.js';
import { showScreen } from '../game';
import { createMenuScreen } from './menu_screen';

export function createGameScreen(): Container {
  const screen = new Container();

  const title = new Text({
    text: 'Game Screen',
    style: { fill: 0x1c1c1c, fontSize: 32 },
  });
  title.anchor.set(0.5);
  title.position.set(200, 100);
  screen.addChild(title);

  const menu = new Text({
    text: 'Menu',
    style: { fill: 0x3366cc, fontSize: 24 },
  });
  menu.anchor.set(0.0);
  menu.position.set(0, 0);
  menu.eventMode = 'static';
  menu.cursor = 'pointer';
  menu.addEventListener('click', () => {
    showScreen(createMenuScreen());
  });

  screen.addChild(menu);

  return screen;
}