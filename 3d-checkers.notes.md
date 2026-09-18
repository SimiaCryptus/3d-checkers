# 3D Checkers — Developer Notes

## Overview

A full 3D checkers implementation rendered with three.js, supporting multi-level
"cube" boards (1–8 stacked levels), variable board sizes (4×4 to 12×12), CPU
and head-to-head play, and a rich appearance/style customization system.

## Navigation

- The side panel header includes a home link (`#home-link`, 🏠) pointing to `/`
  so players can return to the main games index at any time.

## File Structure

- `index.html` — page markup: HUD, side panel, move list, view controls,
  menu/style/gameover/confirm modals.
- `styles/main.css` — all visual styling, dark theme by default, glass-panel
  HUD elements, modal dialogs, and appearance dialog controls.
- `src/main.js` — entry point wiring up the three.js scene, game logic, and UI.

## Key UI Regions

- **Side panel** (`#side-panel`): title + home link, turn indicator, player
  cards (name, stats, thinking indicator), move list, and action buttons
  (undo, draw, resign, menu).
- **View controls** (`#view-controls`): explode slider, view mode segmented
  control (compact/exploded/slice/xray), level filter, camera presets, and
  style/appearance launcher.
- **Modals**:
  - `#menu` — new game setup (mode, side, difficulty, board setup, size,
    levels, rules, names).
  - `#style` — appearance customization (theme picker + generated style
    fields).
  - `#gameover` — end-of-game summary.
  - `#confirm` — generic confirmation dialog (e.g., resign/draw).

## Conventions

- All interactive HUD elements live under `#hud` and re-enable pointer events
  individually (`#hud > *`), since `#hud` itself ignores pointer events to let
  the canvas receive drag/orbit input.
- Keyboard shortcuts are documented in the `.hint` bar: orbit drag, wheel
  zoom, `E` explode, `X` x-ray, `[`/`]` level, `F` flip camera, `T` cycle
  theme, `1`–`5` camera presets.
- Buttons use `.primary`/`.active` classes for emphasis states; selects and
  inputs share consistent translucent styling defined in `main.css`.
- Native `<select>` option lists are forced to an opaque dark background via
  `select option, select optgroup` to avoid white-on-white rendering issues
  in some browsers.

## Follow-ups

- If additional top-level pages are added, confirm relative `href="/"` still
  resolves correctly depending on deployment path (may need adjustment if the
  site is hosted under a subdirectory).
