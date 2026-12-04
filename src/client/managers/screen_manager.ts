import { Application, Container } from 'pixi.js';
import { DailyLevelManager } from './daily_level_manager';
import { LeaderboardManager } from './leaderboard_manager';
import type { LeaderboardMode } from '../../shared/api';
import type { Level } from './game_manager';
import { createGameScreen } from '../screens/game_screen';
import { createLeaderboardScreen } from '../screens/leaderboard_screen';
import { createMenuScreen } from '../screens/menu_screen';

export class ScreenManager {
  private currentScreen: Container | undefined;
  private readonly dailyLevelManager: DailyLevelManager;
  private readonly leaderboardManager = new LeaderboardManager();

  constructor(
    private readonly app: Application,
    postPuzzleDate?: string
  ) {
    this.dailyLevelManager = new DailyLevelManager(postPuzzleDate);
  }

  start(): void {
    this.showMenu();
  }

  private showMenu(): void {
    this.showScreen(
      createMenuScreen(
        this.app.screen.width,
        this.app.screen.height,
        () =>
          this.showGame(this.dailyLevelManager.getStandardLevel(), 'standard'),
        () =>
          this.showGame(
            this.dailyLevelManager.getChallengeLevel(),
            'challenge'
          ),
        () => this.showLeaderboard()
      )
    );
  }

  private showLeaderboard(): void {
    this.showScreen(
      createLeaderboardScreen(
        this.app.screen.width,
        this.app.screen.height,
        () => this.showMenu(),
        (mode) => this.leaderboardManager.getLeaderboard(mode)
      )
    );
  }

  private showGame(level: Level, mode: LeaderboardMode): void {
    this.showScreen(
      createGameScreen(
        this.app.screen.width,
        this.app.screen.height,
        level,
        mode,
        () => this.showMenu(),
        (moves) => this.leaderboardManager.submitScore(mode, moves)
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
