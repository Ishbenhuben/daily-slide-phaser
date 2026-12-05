import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { LeaderboardMode, LeaderboardResponse } from '../../shared/api';
import { createBackButton } from './back_button';
import { createLeaderboardComponent } from './leaderboard_component';

type ModeButton = {
  container: Container;
  setSelected: (selected: boolean) => void;
};

export function createLeaderboardScreen(
  screenWidth: number,
  screenHeight: number,
  onBackToMenu: () => void,
  getLeaderboard: (mode: LeaderboardMode) => Promise<LeaderboardResponse>
): Container {
  const screen = new Container();

  screen.addChild(createBackButton(onBackToMenu));

  const title = new Text({
    text: 'Leaderboard',
    style: { fill: 0x1c1c1c, fontFamily: 'Rubik', fontSize: 30 },
  });
  title.anchor.set(0.5, 0);
  title.position.set(screenWidth / 2, 54);
  screen.addChild(title);

  let selectedMode: LeaderboardMode = 'standard';
  let requestId = 0;
  const modeButtonWidth = Math.min(140, Math.max(100, (screenWidth - 48) / 2));
  const modeButtonGap = 12;
  const firstButtonX = (screenWidth - modeButtonWidth * 2 - modeButtonGap) / 2;
  const standardButton = createModeButton(
    firstButtonX,
    112,
    modeButtonWidth,
    'Standard',
    0x3366cc,
    () => selectMode('standard')
  );
  const challengeButton = createModeButton(
    firstButtonX + modeButtonWidth + modeButtonGap,
    112,
    modeButtonWidth,
    'Challenge',
    0x7c3aed,
    () => selectMode('challenge')
  );
  screen.addChild(standardButton.container, challengeButton.container);

  const dayLabel = new Text({
    text: '',
    style: { fill: 0x4b5563, fontFamily: 'Rubik', fontSize: 16 },
  });
  dayLabel.anchor.set(0.5, 0);
  dayLabel.position.set(screenWidth / 2, 178);
  screen.addChild(dayLabel);

  const leaderboard = createLeaderboardComponent(Math.max(1, screenWidth - 48));
  leaderboard.container.position.set(24, 218);
  screen.addChild(leaderboard.container);

  const retryButton = new Text({
    text: 'Retry',
    style: { fill: 0x3366cc, fontFamily: 'Rubik', fontSize: 20 },
  });
  retryButton.anchor.set(0.5);
  retryButton.position.set(screenWidth / 2, Math.max(280, screenHeight - 64));
  retryButton.eventMode = 'static';
  retryButton.cursor = 'pointer';
  retryButton.visible = false;
  retryButton.on('pointertap', () => void loadLeaderboard(selectedMode));
  screen.addChild(retryButton);

  standardButton.setSelected(true);

  function selectMode(mode: LeaderboardMode): void {
    selectedMode = mode;
    standardButton.setSelected(mode === 'standard');
    challengeButton.setSelected(mode === 'challenge');
    void loadLeaderboard(mode);
  }

  async function loadLeaderboard(mode: LeaderboardMode): Promise<void> {
    const currentRequestId = ++requestId;
    dayLabel.text = '';
    leaderboard.setMessage('Loading leaderboard...');
    retryButton.visible = false;

    try {
      const response = await getLeaderboard(mode);
      if (screen.destroyed || currentRequestId !== requestId) {
        return;
      }

      dayLabel.text = `Scores for ${response.day}`;
      leaderboard.setEntries(response.entries);
    } catch (error: unknown) {
      console.error(`Failed to load the ${mode} leaderboard:`, error);
      if (!screen.destroyed && currentRequestId === requestId) {
        leaderboard.setMessage('Unable to load the leaderboard.');
        retryButton.visible = true;
      }
    }
  }

  void loadLeaderboard(selectedMode);
  return screen;
}

function createModeButton(
  x: number,
  y: number,
  width: number,
  label: string,
  selectedColor: number,
  onClick: () => void
): ModeButton {
  const height = 48;
  const container = new Container();
  container.position.set(x, y);
  container.eventMode = 'static';
  container.cursor = 'pointer';
  container.hitArea = new Rectangle(0, 0, width, height);

  const background = new Graphics();
  container.addChild(background);

  const text = new Text({
    text: label,
    style: { fill: 0xffffff, fontFamily: 'Rubik', fontSize: 18 },
  });
  text.anchor.set(0.5);
  text.position.set(width / 2, height / 2);
  container.addChild(text);

  let selected = false;
  const setSelected = (isSelected: boolean): void => {
    selected = isSelected;
    background
      .clear()
      .roundRect(0, 0, width, height, 10)
      .fill(selected ? selectedColor : 0x6b7280);
  };
  container.on('pointertap', onClick);
  setSelected(selected);

  return { container, setSelected };
}
