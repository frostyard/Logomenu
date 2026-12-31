# Frostyard fork of Logomenu

This is Frostyard's fork of [Aryan20/Logomenu](https://github.com/Aryan20/Logomenu),
a GNOME Shell extension that replaces the Activities button with a menu of quick
actions. Snow (via snosi) builds this extension from a pinned commit of this fork.

## Fork point

The shared base with upstream is commit `fd37eb3331e87307c4f44440016af6eefa937d27`
("Merge pull request #114 from Nixie24/main", 2026-02-13). Frostyard's divergence
did not begin there, though. Of the 22 fork-only commits through `ae0ea46`, ten
precede the `39f262e` merge listed below (early menu additions such as ChairLift,
Distroshelf, Warehouse, Intune/Edge/VSCode options, and a compiled-schema commit).
Then `39f262e` re-merges the upstream state at the fork point, followed by 11
more Frostyard-authored commits ending at `ae0ea469beaa7ce0cdc1fb8be26fc50c13d4fcbf`.
The table below lists only those 12 commits from `39f262e` onward.

## Snow pin

The `logomenu` entry in snosi's
[`shared/download/image-checksums.json`](https://github.com/frostyard/snosi/blob/main/shared/download/image-checksums.json)
records the commit used by Snow image builds from that snosi revision.
snosi's `check-dependencies` workflow proposes a pin update when the fork's
`main` moves; it needs no tag or release. snosi's
`shared/snow/scripts/build/logomenu.chroot` extracts the pinned source archive into
`/usr/share/gnome-shell/extensions/logomenu@aryan_k/`, excluding `.github/`.
Documentation in the archive is copied into the image when the pin is updated
and Snow is rebuilt.

## Commits Frostyard added from the `39f262e` merge onward

These 12, authored by Kyle Gospodnetich, 2026-02-20 through 2026-02-24 (the
first is the merge bringing the fork point's upstream state back in; ten
earlier fork-only commits predate this merge and are not itemized here — see
"Fork point" above):

| Commit | Summary | What it changes |
|---|---|---|
| `39f262e` | Merge pull request #1 from Aryan20/main | Merges upstream state at the fork point; no functional change of its own. |
| `626ef31` | Clean up Logomenu | Replaces the earlier fork's settings-controlled Intune item (shown unless `hide-intune`, which defaulted to `true`) and `hide-edge` toggle with settings-gated Edge/VSCode/Azure VPN entries (Intune's menu item is removed; its helper function is left as dead code); removes the earlier fork's ChairLift and Warehouse items, adding Mission Center and Ptyxis instead; moves "About My System" to the bottom of the menu; changes icon defaults. |
| `8fcd59e` | chore: Use full name for Code | Cosmetic label change. |
| `93ed9bb` | chore: Disable force quit by default | Flips `hide-forcequit` default to `true` (hidden unless opted in). |
| `37fe3c9` | Fix default for Bazaar, change title, add new options to prefs menu | Renames "Software Center" to "Bazaar" (Frostyard/uBlue branding), fixes its default helper path to `/usr/libexec/bazaar-helper`, adds prefs rows. |
| `fc65244` | Fix backwards check | Changes the `showActivitiesButton` condition guarding the menu's "Activities" item from `if (!showActivitiesButton)` to `if (showActivitiesButton)`. The negated form came from upstream (`f29b132`, unrelated to any fork commit); this fork commit inverts it, named by its author as a fix. |
| `e5c9fe7` | fix: Add missing rows | Adds preferences rows omitted by a prior commit. |
| `6536c6e` | chore: Use full names | Cosmetic label change. |
| `af89eab` | Add option for symbolic icon, add bold brew menu entry | Adds `Resources/frostyard-symbolic.svg` as an icon choice (Frostyard branding); adds a "Bold Brew" menu entry (`menu-button-bold-brew`, default `/usr/bin/bbrew-helper`), a Frostyard/uBlue-specific app. |
| `7a13538` | fix: Correct command for bold brew | Changes the Bold Brew default from `/usr/bin/bbrew-helper` to `/usr/bin/ptyxis -s -T 'Bold Brew' -- /usr/bin/bbrew-helper` (runs it inside a titled Ptyxis terminal tab rather than directly). |
| `a09c142` | chore: Update compiled schemas | Recompiles `schemas/gschemas.compiled`; no source change. |
| `ae0ea46` | feat: Use symbolic icon by default | Flips `symbolic-icon` default to `true` and changes the icon-image default — the last extension change of these 12; the System Monitor merge `c194ee6` adds one more, `f069f28` (see "Mission Center replaced by GNOME System Monitor" below). |

These changes added Frostyard's `frostyard.svg`/`frostyard-symbolic.svg`
branding and wiring for Bazaar, Bold Brew, Ptyxis, Azure VPN, Edge and VS Code.
Earlier commits added ChairLift, Warehouse and Intune entries; `626ef31`
removed them.

## Mission Center replaced by GNOME System Monitor

When the `io.missioncenter.MissionCenter` Flatpak stopped working on Snow,
`f069f28` restored the upstream System Monitor entry and changed the default
of `menu-button-system-monitor` from `/usr/libexec/missioncenter-helper` to
`gnome-system-monitor`. The accompanying Snow image change added the
`gnome-system-monitor` package. The short Snow menu no longer includes this
entry, but the schema key and any saved value remain.

## Short Snow menu

The Snow menu starts with All Apps, which opens GNOME's app grid, followed
by Snow Manager, Settings, App Store, Files, Terminal, Help and About. Help
opens the [Snow documentation](https://frostyard.org/docs/). The default App
Store command value remains `/usr/libexec/bazaar-helper` for compatibility;
the menu treats it as a request to open an installed Bazaar desktop launcher
without installing the app on click. Other configured commands still run as
before if their executable is available.

The settings for the removed Extension Manager, System Monitor, DistroShelf
and Bold Brew entries stay in the schema for compatibility but no longer
have preference controls or affect the menu. Power, lock, Activities, Force
Quit and the optional Edge, VS Code and Azure VPN entries keep their existing
settings.

When updating the Snow pin to this menu, remove the forky image hook's
obsolete terminal-label rewrite. Keep its terminal command and compatibility
alias setup: the extension now says "Terminal" on both suites, but the image
still chooses which terminal the command launches. Update app-grid wording in
snosi's docs and tests to match the "All Apps" label in the same pin update.

## How far upstream has moved

Since the fork point, upstream added 21 commits not in the fork's history,
through `0afd438` ("chore(metadata): bump version to 25.2", 2026-09-28).
The fork adapts some of these fixes without merging the upstream commits:

- `e2a2034` "metadata: support GNOME 50" and `021e9d7` "version: bump
  version to 25.0", which adds GNOME 51. At `0afd438`, upstream lists
  `"shell-version": ["49", "50", "51"]` (`version` 45, `version-name` "25.2").
  The fork adds `51` without removing `46`–`49`; `50` remains unlisted and untested.
- `9c1872a` "fix(forcequit): port upstream GNOME 50 fixes and guard against
  killing the shell" — adapted in the fork. Force Quit uses Shell 51's
  actor cursor API when available and the older display cursor API otherwise.
  It releases the modal grab on exit or disable and ignores shell, desktop
  and dock windows and windows without a known process. The obsolete
  `display_module.js` was removed. Force Quit is still hidden by default
  (`93ed9bb`).
- `b8f5bac` "menu click type to open activities not working" and `aab9ae4`
  "fix issue with clickGesture null" — adapted in the fork. The configured
  Activities click (middle by default) takes precedence over opening the menu,
  including on Shells without the panel button's `ClickGesture`.
- `46c15fd` "fix ego concern with disable" — an extensions.gnome.org
  compliance fix the fork lacks.
- `be13867`/`6448db6` — a new CachyOS logo added upstream.
- Several translation-only commits (Swedish, Polish, Georgian) and
  version/metadata bumps with no functional content for Frostyard.

The fork keeps the Shell versions it already declared. It does not claim
upstream's GNOME 50 support or include all other upstream fixes.

## Fork-only CI

The fork adds `.github/workflows/ci.yml` to provide the check required by
Frostyard's pull request gate. It builds the extension package and verifies
that strict schema compilation matches the committed `gschemas.compiled`.
This workflow is the sole exception to the rule against new `.github/` files.

## Why the fork exists

Not recorded anywhere in this repository's history: no design rationale,
issue or discussion is on record. Unknown, not guessed.

## Recommendation

**Rebase later, keep for now.** The fork's value is entirely in its
Frostyard-specific app wiring, branding and default changes (the 22 fork-only
commits through `ae0ea46`, 12 of them itemized above), none of which touch
`metadata.json` or shell-version support, so they are low-risk to replay on
top of a newer upstream commit once someone verifies the rebased extension
on the Shell versions Snow ships. Switching Snow to unmodified upstream is not
recommended now: upstream lacks the Snow Manager and Help actions, Bazaar
integration, Frostyard branding and the fork's optional app wiring.

## Repository baseline

The frostyard repository baseline
([ADR-0071](https://github.com/frostyard/core/blob/main/docs/adr/0071-hold-every-code-repository-to-one-baseline.md),
[spec](https://github.com/frostyard/core/blob/main/docs/specs/repository-baseline.md))
exempts this fork from all of its rows, because the fork follows its
upstream. The README standard
([ADR-0072](https://github.com/frostyard/core/blob/main/docs/adr/0072-write-every-readme-to-one-standard.md),
[spec](https://github.com/frostyard/core/blob/main/docs/specs/readme.md))
asks a fork only for 1 line at the top of `README.md` that links this file.
Do not add baseline files here (`AGENTS.md`, `docs/`, `mise.toml`, or new
files in `.github/`): they diverge from upstream, and snosi's build copies
files other than `.github/` into the image's extension directory. The only
exception is `.github/workflows/ci.yml`, which supplies the CI check required
by the pull request gate and is excluded from the installed extension by snosi.

## Keeping this file current

Look up the Snow pin in snosi rather than copying its SHA here. When the fork
changes, review the fork history and upstream comparison with:

- `git log --oneline origin/main --not upstream/main` (fork-only commits);
- `git rev-list --count origin/main..upstream/main` (upstream commits the
  fork lacks).
