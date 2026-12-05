// Stand-in for `@devvit/web/client` when running the client locally with
// `npm run dev:local`. Only the exports the client uses are mocked.
// Add `?date=YYYY-MM-DD` to the URL to play a specific day's puzzle.

const puzzleDate =
  new URLSearchParams(window.location.search).get('date') ?? undefined;

export const context = {
  postData: puzzleDate === undefined ? undefined : { puzzleDate },
};

// Reddit shows toasts in its own UI; locally, show a simple DOM toast.
export function showToast(text: string | { text: string }): void {
  const message = typeof text === 'string' ? text : text.text;
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText =
    'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);' +
    'padding:10px 16px;border-radius:999px;background:#1c1c1c;color:#fff;' +
    'font:500 14px Rubik,sans-serif;z-index:10;pointer-events:none;';
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2000);
}

export function requestExpandedMode(_event: Event, entry: string): void {
  window.location.assign(`/${entry}.html${window.location.search}`);
}
