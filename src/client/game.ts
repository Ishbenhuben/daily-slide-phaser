import 'pixi.js/unsafe-eval';
import { Application, Text } from 'pixi.js';

const host = document.querySelector<HTMLElement>('#app');

if (!host) {
  throw new Error('Pixi game host element #app was not found');
}

const gameHost: HTMLElement = host;
const app = new Application();

async function initializeGame(): Promise<void> {
  try {
    await app.init({
      resizeTo: gameHost,
      backgroundColor: 0xffffff,
      antialias: true,
      preference: ['webgl', 'canvas'],
    });

    const title = new Text({
      text: 'Pixi is running',
      style: {
        fill: 0x1c1c1c,
        fontFamily: 'Arial, sans-serif',
        fontSize: 24,
      },
    });
    title.anchor.set(0.5);

    const centerTitle = (): void => {
      title.position.set(app.screen.width / 2, app.screen.height / 2);
    };

    app.stage.addChild(title);
    app.renderer.on('resize', centerTitle);
    centerTitle();
    gameHost.replaceChildren(app.canvas);
  } catch (error) {
    console.error('Failed to initialize Pixi:', error);
    const message =
      error instanceof Error ? error.message : 'Unknown initialization error';
    gameHost.textContent = `Unable to start the game: ${message}`;
  }
}

void initializeGame();
