import { createElement, toCssColor } from './dom';
import { createIconButton } from './icon';

const LOGO_COLORS: readonly number[] = [0xffcd38, 0xff4d61, 0x3c79ff, 0x2ecf7d];
const GRID_COLORS: readonly number[] = [0xffc21a, 0xe8364a, 0x2d63e0, 0x16b364];

export function createMenuScreen(
  onStandardMode: () => void,
  onChallengeMode: () => void,
  onLeaderboard: () => void,
  onSettings: () => void
): HTMLElement {
  const screen = createElement('div', 'screen menu-screen');

  const header = createElement('header', 'menu-header');
  const brand = createElement('div', 'brand');
  const logo = createElement('div', 'brand-logo');
  logo.setAttribute('aria-hidden', 'true');
  for (const color of LOGO_COLORS) {
    logo.append(createTile(color));
  }
  brand.append(logo, createElement('h1', 'brand-title', 'twistie'));

  // Top-right icon buttons, ordered left to right as in the mockup.
  const actions = createElement('div', 'header-actions');
  actions.append(
    createIconButton('leaderboard', 'Leaderboard', onLeaderboard),
    createIconButton('settings', 'Settings', onSettings)
  );
  header.append(brand, actions);

  const body = createElement('div', 'menu-body');
  const gridTitle = createElement(
    'h2',
    'menu-grid-title',
    "untwist today's puzzle"
  );

  const placeholderGrid = createElement('div', 'menu-grid');
  placeholderGrid.setAttribute('aria-hidden', 'true');
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const tileColor = GRID_COLORS[(row * 3 + column) % GRID_COLORS.length];
      if (tileColor === undefined) {
        throw new Error('Placeholder grid tile color is missing');
      }
      placeholderGrid.append(createTile(tileColor));
    }
  }

  const buttons = createElement('div', 'menu-buttons');
  const modeButtons = createElement('div', 'menu-mode-buttons');
  modeButtons.append(
    createModeButton('Standard', 0x2d63e0, onStandardMode),
    createModeButton('Challenge', 0xe8364a, onChallengeMode)
  );
  buttons.append(modeButtons, createComingSoonButton());

  body.append(gridTitle, placeholderGrid, buttons);
  screen.append(body, header);
  return screen;
}

function createTile(color: number): HTMLSpanElement {
  const tile = createElement('span');
  tile.style.backgroundColor = toCssColor(color);
  return tile;
}

function createModeButton(
  label: string,
  color: number,
  onClick: () => void
): HTMLButtonElement {
  const button = createElement('button', 'mode-button', label);
  button.type = 'button';
  button.style.backgroundColor = toCssColor(color);
  button.addEventListener('click', onClick);
  return button;
}

function createComingSoonButton(): HTMLElement {
  const button = createElement('div', 'community-button');
  button.setAttribute('aria-disabled', 'true');
  button.append(
    createElement('span', 'community-title', 'Community Puzzles'),
    createElement('span', 'community-subtitle', 'Coming soon')
  );
  return button;
}
