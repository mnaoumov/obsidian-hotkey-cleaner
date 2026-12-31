/**
 * @file
 *
 * Records the README's hero film: `Review stale hotkeys` lists the bindings that cannot fire, a renamed
 * command's keys are moved to its new id, and after Apply the Hotkeys tab shows the moved keys on the live
 * command.
 *
 * It writes PNG frames and a manifest into `demo-films/review-stale-hotkeys/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step
 * closes the settings, plants the stale bindings again and shoots. `encode-demo-films --loop=fail` refuses
 * the film otherwise.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import dedent from 'dedent';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;

/**
 * Device pixels per CSS pixel, so the film stays sharp on a high-density screen. The PNG size is the CSS size
 * times this.
 */
const DEVICE_SCALE_FACTOR = 2;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'review-stale-hotkeys';

const NOTE_PATH = 'Shortcuts.md';
const NOTE_CONTENT = dedent`
  Plugins come and go, and commands get renamed.

  The hotkeys bound to them stay in \`hotkeys.json\`, where the Hotkeys tab never shows them.\n
`;

const RENAMED_COMMAND_ID = 'hotkey-cleaner:review-stale-hotkey';
const LIVE_COMMAND_ID = 'hotkey-cleaner:review-stale-hotkeys';
const HOTKEYS_SEARCH_QUERY = 'Review stale';

const MODAL_SELECTOR = '.hotkey-cleaner-modal';

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 900;

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;

beforeAll(async () => {
  const vault = getTemporaryVault();

  vault.populate({
    [NOTE_PATH]: NOTE_CONTENT
  });
  await vault.syncToDevice();

  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await pollInObsidian({
    input: { notePath: NOTE_PATH },
    poll({ app, notePath }): boolean {
      return app.workspace.getActiveFile()?.path === notePath;
    },
    async start({ app, notePath }): Promise<void> {
      app.workspace.leftSplit.collapse();
      app.workspace.rightSplit.collapse();
      const note = app.vault.getFileByPath(notePath);
      if (note) {
        await app.workspace.getLeaf(false).openFile(note, { active: true, state: { mode: 'preview' } });
      }
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the staged note never opened',
    until: (isReady: boolean): boolean => isReady,
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('review-stale-hotkeys - move a renamed command\'s keys and remove the rest', async () => {
    await resetHotkeys();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, scale: DEVICE_SCALE_FACTOR, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'Removed and renamed commands leave hotkeys behind', hold: 1.5 });

    await openReview();
    await film.shot(await shoot(), { caption: 'Review stale hotkeys lists each one, and why', hold: 2 });

    await chooseMove();
    await film.shot(await shoot(), { caption: 'Move a renamed command\'s keys to its new id', hold: 1.5 });

    await applyAndShowHotkeysTab();
    await film.shot(await shoot(), { caption: 'Applied: Alt + R now opens the review', hold: 2 });

    await resetHotkeys();
    await film.shot(await shoot(), { caption: 'Removed and renamed commands leave hotkeys behind', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(5);
  });
});

/**
 * Presses Apply, then opens Settings → Hotkeys filtered to the review command, which now carries the
 * moved keys.
 */
async function applyAndShowHotkeysTab(): Promise<void> {
  await evalInObsidian({
    callback({ modalSelector }): void {
      const button = [...document.querySelectorAll<HTMLButtonElement>(`${modalSelector} button`)]
        .find((element) => element.textContent === 'Apply');
      if (!button) {
        throw new Error('The review has no Apply button.');
      }
      button.click();
    },
    input: { modalSelector: MODAL_SELECTOR },
    vaultPath: vaultPath()
  });

  await pollInObsidian({
    input: { liveCommandId: LIVE_COMMAND_ID, modalSelector: MODAL_SELECTOR, query: HOTKEYS_SEARCH_QUERY },
    poll({ app, liveCommandId, modalSelector, query }): boolean {
      const hasMovedKeys = (app.hotkeyManager.customKeys[liveCommandId] ?? []).some((hotkey) => hotkey.key === 'R');
      const searchInput = document.querySelector<HTMLInputElement>('.mod-settings .vertical-tab-content-container input[type="search"]');
      const isFiltered = searchInput?.value === query
        && [...document.querySelectorAll('.mod-settings .vertical-tab-content-container .setting-item-name')].some((element) => element.textContent.includes('Review stale hotkeys'));
      return document.querySelector(modalSelector) === null && hasMovedKeys && isFiltered;
    },
    start({ app, query }): void {
      app.setting.open();
      app.setting.openTabById('hotkeys');
      const searchInput = document.querySelector<HTMLInputElement>('.mod-settings .vertical-tab-content-container input[type="search"]');
      if (!searchInput) {
        return;
      }

      searchInput.value = query;
      searchInput.dispatchEvent(new Event('input'));
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the Hotkeys tab never showed the moved keys',
    until: (isShown: boolean): boolean => isShown,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Picks `Move to Review stale hotkeys` in the renamed command's dropdown.
 */
async function chooseMove(): Promise<void> {
  await evalInObsidian({
    callback({ liveCommandId, modalSelector, renamedCommandId }): void {
      const select = [...document.querySelectorAll(`${modalSelector} .setting-item`)]
        .find((element) => element.textContent.includes(`${renamedCommandId} (`))
        ?.querySelector('select');
      if (!select) {
        throw new Error('No dropdown for the renamed command.');
      }
      select.value = `remap:${liveCommandId}`;
      select.dispatchEvent(new Event('change'));
      select.focus();
    },
    input: { liveCommandId: LIVE_COMMAND_ID, modalSelector: MODAL_SELECTOR, renamedCommandId: RENAMED_COMMAND_ID },
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Runs `Review stale hotkeys` and waits for its modal to list the planted bindings.
 */
async function openReview(): Promise<void> {
  await pollInObsidian({
    input: { liveCommandId: LIVE_COMMAND_ID, modalSelector: MODAL_SELECTOR },
    poll({ modalSelector }): number {
      return document.querySelectorAll(`${modalSelector} .setting-item select`).length;
    },
    start({ app, liveCommandId }): void {
      app.commands.executeCommandById(liveCommandId);
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the review never listed the stale hotkeys',
    until: (rowCount: number): boolean => rowCount >= 3,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Closes any modal, the settings and the Apply notice, plants the stale bindings again, takes the moved keys off the live
 * command, and puts the note back in focus, so the first and the last frame show the same state.
 */
async function resetHotkeys(): Promise<void> {
  await pollInObsidian({
    input: { liveCommandId: LIVE_COMMAND_ID, notePath: NOTE_PATH, renamedCommandId: RENAMED_COMMAND_ID },
    poll({ app, liveCommandId, notePath, renamedCommandId }): boolean {
      return document.querySelector('.modal-container') === null
        && document.querySelector('.notice') === null
        && app.hotkeyManager.customKeys[liveCommandId] === undefined
        && app.hotkeyManager.customKeys[renamedCommandId] !== undefined
        && app.workspace.getActiveFile()?.path === notePath;
    },
    async start({ app, liveCommandId, notePath, renamedCommandId }): Promise<void> {
      app.setting.close();
      for (const modal of document.querySelectorAll<HTMLElement>('.modal-container :is(.modal-close-button, .modal-header-button)')) {
        modal.click();
      }
      for (const notice of document.querySelectorAll<HTMLElement>('.notice')) {
        notice.remove();
      }
      app.hotkeyManager.setHotkeys('retired-plugin:open-dashboard', [{ key: 'D', modifiers: ['Mod', 'Shift'] }]);
      app.hotkeyManager.setHotkeys(renamedCommandId, [{ key: 'R', modifiers: ['Alt'] }]);
      app.hotkeyManager.setHotkeys('slides:start', [{ key: 'F5', modifiers: [] }]);
      app.hotkeyManager.setHotkeys('app:open-settings', [{ key: 'D', modifiers: ['Mod', 'Shift'] }]);
      app.hotkeyManager.removeHotkeys(liveCommandId);
      await app.hotkeyManager.save();
      const note = app.vault.getFileByPath(notePath);
      if (!note) {
        return;
      }
      const leaf = app.workspace.getLeaf(false);
      await leaf.openFile(note, { active: true, state: { mode: 'preview' } });
      app.workspace.setActiveLeaf(leaf, { focus: true });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the stale hotkeys were never planted again',
    until: (isReady: boolean): boolean => isReady,
    vaultPath: vaultPath()
  });

  await settle();
}

async function settle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    heightInPixels: DEVICE_SCALE_FACTOR * HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: DEVICE_SCALE_FACTOR * WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: DEVICE_SCALE_FACTOR * HEIGHT_IN_PIXELS,
    widthInPixels: DEVICE_SCALE_FACTOR * WIDTH_IN_PIXELS
  });

  return bytes;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
