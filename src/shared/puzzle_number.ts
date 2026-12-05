// Puzzle #1 is the launch day; the number goes up by one each UTC day.
const LAUNCH_DAY = '2026-12-05';
const DAY_MS = 24 * 60 * 60 * 1000;

/** The puzzle number for a YYYY-MM-DD day, or undefined before launch. */
export function getPuzzleNumber(day: string): number | undefined {
  const days = Math.round(
    (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${LAUNCH_DAY}T00:00:00Z`)) /
      DAY_MS
  );
  return Number.isFinite(days) && days >= 0 ? days + 1 : undefined;
}

/** A YYYY-MM-DD day as e.g. "Dec 2, 2026". */
export function formatPuzzleDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
