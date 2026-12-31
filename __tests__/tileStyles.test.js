import fs from 'fs';
import path from 'path';
import {
  SWAP_DURATION_MS,
  MATCH_CLEAR_DURATION_MS,
  TILE_DROP_DURATION_MS,
  SPECIAL_LINE_FX_DURATION_MS,
  SPECIAL_BOMB_FX_DURATION_MS,
  SPECIAL_SPAWN_DURATION_MS
} from '../src/constants.js';

describe('tile colour and board separation styles', () => {
  const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles', 'game.css'), 'utf8');

  const expectedVars = [
    '--tile-violin',
    '--tile-piano',
    '--tile-trumpet',
    '--tile-drum',
    '--tile-saxophone',
    '--tile-musicalnote',
  ];

  test.each(expectedVars)('defines %s in :root and uses it on its tile class', (varName) => {
    const rootMatch = css.match(/:root\s*\{([^}]*)\}/);
    expect(rootMatch).not.toBeNull();
    expect(rootMatch[1]).toMatch(new RegExp(`${varName}\\s*:\\s*#[0-9a-fA-F]{6}`));

    const cls = varName.replace('--tile-', '.cell-');
    expect(css).toMatch(new RegExp(`${cls}\\s*\\{[^}]*background:\\s*var\\(${varName}\\)`));
  });

  test('uses the soft pastel tiles and the white board with a light border (#496)', () => {
    const rootMatch = css.match(/:root\s*\{([^}]*)\}/);
    const pastels = ['#ffe5ec', '#dcebff', '#fff9e5', '#e5fff0', '#f3e5ff', '#f0f0ff'];
    const declared = [...rootMatch[1].matchAll(/--tile-[a-z]+:\s*(#[0-9a-fA-F]{6})/g)].map((m) => m[1]);
    expect(declared.sort()).toEqual([...pastels].sort());
    expect(rootMatch[1]).toMatch(/--board-bg:\s*#ffffff/);
    expect(css).toMatch(/#gameBoard\s*\{[^}]*border:\s*2px solid #d6c8f7/);
  });

  test('separates tiles from the board with tile borders', () => {

    const cellRule = css.match(/\.cell\s*\{([^}]*)\}/);
    expect(cellRule).not.toBeNull();
    expect(cellRule[1]).toMatch(/border:\s*[^;]*var\(--tile-border\)/);
  });

  test('keeps CSS clear and drop animation durations in step with JS constants', () => {
    const rootMatch = css.match(/:root\s*\{([^}]*)\}/);
    expect(rootMatch).not.toBeNull();
    expect(rootMatch[1]).toMatch(new RegExp(`--swap-duration:\\s*${SWAP_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(new RegExp(`--match-clear-duration:\\s*${MATCH_CLEAR_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(new RegExp(`--tile-drop-duration:\\s*${TILE_DROP_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(new RegExp(`--special-line-duration:\\s*${SPECIAL_LINE_FX_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(new RegExp(`--special-bomb-duration:\\s*${SPECIAL_BOMB_FX_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(new RegExp(`--special-spawn-duration:\\s*${SPECIAL_SPAWN_DURATION_MS}ms`));
    expect(rootMatch[1]).toMatch(/--board-gap:\s*4px/);
  });

  test('defines special activation and spawn animation styles disabled for reduced motion', () => {
    expect(css).toMatch(/\.special-fx\s*\{[^}]*pointer-events:\s*none/);
    expect(css).toMatch(/\.special-fx-row\s*\{[^}]*animation:\s*specialRowSweep var\(--special-line-duration\)/);
    expect(css).toMatch(/\.special-fx-col\s*\{[^}]*animation:\s*specialColSweep var\(--special-line-duration\)/);
    expect(css).toMatch(/\.special-fx-burst\s*\{[^}]*animation:\s*specialBombBurst var\(--special-bomb-duration\)/);
    expect(css).toMatch(/\.special-fx-board-burst\s*\{[^}]*animation:\s*specialBoardBurst var\(--special-bomb-duration\)/);
    expect(css).toMatch(/\.cell\.special-spawn\s*\{[^}]*animation:\s*specialSpawnPop var\(--special-spawn-duration\)/);
    expect(css).toMatch(/\.cell\.dropping\.special-spawn\s*\{[^}]*tileDrop[^}]*specialSpawnGlow/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*\.special-fx\s*\{[^}]*display:\s*none !important/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*\.cell\.special-spawn[\s\S]*animation:\s*none !important/);
  });

  test('defines swap slide and slide-back keyframes using --swap-duration and --board-gap, disabled for reduced motion', () => {
    expect(css).toMatch(/\.cell\.swapping\s*\{[^}]*animation:\s*tileSwapSlide var\(--swap-duration\)/);
    expect(css).toMatch(/\.cell\.swapping-back\s*\{[^}]*animation:\s*tileSwapSlideBack var\(--swap-duration\)/);
    expect(css).toMatch(/@keyframes tileSwapSlide[\s\S]*var\(--swap-x,\s*0\)[\s\S]*var\(--swap-y,\s*0\)[\s\S]*var\(--board-gap\)/);
    expect(css).toMatch(/@keyframes tileSwapSlideBack[\s\S]*var\(--swap-x,\s*0\)[\s\S]*var\(--swap-y,\s*0\)[\s\S]*var\(--board-gap\)/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.cell\.swapping,\s*\.cell\.swapping-back\s*\{[^}]*animation:\s*none !important/);
  });

  test('uses --board-gap in drop transforms, clips board wrapper overflow, and keeps HUD and popups above dropping tiles', () => {
    expect(css).toMatch(/#gameBoard\s*\{[^}]*gap:\s*var\(--board-gap\)/);
    expect(css).toMatch(/#game-board-wrapper\s*\{[^}]*overflow:\s*hidden/);
    expect(css).toMatch(/#score-moves-wrapper\s*\{[^}]*z-index:\s*3/);
    expect(css).toMatch(/\.cell\.dropping\s*\{[^}]*z-index:\s*1/);
    expect(css).toMatch(/\.score-popup\s*\{[^}]*z-index:\s*5/);
    expect(css).toMatch(/@keyframes tileDrop[\s\S]*var\(--fall-rows,\s*1\)[\s\S]*var\(--board-gap\)/);
  });

  test('keeps special piece badges and selection tick readable in forced-colors mode', () => {
    const forcedColors = css.match(/@media \(forced-colors: active\)\s*\{((?:[^{}]*\{[^}]*\})*[^{}]*)\}/);
    expect(forcedColors).not.toBeNull();

    const badgeRule = forcedColors[1].match(/\.cell-special::before\s*\{([^}]*)\}/);
    expect(badgeRule).not.toBeNull();
    expect(badgeRule[1]).not.toMatch(/(?:^|[;\s])color:\s*Canvas\b/);
    expect(badgeRule[1]).toMatch(/(?:^|[;\s])background:\s*Canvas\b/);
    expect(badgeRule[1]).toMatch(/(?:^|[;\s])color:\s*CanvasText\b/);
    expect(badgeRule[1]).toMatch(/(?:^|[;\s])border-color:\s*CanvasText\b/);

    const tickRule = forcedColors[1].match(/\.cell\.selected::after\s*\{([^}]*)\}/);
    expect(tickRule).not.toBeNull();
    expect(tickRule[1]).toMatch(/(?:^|[;\s])forced-color-adjust:\s*none\b/);
  });

  test('defines the win wave hop, delayed by column and off for reduced motion', () => {
    expect(css).toMatch(/\.cell\.win-wave\s*\{[^}]*animation:\s*winWaveHop 0\.65s ease-in-out var\(--win-wave-delay, 0ms\) both/);
    expect(css).toMatch(/@keyframes winWaveHop\s*\{/);
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(reduced).toMatch(/\.cell\.win-wave\s*\{[^}]*animation:\s*none !important/);
  });
});
