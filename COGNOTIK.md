# 3D Checkers

**Leap over rival pieces, chain multi-level captures, and crown kings across a
stack of interconnected 3D boards.**

## What is this?

3D Checkers lifts the classic board game of diagonal jumps and captures into
three dimensions. Instead of playing on a single flat grid, two sides face off
across stacked horizontal boards — from a familiar 1-layer setup all the way up
to an 8×8×8 cube of 256 playable squares. You can pick board widths from 4×4 to
12×12, choose 1 to 8 vertical layers, and select Standard, Light, or Skirmish
starting armies depending on whether you want a quick tactical duel or a large
multi-level match.

On your turn, click one of your pieces and pick a highlighted destination.
Regular pieces step diagonally forward onto neighboring empty squares — either
on the same layer or one layer up or down — and capture rival pieces by leaping
over them into an open square beyond. Reach the far side to crown a king that
can roam freely in up to twelve 3D directions, and chain multiple jumps in a
single turn that dive down, climb up, and snake through the heart of the stack.
Win by capturing all of your opponent's pieces or leaving them with no legal
move, and click any earlier turn in the move history to replay past positions.

## The idea in brief

On a flat checkerboard, playable dark squares alternate in a neat criss-cross
pattern so every piece moves diagonally from dark square to dark square. 3D
Checkers extends that same alternating pattern upward through every floor of the
stack: each playable square connects diagonally to neighbors on its own level as
well as the levels directly above and below. One simple rule keeps the game
instantly readable while opening up surprise attacks from overhead and
underneath.

Because a solid cube of pieces can be tricky to inspect on a flat screen, the
game pairs those rules with interactive view tools. **Exploded** view spreads
the stack apart with an adjustable gap between floors, **Slice** mode spotlights
a single horizontal layer and dims the rest, and **X-ray** mode automatically
fades away unrelated squares and pieces whenever you select a piece so its legal
moves and jump paths stand out clearly.

## Why it's interesting

- **Easy to learn, deep in three dimensions.** The core moves take seconds to
  pick up, yet adding height gives regular pieces four diagonal directions and
  kings twelve. Jump chains that drop down a level and climb back up create
  combos that never happen on a flat board.
- **Built-in 3D view tools.** Smooth drag-to-orbit camera controls, five quick
  camera presets (Red, Black, Top, Iso, Side), an explode slider, a level gap
  control, and glowing capture arcs keep even a dense multi-level board easy to
  read at a glance.
- **Flexible match formats.** Challenge a computer opponent at Easy, Medium, or
  Hard difficulty, play head-to-head on the same screen with optional automatic
  180° camera flips between turns, or watch a computer-vs-computer match with
  pause and single-step controls.
- **Customizable look and feel.** Switch between built-in dark and light themes
  from the swatch picker, or open the Appearance studio to tune piece finishes,
  board transparency, king glow, highlight colors, depth fog, and lighting live.

## Who might enjoy this

- Players who enjoy head-to-head strategy games and want to see how diagonal
  jumps and king-making change when pieces can move up and down as well as
  across.
- Puzzle and spatial-thinking fans who love spotting sneaky multi-step combos
  and experimenting with optional twists like sideways-stepping pieces or
  relaxed forced-capture rules.
- Anyone curious to spin, slice open, and play inside a tactile 3D board right
  in their browser.

## Playing a game

Click pieces and highlighted squares to move, drag anywhere on the board to
orbit the camera, and scroll to zoom. Keyboard shortcuts keep navigation snappy:
press `E` to toggle exploded view, `X` for X-ray mode, `[` and `]` to step
through levels, `F` to flip the camera, `1`–`5` for camera presets, `U` to undo,
`P` and `.` to pause or step during autoplay, `T` to cycle themes, and `Esc` to
open the New Game menu.

Open **Menu** at any time to configure the game mode, your side, computer
difficulty, board size, level count, starting setup, quiet-move draw limit, and
rule variants. Your chosen configuration lives directly in the page URL, so any
custom setup can be bookmarked or shared with a single link. No installs or
accounts are needed — just open and play in your browser.

## Have an idea? Make it real on GitHub

3D Checkers is open source on
[GitHub](https://github.com/Simiacryptus/3d-checkers). Whether you spotted a
bug, want to share feedback, have a wild idea for a new rule or board shape, or
want to fork the project and build your own twist into a playable game, you are
warmly welcome to jump in — opening an issue with a rough idea (no coding
required) is just as welcome as a pull request.
