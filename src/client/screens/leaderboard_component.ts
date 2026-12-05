import type { LeaderboardEntry } from '../../shared/api';
import { createElement } from './dom';

type LeaderboardComponentOptions = {
  fontSize?: number;
  rowHeight?: number;
  messageFontSize?: number;
};

type LeaderboardComponent = {
  container: HTMLElement;
  setEntries: (entries: readonly LeaderboardEntry[]) => void;
  setMessage: (message: string) => void;
};

/** A ranked list of leaderboard rows, or a centred message in their place. */
export function createLeaderboardComponent(
  options: LeaderboardComponentOptions = {}
): LeaderboardComponent {
  const container = createElement('div', 'leaderboard-list');
  container.style.setProperty('--font-size', `${options.fontSize ?? 18}px`);
  container.style.setProperty('--row-height', `${options.rowHeight ?? 32}px`);
  container.style.setProperty(
    '--message-font-size',
    `${options.messageFontSize ?? 18}px`
  );

  function setMessage(text: string): void {
    container.replaceChildren(
      createElement('p', 'leaderboard-list-message', text)
    );
  }

  function setEntries(entries: readonly LeaderboardEntry[]): void {
    if (entries.length === 0) {
      setMessage('No scores yet today.');
      return;
    }

    const rows = createElement('ol', 'leaderboard-list-rows');
    for (const { rank, username, moves } of entries) {
      const row = createElement('li', 'leaderboard-list-row');
      row.append(
        createElement('span', 'leaderboard-list-name', `${rank}. ${username}`),
        createElement('span', 'leaderboard-list-score', `${moves} moves`)
      );
      rows.append(row);
    }
    container.replaceChildren(rows);
  }

  return { container, setEntries, setMessage };
}
