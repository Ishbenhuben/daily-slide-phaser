import { Application, Container } from 'pixi.js';
import { Level } from './game_manager';
import { BoardData } from '../models/board_data';
import { createGameScreen } from '../screens/game_screen';
import { createMenuScreen } from '../screens/menu_screen';

const STANDARD_GAME_COLORS: readonly number[] = [
  0xef4444, 0x3b82f6, 0xfacc15,
];
const CHALLENGE_GAME_COLORS: readonly number[] = [
  ...STANDARD_GAME_COLORS,
  0x22c55e,
];

export class ScreenManager {
  private currentScreen: Container | undefined;

  constructor(private readonly app: Application) {}

  start(): void {
    this.showMenu();
  }

  private showMenu(): void {
    this.showScreen(
      createMenuScreen(
        this.app.screen.width,
        () => this.showGame(4, 4, STANDARD_GAME_COLORS),
        () => this.showGame(6, 6, CHALLENGE_GAME_COLORS)
      )
    );
  }

  private showGame(
    columns: number,
    rows: number,
    colors: readonly number[]
  ): void {
    const initialBoardData = new BoardData(columns, rows, colors);
    const level = new Level(initialBoardData);

    this.showScreen(
      createGameScreen(
        this.app.screen.width,
        this.app.screen.height,
        level,
        () => this.showMenu()
      )
    );
  }

  private showScreen(next: Container): void {
    if (this.currentScreen) {
      this.app.stage.removeChild(this.currentScreen);
      this.currentScreen.destroy({ children: true });
    }

    this.currentScreen = next;
    this.app.stage.addChild(next);
  }
}
