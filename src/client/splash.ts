import { requestExpandedMode } from '@devvit/web/client';

const startButton = document.querySelector<HTMLButtonElement>('#start-button');
const puzzleDate = document.querySelector<HTMLElement>('#puzzle-date');

if (!startButton || !puzzleDate) {
  throw new Error('Splash screen elements are missing');
}

startButton.addEventListener('click', (event) => {
  requestExpandedMode(event, 'game');
});

const today = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
  .format(new Date())
  .toUpperCase();
puzzleDate.textContent = `DAILY PUZZLE - ${today}`;
