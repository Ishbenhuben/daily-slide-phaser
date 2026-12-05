import type { LeaderboardMode, LeaderboardResponse } from '../../shared/api';
import { createBackButton } from './back_button';
import { createElement, toCssColor } from './dom';
import { createLeaderboardComponent } from './leaderboard_component';

type ModeButton = {
  button: HTMLButtonElement;
  setSelected: (selected: boolean) => void;
};

export function createLeaderboardScreen(
  onBackToMenu: () => void,
  getLeaderboard: (mode: LeaderboardMode) => Promise<LeaderboardResponse>
): HTMLElement {
  const screen = createElement('div', 'screen leaderboard-screen');
  screen.append(
    createBackButton(onBackToMenu),
    createElement('h1', 'leaderboard-title', 'Leaderboard')
  );

  let selectedMode: LeaderboardMode = 'standard';
  let requestId = 0;
  const standardButton = createModeButton('Standard', 0x3366cc, () =>
    selectMode('standard')
  );
  const challengeButton = createModeButton('Challenge', 0x7c3aed, () =>
    selectMode('challenge')
  );
  const modeTabs = createElement('div', 'mode-tabs');
  modeTabs.append(standardButton.button, challengeButton.button);

  const dayLabel = createElement('p', 'day-label');
  const leaderboard = createLeaderboardComponent();
  leaderboard.container.classList.add('leaderboard-screen-list');

  const retryButton = createElement('button', 'retry-button', 'Retry');
  retryButton.type = 'button';
  retryButton.hidden = true;
  retryButton.addEventListener(
    'click',
    () => void loadLeaderboard(selectedMode)
  );

  screen.append(modeTabs, dayLabel, leaderboard.container, retryButton);
  standardButton.setSelected(true);

  function selectMode(mode: LeaderboardMode): void {
    selectedMode = mode;
    standardButton.setSelected(mode === 'standard');
    challengeButton.setSelected(mode === 'challenge');
    void loadLeaderboard(mode);
  }

  async function loadLeaderboard(mode: LeaderboardMode): Promise<void> {
    const currentRequestId = ++requestId;
    dayLabel.textContent = '';
    leaderboard.setMessage('Loading leaderboard...');
    retryButton.hidden = true;

    try {
      const response = await getLeaderboard(mode);
      if (!screen.isConnected || currentRequestId !== requestId) {
        return;
      }

      dayLabel.textContent = `Scores for ${response.day}`;
      leaderboard.setEntries(response.entries);
    } catch (error: unknown) {
      console.error(`Failed to load the ${mode} leaderboard:`, error);
      if (screen.isConnected && currentRequestId === requestId) {
        leaderboard.setMessage('Unable to load the leaderboard.');
        retryButton.hidden = false;
      }
    }
  }

  void loadLeaderboard(selectedMode);
  return screen;
}

function createModeButton(
  label: string,
  selectedColor: number,
  onClick: () => void
): ModeButton {
  const button = createElement('button', 'mode-tab', label);
  button.type = 'button';
  button.style.setProperty('--selected-color', toCssColor(selectedColor));
  button.addEventListener('click', onClick);

  const setSelected = (selected: boolean): void => {
    button.classList.toggle('is-selected', selected);
  };
  setSelected(false);

  return { button, setSelected };
}
