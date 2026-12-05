import { CanvasTextMetrics, Container, Text, TextStyle } from 'pixi.js';
import type { LeaderboardEntry } from '../../shared/api';

type LeaderboardComponentOptions = {
  fontSize?: number;
  rowHeight?: number;
  messageFontSize?: number;
};

type LeaderboardComponent = {
  container: Container;
  setEntries: (entries: readonly LeaderboardEntry[]) => void;
  setMessage: (message: string) => void;
};

export function createLeaderboardComponent(
  width: number,
  options: LeaderboardComponentOptions = {}
): LeaderboardComponent {
  const fontSize = options.fontSize ?? 18;
  const rowHeight = options.rowHeight ?? 32;
  const messageFontSize = options.messageFontSize ?? 18;
  const container = new Container();
  const message = new Text({
    text: '',
    style: {
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize: messageFontSize,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: width,
    },
  });
  message.anchor.set(0.5, 0);
  message.position.set(width / 2, 0);

  function setMessage(text: string): void {
    clearRows();
    message.text = text;
    if (!message.parent) {
      container.addChild(message);
    }
  }

  function setEntries(entries: readonly LeaderboardEntry[]): void {
    clearRows();
    message.removeFromParent();

    if (entries.length === 0) {
      setMessage('No scores yet today.');
      return;
    }

    const nameStyle = new TextStyle({
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize,
    });
    const scoreStyle = new TextStyle({
      fill: 0x1c1c1c,
      fontFamily: 'Rubik',
      fontSize,
      align: 'right',
    });
    const scoreColumnWidth = Math.min(88, width * 0.35);

    entries.forEach(({ rank, username, moves }, index) => {
      const rowY = index * rowHeight;
      const name = new Text({
        text: truncateWithEllipsis(
          `${rank}. ${username}`,
          Math.max(1, width - scoreColumnWidth - 8),
          nameStyle
        ),
        style: nameStyle,
      });
      name.position.set(0, rowY);

      const score = new Text({
        text: `${moves} moves`,
        style: scoreStyle,
      });
      score.anchor.set(1, 0);
      score.position.set(width, rowY);
      container.addChild(name, score);
    });
  }

  function clearRows(): void {
    for (const child of container.removeChildren()) {
      if (child !== message) {
        child.destroy();
      }
    }
  }

  return { container, setEntries, setMessage };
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
