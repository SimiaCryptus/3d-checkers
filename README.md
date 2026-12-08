# 3D Checkers

**Classic checkers lifted into three dimensions — jump, chain captures, and
crown kings across a stack of interconnected boards.**

## What is this?

3D Checkers takes the familiar rules of English draughts and extends them
upward through a configurable 3D lattice. Instead of playing on a single flat
grid, pieces move across stacked horizontal levels — from a classic 1-level
board all the way up to a full 8×8×8 cube of 256 playable cells. You can choose
board widths from 4×4 to 12×12, anywhere from 1 to 8 vertical levels, and
Standard, Light, or Skirmish starting armies depending on whether you want a
quick tactical duel or a massive multi-level campaign.

You play by clicking a piece and choosing one of its highlighted destinations,
just as you would on a flat board. Men advance diagonally across any
forward-sloping plane, kings roam freely in up to twelve 3D directions, and
multi-jump capture chains can snake up, down, and sideways through the interior
of the lattice in a single turn. Win by capturing all of your opponent's pieces
or leaving them with no legal move, with move history playback letting you
click any earlier move to inspect past positions.

## The idea in brief

On a flat checkerboard, a square is playable when its row and column add up to
an odd number. In 3D Checkers, a cell is playable when the sum of all three
coordinates (left/right, forward/back, and up/down) is odd. That simple parity
rule preserves the exact alternating geometry of checkers in three dimensions
while multiplying the branching factor and tactical possibilities at every
turn.

Because a solid cube of pieces is hard to read on a flat screen, the game pairs
those rules with interactive visualization tools. **Exploded** view separates
the lattice into a readable stack of boards with an adjustable level gap,
**Slice** mode isolates a single horizontal plane and dims the rest, and
**X-ray** view automatically fades out irrelevant cells and pieces whenever you
select a piece so its legal moves and capture arcs stand out clearly.

## Why it's interesting

- **Simple rules, huge spatial depth.** You already know how to play, yet
  adding a vertical axis gives men four diagonal directions and kings twelve.
  Capture chains that dive down a level and climb back up create surprises that
  never happen on a flat board.
- **Built-in 3D legibility tools.** Free-orbiting camera controls, five quick
  camera presets (Red, Black, Top, Iso, Side), an explode slider, a level gap
  control, and glowing capture paths keep even a dense multi-level board easy
  to read at a glance.
- **Flexible match formats.** Challenge a background AI opponent at Easy,
  Medium, or Hard difficulty, play Head-to-head on the same screen with
  optional automatic 180° camera flips between turns, or watch a 0-player CPU
  vs CPU autoplay match with pause and single-step controls.
- **Customizable look and feel.** Switch between built-in dark and light themes
  from the swatch picker or open the Appearance studio to fine-tune piece
  finishes, lattice transparency, king glow, highlight colours, depth fog, and
  lighting live.

## Who might enjoy this

- Checkers and draughts players curious to see how a timeless classic
  transforms when given a genuine third dimension.
- Strategy and abstract-board-game fans who enjoy spatial reasoning, tactical
  combos, and optional rule variants such as sideways-stepping men or relaxed
  forced-capture rules.
- Anyone who likes interactive 3D visualizations and wants a tactile,
  browser-native board to spin around, slice open, and explore.

## Playing a game

Click pieces and highlighted cells to move, drag anywhere on the canvas to
orbit the camera, and scroll to zoom. Keyboard shortcuts keep navigation fast:
press `E` to toggle exploded view, `X` for X-ray mode, `[` and `]` to step
through levels, `F` to flip the camera, `1`–`5` for camera presets, `U` to undo,
`P` and `.` to pause or step during autoplay, `T` to cycle themes, and `Esc` to
open the New Game menu.

Open **Menu** at any time to configure the game mode, your side, AI difficulty,
board size, level count, starting setup, quiet-move draw limit, and rule
variants. Your chosen configuration is reflected directly in the page URL, so
any custom setup can be bookmarked or shared with a single link. No
installation is required — everything runs directly in your browser.
