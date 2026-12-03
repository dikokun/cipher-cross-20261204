// CIPHER CROSS — input: mouse, keyboard, commit, and the small audio
// blips. The AudioContext is armed on a real user gesture only; a context
// created from the animation loop would stay suspended forever.
window.CC = window.CC || {};

CC.audio = {
  ctx: null,
  arm: function () {
    if (CC.audio.ctx) { if (CC.audio.ctx.state === "suspended") CC.audio.ctx.resume(); return; }
    try { CC.audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { CC.audio.ctx = null; }
  },
  blip: function (freq, dur, type) {
    if (!CC.audio.ctx) return;
    try {
      const t = CC.audio.ctx.currentTime;
      const o = CC.audio.ctx.createOscillator();
      const g = CC.audio.ctx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.07));
      o.connect(g); g.connect(CC.audio.ctx.destination);
      o.start(t); o.stop(t + (dur || 0.07));
    } catch (e) { /* audio is garnish */ }
  }
};

CC.selectCell = function (state, r, c, flip) {
  const here = CC.entriesAt(state, r, c);
  if (!here.length) return;
  state.selectedCell = [r, c];
  state.selectedGlyph = CC.glyphAt(state, r, c);
  if (flip && state.activeLabel && here.length > 1) {
    const other = here.filter(function (e) { return e.label !== state.activeLabel; })[0];
    state.activeLabel = other.label;
  } else if (!here.some(function (e) { return e.label === state.activeLabel; })) {
    const across = here.filter(function (e) { return e.dir === "across"; })[0];
    state.activeLabel = (across || here[0]).label;
  }
};

CC.selectGlyph = function (state, glyph) {
  state.selectedGlyph = glyph;
  outer:
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (state.grid[r][c] && CC.glyphAt(state, r, c) === glyph) {
      state.selectedCell = [r, c];
      const here = CC.entriesAt(state, r, c);
      if (!here.some(function (e) { return e.label === state.activeLabel; })) {
        state.activeLabel = here[0].label;
      }
      break outer;
    }
  }
};

CC.selectEntry = function (state, label) {
  const entry = CC.entryByLabel(state, label);
  if (!entry) return;
  state.activeLabel = label;
  // Land on the first cell whose glyph is still blank — that is the cell
  // the player jumped to this entry to work on; the first cell is
  // usually a crossing letter that is already known.
  const target = entry.cells.filter(function (cell) {
    return !state.assign[CC.glyphAt(state, cell[0], cell[1])];
  })[0] || entry.cells[0];
  state.selectedCell = target.slice();
  state.selectedGlyph = CC.glyphAt(state, target[0], target[1]);
};

CC.doCommit = function (state) {
  if (!state.activeLabel || state.over) return;
  const entry = CC.entryByLabel(state, state.activeLabel);
  const res = CC.commitEntry(state, entry);
  if (res.kind === "clean") {
    CC.audio.blip(660, 0.09); setTimeout(function () { CC.audio.blip(990, 0.1); }, 70);
    CC.showToast("ENTRY LOCKED +" + res.points, true);
  } else if (res.kind === "wrong") {
    CC.audio.blip(140, 0.16, "sawtooth");
    const board = CC.el("board");
    board.classList.remove("shake"); void board.offsetWidth; board.classList.add("shake");
    CC.showToast("WRONG COMMIT −30", false);
  } else if (res.kind === "incomplete") {
    state.hintOverride = "<b>" + entry.label + "</b> still has blank glyphs — a commit needs all seven letters.";
    setTimeout(function () { state.hintOverride = null; CC.renderHint(state); }, 1800);
  }
  CC.afterMove(state);
};

// Shared post-move bookkeeping: when the last entry locks, the round
// ends at once.
CC.afterMove = function (state) {
  // The round is won by committing, not by lettering: it ends when every
  // entry is locked in brass. A grid that is merely lettered correctly
  // still owes its commits — that risk is the game.
  if (!state.over && state.entries.every(function (e) { return state.locked[e.label]; })) {
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      const k = CC.key(r, c);
      if (state.grid[r][c] && !state.paid[k]) { state.paid[k] = true; state.cellsScore += 10; }
    }
    CC.finishRound(state, true);
    CC.showEnd(state);
  }
  CC.renderAll(state);
};

CC.wireInput = function (getState) {
  document.addEventListener("pointerdown", function () { CC.audio.arm(); }, { passive: true });
  document.addEventListener("keydown", function () { CC.audio.arm(); });

  CC.el("board").addEventListener("click", function (ev) {
    const state = getState();
    if (!state || state.over || CC.reviewMode) return;
    const cell = ev.target.closest(".cell.open");
    if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    const same = state.selectedCell && state.selectedCell[0] === r && state.selectedCell[1] === c;
    CC.selectCell(state, r, c, same);
    state.started = true;
    CC.hideReadCard();
    CC.renderAll(state);
  });

  CC.el("rack").addEventListener("click", function (ev) {
    const state = getState();
    if (!state || state.over || CC.reviewMode) return;
    const chip = ev.target.closest(".chip");
    if (!chip) return;
    CC.selectGlyph(state, +chip.dataset.glyph);
    state.started = true;
    CC.hideReadCard();
    CC.renderAll(state);
  });

  CC.el("clues").addEventListener("click", function (ev) {
    const state = getState();
    if (!state || state.over || CC.reviewMode) return;
    const clue = ev.target.closest(".clue");
    if (!clue) return;
    CC.selectEntry(state, clue.dataset.label);
    state.started = true;
    CC.hideReadCard();
    CC.renderAll(state);
  });

  CC.el("btn-commit").addEventListener("click", function () {
    const state = getState();
    if (!state || state.over || CC.reviewMode) return;
    state.started = true;
    CC.hideReadCard();
    CC.doCommit(state);
  });

  document.addEventListener("keydown", function (ev) {
    const state = getState();
    if (!state || state.over || CC.reviewMode) return;
    if (CC.el("screen-play").classList.contains("hidden")) return;
    const k = ev.key;
    if (/^[a-zA-Z]$/.test(k)) {
      if (state.selectedGlyph === null) return;
      CC.assignLetter(state, state.selectedGlyph, k.toUpperCase());
      state.started = true;
      CC.hideReadCard();
      CC.audio.blip(520, 0.05);
      // Speed of play: after a letter lands, walk the selection to the
      // next still-blank glyph of the active entry, so a solver can type
      // a whole word's new letters without touching the mouse.
      if (!state.over && state.activeLabel) {
        const entry = CC.entryByLabel(state, state.activeLabel);
        const blanks = entry.cells.filter(function (cell) {
          return !state.assign[CC.glyphAt(state, cell[0], cell[1])];
        });
        if (blanks.length) {
          state.selectedCell = blanks[0].slice();
          state.selectedGlyph = CC.glyphAt(state, blanks[0][0], blanks[0][1]);
        }
      }
      CC.afterMove(state);
    } else if (k === "Backspace") {
      ev.preventDefault();
      if (state.selectedGlyph === null) return;
      CC.assignLetter(state, state.selectedGlyph, null);
      CC.audio.blip(300, 0.05);
      CC.renderAll(state);
    } else if (k === "Enter") {
      ev.preventDefault();
      state.started = true;
      CC.hideReadCard();
      CC.doCommit(state);
    } else if (k === "Tab") {
      ev.preventDefault();
      const glyphs = state.cipher.letters.map(function (ch) { return state.cipher.letterToGlyph[ch]; });
      let i = glyphs.indexOf(state.selectedGlyph);
      i = (i + (ev.shiftKey ? glyphs.length - 1 : 1)) % glyphs.length;
      CC.selectGlyph(state, glyphs[i]);
      CC.renderAll(state);
    } else if (k.indexOf("Arrow") === 0) {
      ev.preventDefault();
      if (!state.selectedCell) return;
      const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
      let r = state.selectedCell[0] + d[0], c = state.selectedCell[1] + d[1];
      while (r >= 0 && r < 7 && c >= 0 && c < 7 && !state.grid[r][c]) { r += d[0]; c += d[1]; }
      if (r < 0 || r > 6 || c < 0 || c > 6) return;
      CC.selectCell(state, r, c, false);
      const wantDir = (d[0] !== 0) ? "down" : "across";
      const here = CC.entriesAt(state, r, c);
      const inDir = here.filter(function (e) { return e.dir === wantDir; })[0];
      if (inDir) state.activeLabel = inDir.label;
      CC.renderAll(state);
    }
  });
};
