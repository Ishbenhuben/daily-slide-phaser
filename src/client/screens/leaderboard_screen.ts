import {
  CanvasTextMetrics,
  Container,
  Graphics,
  Rectangle,
  Text,
  TextStyle,
} from 'pixi.js';
import type {
  LeaderboardMode,
  LeaderboardResponse,
} from '../../shared/api';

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

  const backButton = new Text({
    text: 'Menu',
    style: { fill: 0x3366cc, fontFamily: 'Rubik', fontSize: 24 },
  });
  backButton.position.set(16, 12);
  backButton.eventMode = 'static';
  backButton.cursor = 'pointer';
  backButton.on('pointertap', onBackToMenu);
  screen.addChild(backButton);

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
  const firstButtonX =
    (screenWidth - modeButtonWidth * 2 - modeButtonGap) / 2;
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

  const entriesWidth = Math.max(1, screenWidth - 48);
  const entries = new Container();
  entries.position.set(24, 218);
  entries.visible = false;
  screen.addChild(entries);

  const status = new Text({
    text: 'Loading leaderboard...',
    style: {
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize: 18,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: entriesWidth,
    },
  });
  status.anchor.set(0.5, 0);
  status.position.set(screenWidth / 2, 218);
  screen.addChild(status);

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
    status.text = 'Loading leaderboard...';
    status.visible = true;
    clearEntries();
    retryButton.visible = false;

    try {
      const response = await getLeaderboard(mode);
      if (screen.destroyed || currentRequestId !== requestId) {
        return;
      }

      dayLabel.text = `Scores for ${response.day}`;
      if (response.entries.length === 0) {
        status.text = 'No scores yet today.';
        return;
      }

      status.visible = false;
      entries.visible = true;
      const nameColumnWidth = Math.max(1, entriesWidth - 88);
      const nameStyle = new TextStyle({
        fill: 0x1c1c1c,
        fontFamily: 'Rubik',
        fontSize: 18,
      });
      response.entries.forEach(({ rank, username, moves }, index) => {
        const rowY = index * 32;
        const name = new Text({
          text: truncateWithEllipsis(
            `${rank}. ${username}`,
            nameColumnWidth,
            nameStyle
          ),
          style: nameStyle,
        });
        name.position.set(0, rowY);

        const score = new Text({
          text: `${moves}`,
          style: {
            fill: 0x1c1c1c,
            fontFamily: 'Rubik',
            fontSize: 18,
            align: 'right',
          },
        });
        score.anchor.set(1, 0);
        score.position.set(entriesWidth, rowY);
        entries.addChild(name, score);
      });
    } catch (error: unknown) {
      console.error(`Failed to load the ${mode} leaderboard:`, error);
      if (!screen.destroyed && currentRequestId === requestId) {
        status.text = 'Unable to load the leaderboard.';
        status.visible = true;
        retryButton.visible = true;
      }
    }
  }

  function clearEntries(): void {
    for (const entry of entries.removeChildren()) {
      entry.destroy();
    }
    entries.visible = false;
  }

  void loadLeaderboard(selectedMode);
  return screen;
}

function truncateWithEllipsis(
  text: string,
  maxWidth: number,
  style: TextStyle
): string {
  if (CanvasTextMetrics.measureText(text, style).width <= maxWidth) {
    return text;
  }

  const characters = Array.from(text);
  let low = 0;
  let high = characters.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${characters.slice(0, middle).join('')}…`;
    if (CanvasTextMetrics.measureText(candidate, style).width <= maxWidth) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }

  return `${characters.slice(0, low).join('')}…`;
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
