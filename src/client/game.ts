import 'pixi.js/unsafe-eval';
import { Application } from 'pixi.js';

import { ScreenManager } from './managers/screen_manager';

const host = document.querySelector<HTMLElement>('#app');

if (!host) {
  throw new Error('Pixi game host element #app was not found');
}

const gameHost: HTMLElement = host;
const app = new Application();

async function initializeGame(): Promise<void> {
  try {
    await document.fonts
      .load('16px Rubik')
      .catch((error: unknown) =>
        console.error('Failed to load Rubik font:', error)
      );
    await app.init({
      resizeTo: gameHost,
      backgroundColor: 0xffffff,
      antialias: true,
      preference: ['webgl', 'canvas'],
    });

    const screenManager = new ScreenManager(app);
    screenManager.start();
    gameHost.replaceChildren(app.canvas);
  } catch (error) {
    console.error('Failed to initialize Pixi:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown initialization error';
    gameHost.textContent = `Unable to start the game: ${message}`;
  }
}

void initializeGame();
