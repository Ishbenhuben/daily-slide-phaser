import { createElement } from './dom';

// Placeholder chevron until an official back icon is added to assets/icons.
const BACK_ICON_SVG =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
  '<path d="M15 5L8 12L15 19" stroke="#1c1c1c" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function createBackButton(onBackToMenu: () => void): HTMLButtonElement {
  const button = createElement('button', 'icon-button back-button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Back to menu');
  button.innerHTML = BACK_ICON_SVG;
  button.addEventListener('click', onBackToMenu);
  return button;
}
