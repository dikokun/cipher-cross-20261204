// CIPHER CROSS — round state. One state object per round; input.js mutates
// it through the actions here, render.js only reads it.
window.CC = window.CC || {};

CC.newRound = function (puzzleIndex, seed) {
  const puzzle = CC.PUZZLES[puzzleIndex];
  const cipher = CC.buildCipher(puzzle, seed);
  return {
    puzzleIndex: puzzleIndex,
    puzzle: puzzle,
    grid: CC.solutionGrid(puzzle),
    entries: CC.entriesOf(puzzle),
    cipher: cipher,
    assign: {},            // glyph index -> letter the player has given it
    locked: {},            // entry label -> true once committed clean
    attempts: {},          // entry label -> commit attempts so far
    paid: {},              // "r,c" -> true once the cell has paid its 10 points
    slashed: {},           // "r,c" -> true for cells slashed by a wrong commit
    cellsScore: 0,
    bonusScore: 0,
    penaltyScore: 0,       // negative or zero
    wrongCommits: 0,
    cleanCommits: 0,
    selectedCell: null,    // [r, c]
    selectedGlyph: null,   // glyph index
    activeLabel: null,     // entry label currently highlighted
    started: false,
    over: false,
    solved: false,
    timeLeft: 90,
    endInfo: null          // filled by CC.finishRound
  };
};

CC.key = function (r, c) { return r + "," + c; };

CC.glyphAt = function (state, r, c) {
  const ch = state.grid[r][c];
  return ch ? state.cipher.letterToGlyph[ch] : null;
};

CC.entriesAt = function (state, r, c) {
  return state.entries.filter(function (e) {
    return e.cells.some(function (cell) { return cell[0] === r && cell[1] === c; });
  });
};

CC.entryByLabel = function (state, label) {
  return state.entries.filter(function (e) { return e.label === label; })[0];
};

// Assign a letter to a glyph (or clear it with null). Reassigning a glyph
// lifts the slashes on every cell of that glyph: the mark was against the
// old letter, not the cell.
CC.assignLetter = function (state, glyph, letter) {
  // A brass glyph — every entry using it already locked — is final:
  // retyping it would rewrite words the player has already banked.
  if (letter && state.assign[glyph] && state.assign[glyph] !== letter && CC.glyphBrass(state, glyph)) return;
  if (letter) state.assign[glyph] = letter; else delete state.assign[glyph];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (state.grid[r][c] && CC.glyphAt(state, r, c) === glyph) delete state.slashed[CC.key(r, c)];
  }
  state.started = true;
};

// A glyph counts as brass once every entry that uses it is locked.
CC.glyphBrass = function (state, glyph) {
  let used = false;
  for (const e of state.entries) {
    const uses = e.cells.some(function (cell) { return CC.glyphAt(state, cell[0], cell[1]) === glyph; });
    if (uses) { used = true; if (!state.locked[e.label]) return false; }
  }
  return used;
};

CC.allCorrect = function (state) {
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const ch = state.grid[r][c];
    if (ch && state.assign[state.cipher.letterToGlyph[ch]] !== ch) return false;
  }
  return true;
};
