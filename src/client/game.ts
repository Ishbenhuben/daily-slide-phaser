import 'pixi.js/unsafe-eval';
import { Application, Container,} from 'pixi.js';

import { createMenuScreen } from './screens/menu_screen';

const host = document.querySelector<HTMLElement>('#app');

if (!host) {
  throw new Error('Pixi game host element #app was not found');
}

const gameHost: HTMLElement = host;
const app = new Application();
let currentScreen: Container | undefined;

async function initializeGame(): Promise<void> {
  try {
    await app.init({
      resizeTo: gameHost,
      backgroundColor: 0xffffff,
      antialias: true,
      preference: ['webgl', 'canvas'],
    });

    const menuScreen = createMenuScreen();
    showScreen(menuScreen);
    gameHost.replaceChildren(app.canvas);
  } catch (error) {
    console.error('Failed to initialize Pixi:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown initialization error';
    gameHost.textContent = `Unable to start the game: ${message}`;
  }
}

export function showScreen(next: Container): void {
  if (currentScreen) {
    app.stage.removeChild(currentScreen);
    currentScreen.destroy({ children: true });
  }

  currentScreen = next;
  app.stage.addChild(next);
}

void initializeGame();
