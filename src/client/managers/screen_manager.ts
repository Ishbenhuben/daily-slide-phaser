import { showToast } from '@devvit/web/client';
import { DailyLevelManager } from './daily_level_manager';
import { LeaderboardManager } from './leaderboard_manager';
import type { LeaderboardMode } from '../../shared/api';
import type { Level } from './game_manager';
import { createGameScreen } from '../screens/game_screen';
import { createLeaderboardScreen } from '../screens/leaderboard_screen';
import { createMenuScreen } from '../screens/menu_screen';

export class ScreenManager {
  private readonly dailyLevelManager: DailyLevelManager;
  private readonly leaderboardManager = new LeaderboardManager();

  constructor(
    private readonly host: HTMLElement,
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
        () =>
          this.showGame(this.dailyLevelManager.getStandardLevel(), 'standard'),
        () =>
          this.showGame(
            this.dailyLevelManager.getChallengeLevel(),
            'challenge'
          ),
        () => this.showLeaderboard(),
        // TODO: replace with a settings screen (theme, sound, haptics).
        () => showToast('Settings coming soon'),
        this.dailyLevelManager.getPuzzleDate()
      )
    );
  }

  private showLeaderboard(): void {
    this.showScreen(
      createLeaderboardScreen(
        () => this.showMenu(),
        (mode) => this.leaderboardManager.getLeaderboard(mode)
      )
    );
  }

  private showGame(level: Level, mode: LeaderboardMode): void {
    this.showScreen(
      createGameScreen(
        level,
        mode,
        this.dailyLevelManager.getPuzzleDate(),
        () => this.showMenu(),
        (moves) => this.leaderboardManager.submitScore(mode, moves)
      )
    );
  }

  private showScreen(next: HTMLElement): void {
    this.host.replaceChildren(next);
  }
}
