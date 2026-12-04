// CIPHER CROSS — rendering. Reads state, writes DOM; never mutates state.
window.CC = window.CC || {};
CC.el = function (id) { return document.getElementById(id); };

CC.renderAll = function (state) {
  CC.renderHUD(state);
  CC.renderBoard(state);
  CC.renderClues(state);
  CC.renderRack(state);
  CC.renderHint(state);
};

CC.renderHUD = function (state) {
  CC.el("hud-round").textContent = (state.puzzleIndex + 1) + " / 12";
  CC.el("hud-score").textContent = state.endInfo ? state.endInfo.total : CC.runningScore(state);
  const clock = CC.el("hud-clock");
  clock.textContent = state.timeLeft.toFixed(1);
  clock.classList.toggle("low", state.timeLeft < 15 && !state.over);
};

CC.renderBoard = function (state) {
  const board = CC.el("board");
  const active = state.activeLabel ? CC.entryByLabel(state, state.activeLabel) : null;
  const activeCells = {};
  if (active) active.cells.forEach(function (cell) { activeCells[CC.key(cell[0], cell[1])] = true; });
  let html = "";
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const ch = state.grid[r][c];
    if (!ch) { html += '<div class="cell black"></div>'; continue; }
    const glyph = state.cipher.letterToGlyph[ch];
    const letter = state.assign[glyph];
    const classes = ["cell", "open"];
    if (activeCells[CC.key(r, c)]) classes.push("in-entry");
    if (state.selectedCell && state.selectedCell[0] === r && state.selectedCell[1] === c) classes.push("selected");
    const inLocked = state.entries.some(function (e) {
      return state.locked[e.label] && e.cells.some(function (cell) { return cell[0] === r && cell[1] === c; });
    });
    if (inLocked) classes.push("locked-cell");
    if (!letter) classes.push("unassigned");
    html += '<div class="' + classes.join(" ") + '" data-r="' + r + '" data-c="' + c + '">' +
      '<span class="slug">' + CC.sigilSVG(glyph, 25) + "</span>" +
      '<span class="letter">' + (letter || "") + "</span>" +
      (state.slashed[CC.key(r, c)] ? '<span class="slash"></span>' : "") +
      "</div>";
  }
  board.innerHTML = html;
};

CC.renderClues = function (state) {
  const wrap = CC.el("clues");
  let html = "";
  [["ACROSS", "across"], ["DOWN", "down"]].forEach(function (group) {
    html += '<div class="clue-head">' + group[0] + "</div>";
    state.entries.filter(function (e) { return e.dir === group[1]; }).forEach(function (e) {
      const cls = ["clue"];
      if (state.activeLabel === e.label) cls.push("active");
      if (state.locked[e.label]) cls.push("locked");
      html += '<div class="' + cls.join(" ") + '" data-label="' + e.label + '"><b>' + e.label + "</b>" + e.clue + "</div>";
    });
  });
  html += '<div class="score-block"><div class="clue-head">SCORING</div>' +
    "<b>+10</b> per cell a clean commit covers<br>" +
    "<b>+60</b> entry committed clean, first try<br>" +
    "<b>−30</b> per wrong commit<br>" +
    "<b>+250</b> round with no wrong commits<br>" +
    "<b>+4</b> per second left when solved</div>";
  wrap.innerHTML = html;
};

CC.renderRack = function (state) {
  const rack = CC.el("rack");
  let html = "";
  state.cipher.letters.forEach(function (ch) {
    const glyph = state.cipher.letterToGlyph[ch];
    const letter = state.assign[glyph];
    const cls = ["chip"];
    if (state.selectedGlyph === glyph) cls.push("selected");
    if (!letter) cls.push("empty");
    if (CC.glyphBrass(state, glyph)) cls.push("brass");
    html += '<div class="' + cls.join(" ") + '" data-glyph="' + glyph + '">' +
      CC.sigilSVG(glyph, 24) +
      '<div class="chip-letter">' + (letter || "·") + "</div></div>";
  });
  rack.innerHTML = html;
  const cracked = state.cipher.letters.filter(function (ch) {
    return !!state.assign[state.cipher.letterToGlyph[ch]];
  }).length;
  CC.el("rack-progress").innerHTML = "CRACKED <b>" + cracked + " / " + state.cipher.letters.length + "</b> GLYPHS";
};

CC.renderHint = function (state) {
  const hint = CC.el("hint-line");
  if (state.hintOverride) { hint.innerHTML = state.hintOverride; return; }
  if (!state.started) {
    hint.innerHTML = "Click a cell, then type the letter you think its glyph hides.";
    return;
  }
  if (state.activeLabel) {
    const entry = CC.entryByLabel(state, state.activeLabel);
    if (state.locked[entry.label]) {
      hint.innerHTML = "<b>" + entry.label + "</b> is locked in brass. Pick another entry.";
      return;
    }
    const missing = entry.cells.filter(function (cell) {
      return !state.assign[CC.glyphAt(state, cell[0], cell[1])];
    }).length;
    if (missing > 0) {
      hint.innerHTML = "<b>" + entry.label + "</b> — " + missing + " glyph" + (missing > 1 ? "s" : "") + " still blank. Crossings can fill " + (missing > 1 ? "them." : "it.");
    } else {
      hint.innerHTML = "<b>" + entry.label + "</b> is fully lettered. <b>ENTER</b> commits it — clean pays, wrong costs 30.";
    }
    return;
  }
  hint.innerHTML = "Type a letter for the selected glyph.";
};

// The how-to screen's side panel: the demo-early position rendered as a
// small read-only board, so the cover shows a real round, not just rules.
CC.renderMini = function (state) {
  const wrap = CC.el("mini-board");
  if (!wrap) return;
  const active = CC.entryByLabel(state, state.activeLabel);
  const activeCells = {};
  if (active) active.cells.forEach(function (cell) { activeCells[CC.key(cell[0], cell[1])] = true; });
  let html = "";
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const ch = state.grid[r][c];
    if (!ch) { html += '<div class="cell black"></div>'; continue; }
    const glyph = state.cipher.letterToGlyph[ch];
    const letter = state.assign[glyph];
    const classes = ["cell", "open"];
    if (activeCells[CC.key(r, c)]) classes.push("in-entry");
    if (state.selectedCell && state.selectedCell[0] === r && state.selectedCell[1] === c) classes.push("selected");
    const inLocked = state.entries.some(function (e) {
      return state.locked[e.label] && e.cells.some(function (cell) { return cell[0] === r && cell[1] === c; });
    });
    if (inLocked) classes.push("locked-cell");
    if (!letter) classes.push("unassigned");
    html += '<div class="' + classes.join(" ") + '">' +
      '<span class="slug">' + CC.sigilSVG(glyph, 12) + "</span>" +
      '<span class="letter">' + (letter || "") + "</span></div>";
  }
  wrap.innerHTML = html;
};

CC.showToast = function (text, good, sticky) {
  const toast = CC.el("toast");
  toast.textContent = text;
  toast.classList.toggle("good", !!good);
  toast.classList.remove("hidden");
  if (!sticky) {
    clearTimeout(CC._toastTimer);
    CC._toastTimer = setTimeout(function () { toast.classList.add("hidden"); }, 1150);
  }
};
