# 3D Checkers

[![CI](https://github.com/Simiacryptus/3d-checkers/actions/workflows/ci.yml/badge.svg)](https://github.com/Simiacryptus/3d-checkers/actions/workflows/ci.yml)
[![Play on GitHub Pages](https://img.shields.io/badge/Play-GitHub%20Pages-brightgreen)](https://Simiacryptus.github.io/3d-checkers/)
[![Cognotik Games](https://img.shields.io/badge/Arcade-Cognotik%20Games-blue)](https://games.cognotik.com/games/3d-checkers/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-yellow.svg)](LICENSE)

> **Move diagonally and leap over rival pieces to capture them across a stack of 3D boards, with camera slicing, X-ray views, and an AI opponent.**

![3D Checkers screenshot](demo/series/01-cube-basics/screenshots/03-piece-selected-3d.webp)

## Play Online

- **Play this repo (GitHub Pages):** https://Simiacryptus.github.io/3d-checkers/
- **Play in the arcade:** https://games.cognotik.com/games/3d-checkers/
- **Player guide & game overview:** See [`COGNOTIK.md`](COGNOTIK.md).

## Quick Start (Local Development)

Requires **Node.js 20+** ([download here](https://nodejs.org/)).

```bash
git clone https://github.com/Simiacryptus/3d-checkers.git
cd 3d-checkers
./setup
./serve
```

Open **http://localhost:8080** in your browser.
_(On Windows PowerShell/CMD, run `npm run setup` and `npm run serve`.)_

## Fork & Make It Yours

This repo is designed to be forked, customized, and self-hosted for free on GitHub Pages:

1. Click **Fork** at the top right of this repository.
2. In your fork, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push any change to `main` — your live playable version will automatically deploy to `https://<your-username>.github.io/3d-checkers/`!

### Easy First Tweaks (5-Minute Experiments)

- **Change the colors:** Edit [`theme.themecad.js`](theme.themecad.js) and run `npm run solve:theme` to regenerate `styles/tokens.css` and `styles/themes.js`.
- **Tune AI thinking depth & timing:** Adjust `maxDepth`, `timeMs`, and `jitter` in [`src/ai/difficulty.js`](src/ai/difficulty.js) or heuristic weights in [`src/ai/evaluate.js`](src/ai/evaluate.js).
- **Adjust 3D layer spacing:** Change `DEFAULT_LEVEL_GAP` in [`src/core/constants.js`](src/core/constants.js) to spread or compress the exploded cube view.
- **Experiment with board setups or rules:** Explore [`src/engine/setups.js`](src/engine/setups.js) and [`src/engine/moves.js`](src/engine/moves.js), and add unit tests in [`tests/engine/engine.test.js`](tests/engine/engine.test.js).

## Project Map

```text
├── index.html          # Main entry page & zero-FOUC theme boot
├── src/
│   ├── engine/         # Pure 3D board, move generation, setups & rules (unit-tested)
│   ├── ai/             # Minimax/alpha-beta search, evaluation & Web Worker
│   ├── render/         # Three.js lattice, piece meshes, highlights & picking
│   ├── game/           # GameController coordinating turns, undo & AI
│   ├── ui/             # Menus, side panel, style picker & camera controls
│   ├── core/           # Constants, store, event bus & theme sync
│   └── main.js         # App bootstrap
├── styles/             # ThemeCAD tokens & UI stylesheets
├── tests/              # Fast unit tests (run with ./test)
├── e2e/                # Playwright browser tests & demo scripts
├── theme.themecad.js   # ThemeCAD color palette definitions
├── COGNOTIK.md         # Player-facing arcade description
├── scripts/build.mjs   # Zero-dependency static bundler for dist/
├── setup / serve / build / test / check  # Standard lifecycle scripts
└── .github/workflows/  # CI validation & GitHub Pages auto-deploy
```

## Scripts

| Command   | Windows / npm   | What it does                                            |
| :-------- | :-------------- | :------------------------------------------------------ |
| `./setup` | `npm run setup` | Checks Node version and installs dev dependencies       |
| `./serve` | `npm run serve` | Starts local dev server at `http://localhost:8080`      |
| `./test`  | `npm test`      | Runs fast unit tests (`./test --coverage` for coverage) |
| `./build` | `npm run build` | Builds standalone static bundle in `dist/`              |
| `./check` | `npm run check` | Runs format, lint, ThemeCAD check, tests, and build     |

## Contributing & License

Ideas, bug reports, AI improvements, and pull requests are all welcome! See [`CONTRIBUTING.md`](CONTRIBUTING.md) for a beginner-friendly walkthrough.

Licensed under the [Apache License 2.0](LICENSE).
