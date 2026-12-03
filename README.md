# CIPHER CROSS

A crossword written in a substitution cipher. Every letter is a shape — crack the key.

**Play it in the browser:** open `game/index.html` (no server, no network, nothing to install).

## The game

- A 7×7 crossword: six seven-letter words — three across, three down — crossing at nine cells.
- Every answer is written in glyphs from an 18-piece Sigil Deck. One glyph always hides the same letter.
- Type a letter for a glyph and it fills **every cell** of that glyph at once. Crossing words expose each other.
- Nothing is confirmed until you press **ENTER** to commit an entry: clean locks it in brass (+60, plus +10 per new cell), wrong costs −30 and slashes the bad cells.
- 90 seconds a round, 12 authored rounds, glyph colours are decoration only.

Scoring peaks at 1,296 a round: 330 in cells, 360 in clean commits, a 250 no-mistake bonus, and +4 per second left on a solve.

## Entry for the make.fun bounty

[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

- `game/` — the static game (classic scripts, one job per file: `sigils.js` the glyph deck, `puzzles.js` the twelve authored puzzles, `state.js`, `score.js`, `render.js`, `input.js`, `main.js`).
- `screenshots/` — the four judged screenshots, rendered from the game's own deterministic demo states; every number in them is one the game itself can produce.
- `main.ts` — the program/v1 entrypoint: copies `game/` and `screenshots/` out and writes the dossier via the kit's `buildDossier`.

The twelve puzzles were assembled from common English words and verified programmatically: every crossing letter agrees, every grid holds exactly 33 open cells, and the demo storyline's arithmetic (250 → 310 → 654, grade B) is produced by the game's own commit function.
