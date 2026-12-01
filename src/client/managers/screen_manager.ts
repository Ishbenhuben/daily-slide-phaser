import { Application, Container } from 'pixi.js';
import { createGameScreen } from '../screens/game_screen';
import { createMenuScreen } from '../screens/menu_screen';

export class ScreenManager {
  private currentScreen: Container | undefined;

  constructor(private readonly app: Application) {}

  start(): void {
    this.showMenu();
  }

  private showMenu(): void {
    this.showScreen(
      createMenuScreen(this.app.screen.width, () => this.showGame())
    );
  }

  private showGame(): void {
    this.showScreen(
      createGameScreen(
        this.app.screen.width,
        this.app.screen.height,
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
