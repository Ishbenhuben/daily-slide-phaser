import type { LeaderboardMode, LeaderboardResponse } from '../../shared/api';
import { createBackButton } from './back_button';
import { createElement, toCssColor } from './dom';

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
  const entries = createElement('ol', 'leaderboard-entries');
  entries.hidden = true;
  const status = createElement(
    'p',
    'leaderboard-status',
    'Loading leaderboard...'
  );

  const retryButton = createElement('button', 'retry-button', 'Retry');
  retryButton.type = 'button';
  retryButton.hidden = true;
  retryButton.addEventListener(
    'click',
    () => void loadLeaderboard(selectedMode)
  );

  screen.append(modeTabs, dayLabel, entries, status, retryButton);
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
    status.textContent = 'Loading leaderboard...';
    status.hidden = false;
    clearEntries();
    retryButton.hidden = true;

    try {
      const response = await getLeaderboard(mode);
      if (!screen.isConnected || currentRequestId !== requestId) {
        return;
      }

      dayLabel.textContent = `Scores for ${response.day}`;
      if (response.entries.length === 0) {
        status.textContent = 'No scores yet today.';
        return;
      }

      status.hidden = true;
      entries.hidden = false;
      for (const { rank, username, moves } of response.entries) {
        const entry = createElement('li', 'leaderboard-entry');
        entry.append(
          createElement('span', 'entry-name', `${rank}. ${username}`),
          createElement('span', 'entry-score', `${moves}`)
        );
        entries.append(entry);
      }
    } catch (error: unknown) {
      console.error(`Failed to load the ${mode} leaderboard:`, error);
      if (screen.isConnected && currentRequestId === requestId) {
        status.textContent = 'Unable to load the leaderboard.';
        status.hidden = false;
        retryButton.hidden = false;
      }
    }
  }

  function clearEntries(): void {
    entries.replaceChildren();
    entries.hidden = true;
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
