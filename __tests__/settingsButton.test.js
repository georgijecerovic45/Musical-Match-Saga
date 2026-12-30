// settingsButton.test.js - The Settings button and dialog (#660)
//
// The cog on the home screen opens a Settings dialog like the Leaderboard
// one: focus moves to its close button, Esc or the close button closes it,
// and focus goes back to the cog.
//
import fs from 'fs';
import path from 'path';

function loadRealPage() {
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  document.body.innerHTML = html.match(/<body>([\s\S]*)<\/body>/)[1];
}

describe('Settings button (#660)', () => {
  let stopTimer;
  let gameState;

  beforeAll(async () => {
    jest.resetModules();
    loadRealPage();
    await import('../src/domElements.js');
    await import('../src/script.js');
    ({ stopTimer } = await import('../src/timer.js'));
    ({ gameState } = await import('../src/gameState.js'));
    document.dispatchEvent(new Event('DOMContentLoaded'));
  });

  afterAll(() => {
    stopTimer(gameState);
  });

  const button = () => document.getElementById('settingsBtn');
  const modal = () => document.getElementById('settingsModal');

  test('is an icon-only button with an accessible name', () => {
    expect(button()).not.toBeNull();
    expect(button().getAttribute('aria-label')).toBe('Settings');
    expect(button().textContent.trim()).toBe('');
    expect(button().querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });

  test('is the first focusable control on the home screen', () => {
    // Everything focusable inside the visible home screen.
    const focusable = document.querySelectorAll(
      'button, a[href], select',
    );
    expect(focusable[0]).toBe(button());
  });

  test('opens the dialog, and the close button closes it', () => {
    button().focus();
    button().click();
    expect(modal().classList.contains('hidden')).toBe(false);
    expect(document.activeElement).toBe(document.getElementById('closeSettings'));
    expect(document.getElementById('settingsTitle').textContent).toBe('Settings');

    document.getElementById('closeSettings').click();
    expect(modal().classList.contains('hidden')).toBe(true);
    expect(document.activeElement).toBe(button());
  });

  test('Esc closes the dialog and returns focus to the button', () => {
    button().click();
    modal().dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(modal().classList.contains('hidden')).toBe(true);
    expect(document.activeElement).toBe(button());
  });
});
