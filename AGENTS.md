# Hotkey Cleaner

Follow the shared Obsidian workspace conventions.

## Architecture

- `src/stale-hotkeys.ts` is pure: `analyzeHotkeys` labels each `hotkeys.json` binding (missing plugin, missing command, disabled plugin, disabled core plugin), `findSuccessorCommandIds` guesses a renamed command's successor within the same plugin (`exactSuccessorCommandId` is set when one alone differs only in case and separators, and the modal then starts on Move instead of Remove), and `planHotkeyChanges` turns the user's decisions into removals and updated key lists.
- `src/hotkey-state.ts` is the only code that reads or writes app internals: it collects the analysis input from `app.plugins`, `app.internalPlugins`, `app.commands` and `app.hotkeyManager`, and applies a plan through `removeHotkeys`, `setHotkeys` and `save`.
- `src/stale-hotkeys-reviewer.ts` wires the two to the review modal (`src/stale-hotkeys-modal.ts`) and to the startup notice, which runs from a `CallbackLayoutReadyComponent` so every plugin has registered its commands first.

Built-in prefixes (`app`, `editor`, `markdown`, `theme`, `window`, `workspace`), enabled core plugins and any prefix that has a registered command are never reported. A remap merges into the target's custom keys, or its default keys when it has none, so a default is never silently unbound.

## The documentation site is the demo vault

`https://mnaoumov.dev/obsidian-hotkey-cleaner/` is built from `demo-vault/` by `npm run docs:build` (`buildPluginDocsSite` from `@mnaoumov/obsidian-dev-toolkit/docs-site/plugin-docs-site`, configured in `scripts/docs-site-config.ts`), and deployed by `.github/workflows/build-pages.yml` on each release or a dispatch on `main`. A numbered vault-root note becomes `guides/<slug>/` with its number dropped (`01 Review stale hotkeys.md` is `guides/review-stale-hotkeys/`), `00 Start.md` is the home page, and other notes are pages under `vault/`. Renaming a numbered note therefore moves its URL, which the README links to. The generated pages under `docs/src/content/docs/` are gitignored.

## Validation

The standard gate, the desktop integration suite (`review-stale-hotkeys.desktop.integration.test.ts` drives the real modal) and the demo-vault button suite. The demo-vault suite needs `fix-require-modules` in `demo-vault/.obsidian/plugins/`; its setup error prints the `bootstrap-demo-vault` command that installs it. The plugin has no Android suite, so `test:integration:android` finds no test files.

`npm run capture:screenshots` re-takes the desktop frames in `images/screenshots/`; run `npm run build` first. `npm run capture:films` records the README hero film (`src/captures/review-stale-hotkeys.desktop-capture.integration.test.ts`) and encodes it into `images/films/`; the film must end on the frame it began with, or `encode-demo-films --loop=fail` refuses it. The generated `test:integration` aggregate leaves out the desktop suite, so `npm run release` does not run it: run `test:integration:desktop` by hand before a local release.

## Cutting a release

Release on CI: `gh workflow run release.yml -f bump=<bump>` releases the head of `main`, after the gate and the desktop suite on the runner. `npm run release -- <bump> --no-changelog-editing` is the fallback: it publishes from this machine, and `.github/workflows/attest-release-assets.yml` attests the published assets (the community directory checks those attestations). `release.yml` runs on a dispatch only, because a tag-push trigger leaves its boolean `dry-run` input empty and fails at startup. A release whose attest run never happened is attested with `gh workflow run attest-release-assets.yml -f tag=<version>`.
