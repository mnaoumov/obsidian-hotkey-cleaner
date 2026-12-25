# Hotkey Cleaner

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-hotkey-cleaner)](https://github.com/mnaoumov/obsidian-hotkey-cleaner/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27hotkey-cleaner%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/hotkey-cleaner) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-hotkey-cleaner?label=Obsidian)](https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-hotkey-cleaner/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-hotkey-cleaner/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-hotkey-cleaner)

Finds hotkeys whose command no longer exists, and lets you remove, remap or keep each one.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/HEAD/images/films/review-stale-hotkeys.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-hotkey-cleaner/HEAD/images/films/review-stale-hotkeys.png"><img src="images/films/review-stale-hotkeys.gif" alt="Review stale hotkeys lists the bindings that cannot fire, a renamed command's keys are moved to its new id, and after Apply the Hotkeys tab shows them on the live command" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Finds the bindings in `hotkeys.json` that the Hotkeys tab cannot show, because their command is gone.
- Says why each one cannot fire: plugin not installed, command renamed or dropped, plugin or core plugin turned off.
- Moves a renamed command's keys to its new id, keeping the keys that command already has.
- Writes nothing until you press **Apply**, and tells you at startup when there is something to review.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/hotkey-cleaner) and enable it.
2. Run `Hotkey Cleaner: Review stale hotkeys` from the Command Palette, choose **Remove**, **Keep** or **Move** for each binding, and press **Apply**.

The documentation is an interactive demo vault, with buttons that plant stale hotkeys for you to clean up. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-hotkey-cleaner/), with nothing installed.
2. Running the `Hotkey Cleaner: Open demo vault` command, on desktop.
3. Downloading `hotkey-cleaner-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-hotkey-cleaner/releases).

## Feature tour

### Find the hotkeys that cannot fire

When a plugin is uninstalled, or renames a command, its bindings stay behind in `hotkeys.json`, where the Hotkeys tab cannot show them, and they can still hold a key another command wants. The review checks every binding against the commands Obsidian has actually registered. It says why each listed one cannot fire, and names the live command that shares its keys.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="The review modal listing every hotkey that cannot fire, and why" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Review stale hotkeys](https://mnaoumov.dev/obsidian-hotkey-cleaner/guides/review-stale-hotkeys/)

### Remove, Move or Keep

**Remove** deletes the binding. **Move to ...** appears when the plugin still has a command with a similar id, and adds the binding's keys to that command. **Keep** leaves a binding alone, for a plugin you have only disabled for now, which is where such bindings start.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Moving a renamed command's keys to its new id" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Remove, Move or Keep](https://mnaoumov.dev/obsidian-hotkey-cleaner/guides/review-stale-hotkeys/#remove-move-or-keep)

### Check on startup

With **Check on startup** on, which is the default, a notice tells you when Obsidian starts with stale bindings to review. The check never changes anything by itself.

More: [Settings](https://mnaoumov.dev/obsidian-hotkey-cleaner/guides/settings/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-hotkey-cleaner/): the demo vault as a website, one guide per feature.
- [Review stale hotkeys](https://mnaoumov.dev/obsidian-hotkey-cleaner/guides/review-stale-hotkeys/): what counts as stale, and what each choice does.
- [Settings](https://mnaoumov.dev/obsidian-hotkey-cleaner/guides/settings/): every option, by the key it is stored under.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `hotkey-cleaner`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-hotkey-cleaner/blob/HEAD/CONTRIBUTING.md): setup, and `npm run check`, which runs the release checks and the Community directory scanner locally.
- [Beta versions](https://github.com/mnaoumov/obsidian-hotkey-cleaner/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-hotkey-cleaner).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Hotkey Cleaner` differs |
| --- | --- | --- |
| [`Advanced Hotkeys`](https://github.com/z10n-dev/obsidian-advanced-hotkeys) | Custom hotkeys for any command; override default hotkeys; export and import hotkey configurations | Complements it; removes or moves bindings whose command is gone instead of adding new ones; no export or import |
| [`Hotkey Helper`](https://community.obsidian.md/plugins/hotkey-helper) | Hotkey and settings buttons on plugin tabs; counts of assigned and conflicting hotkeys | Complements it; sees bindings to commands that no longer exist, which `Hotkey Helper` never counts |
| [`Hotkeys Cheatsheet`](https://community.obsidian.md/plugins/hotkeys-cheatsheet) | Searchable cheatsheet of assigned hotkeys; conflict and modified-from-default filters; export as a note or HTML | Complements it; lists only the bindings that cannot fire, and removes or moves them |
| [`Keyboard Analyzer`](https://community.obsidian.md/plugins/keyboard-analyzer) | Visual keyboard; duplicate detection; hotkey editor | Complements it; works on bindings whose command is gone, which its command index cannot see |

Last searched for similar plugins on 2026-11-24.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-hotkey-cleaner/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Hotkey Cleaner: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Hotkey Cleaner: Request a feature` opens the feature request form with the plugin version filled in, and `Hotkey Cleaner: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-hotkey-cleaner/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
