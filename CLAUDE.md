# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A client-side-only viewer for Blood Bowl 3 replay files (`.bbr`), served from GitHub Pages. The user opens a file, it is decoded in the browser, and the match plays back step by step on an SVG pitch.

The whole app is one file, `index.html`: markup, CSS and four inline scripts. `design-system/` holds the originals of its styles and drawings; nothing links to them at runtime.

## Hosting constraints

- Static files only: no backend, and nothing that needs a server at runtime.
- As a project site it lives under `/BB3-replay-viewer/`, so use relative URLs, never root-absolute ones (`/foo.js`).
- The opening screen promises the user that the replay never leaves the browser. Don't add uploads, analytics or anything else that sends replay data out.
- `localStorage` and IndexedDB are shared with every other page on the same `github.io` origin. Keep the existing names: `bb3v.` key prefix, `bb3-viewer` database.

## Commands

There is no build step, package manager, linter or test suite. To run locally:

```
python3 -m http.server 8000
```

The app uses no modules or `fetch`, so opening the HTML file directly also works.

`Parser` relies on `DOMParser`, which Node does not provide: run it in a browser, or supply a DOM implementation. No sample `.bbr` is in the repo, so checking parser changes needs a real replay from the user.

## Architecture

Four plain `<script>` parts share the global scope, in this order:

1. **`DICT`**: lookup tables from the game's numeric codes to labels.
2. **`Parser`**: `Parser.decode(buffer)` turns a file into `{ teams, players, frames, turns, drives, date }`. It does not touch the page.
3. **`grafica.js`**: copy of the design system file. `elmo()` draws the player tokens, `spuntoni()` the spikes under the pitch.
4. **UI**: a block-scoped section that renders the parsed replay (`R`) at the current frame index (`cur`).

### Replay format

`.bbr` = base64 text → zlib → XML with root `Replay`, containing a list of `ReplayStep`.

- **Fields equal to zero are omitted by the game.** `num()` therefore defaults to 0, and that is the real value, not a fallback. Where "missing" must differ from 0 (player ids), pass `-1` explicitly.
- `MessageData` is XML wrapped in one or more layers of base64; `message()` unwraps it. Player, team and coach names are base64 too.
- Kick-off event code = 2D6 result − 2.
- X grows to the right and **Y grows upwards**: the D8 directions in the replay match the Random Direction template (2 = up, 7 = down, 4 = left, 5 = right). The page draws row 0 at the bottom; drawing Y downwards mirrors the pitch. On a phone held upright the pitch is turned a quarter clockwise instead (X down, Y to the right). Always go from square to screen through `left()`, `over()`, `px()` and `py()`, which take both coordinates and know about the turn.
- `GameTurn` keeps counting across halves; `build()` converts it to the turn within the half.
- When a team reroll is offered and declined, the game repeats the same roll. The `asked` / `same` logic in `roll()` drops the duplicate.

### From steps to frames

`build()` walks the steps once. Events, movement paths and player roles accumulate in `pending`, `paths` and `roles`, and are flushed into a frame at the next step that has a `BoardState` and either a changed board or pending events. Steps and frames are therefore not one-to-one.

- `frame.paths[id]`: squares crossed to reach this frame, used for the animation.
- `frame.roles[id]`: `act` (acting) or `tgt` (affected or receiving). `act` always wins. A hardcoded list of `StepType` codes marks steps whose player is not the one activated (catch, tentacles, shadowing, interception and so on).
- `turns` and `drives` hold frame indexes for navigation. A drive starts at its first kick-off-phase frame, when both setups are complete.

The team that suffers a turnover is `mover`, the active team of the last `phase` 5 board. `NextPlayingGamer` in `EventEndTurn` doesn't tell: at the end of a half it is the team that sets up.

Codes used throughout: `phase` 3 setup, 4 kick-off, 5 play, 6 match end; `sit` 0 pitch, 1 bench, 2 KO, 4 injured, 5 sent off; `status` 0 standing, 1 prone, 2 stunned, 3 KO, 4 and 5 casualty (5 seen only on a dead player), 6 sent off.

### Rendering and playback

- `draw()` repaints everything for `cur`. Pitch tokens are SVG nodes reused through `toks`; the team panels are rebuilt with `innerHTML`.
- `show(i)` jumps without animation. `advance()` animates from `cur` to `cur + 1`, then calls `draw()`. Both call `stop()` first, so only one animation or timer runs at a time.
- `layout()` rebuilds the SVG on window resize. Squares are deliberately not square (`cw` ≠ `ch`), so the pitch fills the width and leaves room for the panels. The 1100px breakpoint exists in both the CSS and `layout()`, and the height of the bottom area (`clamp()` on `#app`) repeats the margins and minimum square height of `layout()`: change them together.
- `layout()` has four cases, and `room()` gives the height the pitch may take:
  - above 1100px: pitch and panels share the window;
  - phone upright (up to 640px, portrait): `tall`, pitch turned, 15 squares across;
  - phone on its side (up to 1100px wide and 500px high, landscape): controls on one line under the pitch;
  - anything else (tablets, narrow windows): the pitch takes the width and the page scrolls.
- On phones the pitch and the playback controls fill the first screen. The room is the `max-height` of `#field` in the CSS (`100svh` less the height of the controls): change it when those controls change height. It uses `svh`, and `resized()` skips the layout when the room is the same, because on phones the window height changes while scrolling and `layout()` stops the animation.
- `#peek` is the card of the selected player over the pitch, shown only on phones, where the team panels are off the screen.
- `hot` is the player under the pointer, `sel` the one selected with a click, `roles` the roles of the step on screen (set by `mark()`, already the next step's during an animation). `paint()` turns them into classes: gold for `sel` and `act`, white ring on the pitch and black row in the lists for `hot`, bordered row for `tgt`. Only `sel` draws the reachable area (`reach()` / `drawReach()`), and it survives frame changes.
- Reach uses the movement the game records per player: `MovePoint` (already net of standing up) and `Gfi`, both reset at the end of the player's own turn. Don't derive it from MA. It walks around every player on the pitch and ignores dodges and jumps.
- Drives are bookmarks on the seek bar (`bookmarks()`, rerun by `layout()`). Strip, bookmarks and touchdown marks are inset by 5px, half the slider thumb, so they line up with it.
- Banners over the pitch: `banners(i)` lists the moments of a step (kick-off event, turnover, half-time, touchdown), `announce()` shows them one after the other. Only playback, a step forward and a turn jump announce (`show(i, true)`); the seek bar, the drive bookmarks and a step back don't. Playback waits for them through `held`, and `stop()` clears them. The banner starts at 1.3 times its size: `overflow-x: clip` on `#app` keeps it from widening the page on phones, which would zoom out.
- The settings window (`#settings`, a `<dialog>`) pauses playback and turns the global shortcuts off while open. `bb3v.banner` stores the banner types that are **off**, so new types start on.
- `tz` is a bitmask for the tackle zone overlay: 1 = first team, 2 = second, 3 = both.
- The last opened file is stored in IndexedDB as the raw buffer, so reopening it runs the current parser.

## Design system

`design-system/` is the reference for all interface work. Before adding or changing UI, read `design-system/STILE.md` (rules, meaning of each state, limits); `esempio.html` shows every component.

- `tokens.css` is the only source of colours, gradients and fonts: use its variables, don't invent values. Use the components in `componenti.css` and the drawings in `grafica.js` before writing new ones.
- `index.html` stays self-contained: its first three `<style>` blocks and the third script are **exact copies** of `font.css`, `tokens.css`, `componenti.css` and `grafica.js`. Edit the file in `design-system/`, then paste it again; never edit the copy alone. The last `<style>` block holds what only this page needs (layout, seek bar, lists).
- If a component is missing, build it from the tokens and add it to `design-system/`, `STILE.md` included.
- The font block is 145 KB on a few lines: exclude it when printing or searching `index.html`.
- It defines the look, not the features or the layout.

## Conventions

- **Never guess a code.** `DICT` races and positions contain only values verified on real replays; anything unknown is shown as `code N`. Most of `DICT.inducements` is inferred (only 8 and 11 are verified), as its comment says. Keep that distinction when adding entries.
- Names come from the replay file and are untrusted: pass them through `esc()` before putting them in `innerHTML`.
- UI text and code comments are in English (British spelling, as in the rulebook). Game terms are the official ones of the Blood Bowl Second Season Edition rulebook, which BB3 follows, capitals included: Rush (not GFI), Tackle Zone, Prone, Stunned, KO'd, Sent-off, Knocked Down, Reserves / Knocked-out / Casualty box, Set-up, Armour roll, Inducements. Look a term up instead of translating it.
- `design-system/STILE.md`, `LEGGIMI.md` and the class, token and function names of the design system are in Italian.
- No runtime libraries: the app relies on browser APIs only.
