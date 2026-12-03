import 'pixi.js/unsafe-eval';
import { Application } from 'pixi.js';
import { context } from '@devvit/web/client';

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
      backgroundColor: 0xece5d6,
      antialias: true,
      preference: ['webgl', 'canvas'],
    });

    const screenManager = new ScreenManager(app, getPostPuzzleDate());
    screenManager.start();
    gameHost.replaceChildren(app.canvas);
  } catch (error) {
    console.error('Failed to initialize Pixi:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown initialization error';
    gameHost.textContent = `Unable to start the game: ${message}`;
  }
}

function getPostPuzzleDate(): string | undefined {
  const puzzleDate = context.postData?.puzzleDate;
  if (puzzleDate === undefined) {
    return undefined;
  }

  if (
    typeof puzzleDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(puzzleDate)
  ) {
    console.error('The current post has an invalid puzzleDate:', puzzleDate);
    return undefined;
  }

  const parsedDate = new Date(`${puzzleDate}T00:00:00.000Z`);
  if (
    !Number.isFinite(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== puzzleDate
  ) {
    console.error('The current post has an invalid puzzleDate:', puzzleDate);
    return undefined;
  }

  return puzzleDate;
}

void initializeGame();
