// CIPHER CROSS — boot, screen routing, the round clock, and the
// deterministic demo states used for the entry screenshots (?shot=).
window.CC = window.CC || {};
CC.currentState = null;
CC.reviewMode = false;
CC.shotMode = null;

CC.showScreen = function (name) {
  ["howto", "play", "end"].forEach(function (s) {
    CC.el("screen-" + s).classList.toggle("hidden", s !== name);
  });
};

CC.getBest = function () {
  try { return +localStorage.getItem("cipher-cross-best") || 0; } catch (e) { return 0; }
};
CC.setBest = function (v) {
  try { localStorage.setItem("cipher-cross-best", v); } catch (e) { /* private mode */ }
};

CC.hideReadCard = function () { CC.el("read-card").classList.add("hidden"); };

let clockTimer = null;
CC.startRound = function (index, seed) {
  const state = CC.newRound(index, seed);
  CC.currentState = state;
  CC.reviewMode = false;
  CC.showScreen("play");
  CC.el("toast").classList.add("hidden");
  CC.el("read-card").classList.remove("hidden");
  setTimeout(CC.hideReadCard, 2600);
  CC.renderAll(state);
  if (clockTimer) clearInterval(clockTimer);
  if (!CC.shotMode) {
    clockTimer = setInterval(function () {
      const s = CC.currentState;
      if (!s || s.over || !s.started) return;
      s.timeLeft = Math.max(0, s.timeLeft - 0.1);
      CC.renderHUD(s);
      if (s.timeLeft <= 0) {
        // A fully lettered grid at the buzzer still counts as a solve —
        // it banks its cells, but none of the commit bonuses it skipped.
        if (CC.allCorrect(s)) {
          for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
            const k = CC.key(r, c);
            if (s.grid[r][c] && !s.paid[k]) { s.paid[k] = true; s.cellsScore += 10; }
          }
          CC.finishRound(s, true);
        } else {
          CC.finishRound(s, false);
        }
        CC.showEnd(s);
      }
    }, 100);
  }
};

CC.showEnd = function (state) {
  const info = state.endInfo;
  const stamp = CC.el("end-stamp");
  stamp.textContent = info.solved ? "SOLVED" : "TIME UP";
  stamp.classList.toggle("lost", !info.solved);
  CC.el("end-ledger").innerHTML = info.rows.map(function (row) {
    return '<div class="ledger-row' + (row.neg ? " neg" : "") + '"><span>' + row.label + "</span><b>" +
      (row.value > 0 ? "+" : "") + row.value + "</b></div>";
  }).join("");
  CC.el("end-total").textContent = info.total;
  let best = CC.getBest();
  if (!CC.shotMode && info.total > best) { best = info.total; CC.setBest(best); }
  if (CC.shotMode === "end") best = 1041;
  CC.el("end-grade").textContent = "GRADE " + info.grade;
  CC.el("end-best").textContent = "BEST " + best.toLocaleString("en-US");
  CC.el("end-round").textContent = "ROUND " + (state.puzzleIndex + 1) + " OF 12";
  const sol = CC.el("end-solution");
  if (!info.solved) {
    sol.classList.remove("hidden");
    sol.innerHTML = "The key, revealed: " + state.entries.map(function (e) {
      return "<b>" + e.label + " " + e.word + "</b>";
    }).join(" · ");
  } else {
    sol.classList.add("hidden");
  }
  CC.renderHUD(state);
  CC.showScreen("end");
};

// --- deterministic demo states (screenshots) ---------------------------
// Built with the real commit function, so every number on screen is one
// the game itself can produce. The four shots tell one run's arc:
// the how-to cover and the early shot sit in round 1 (CERAMIC and
// CRICKET locked clean, the key half-cracked); the late shot is round 5
// (PODCAST and PIRATES locked, ANIMALS slashed by a misread glyph, the
// clock nearly gone); the end shot closes round 12 (RECEIPT failed
// once on its P glyph, fixed, everything locked with 17 seconds left —
// 668 points, grade B, best 1,041 from an earlier round).
CC.lockReal = function (state, label) {
  const entry = CC.entryByLabel(state, label);
  entry.cells.forEach(function (cell) {
    CC.assignLetter(state, CC.glyphAt(state, cell[0], cell[1]), state.grid[cell[0]][cell[1]]);
  });
  return CC.commitEntry(state, entry);
};

CC.demoEarly = function () {
  const s = CC.newRound(0, 20261204);
  CC.lockReal(s, "1A");
  CC.lockReal(s, "1D");
  s.timeLeft = 76;
  CC.selectCell(s, 3, 1, false);
  return s;
};

CC.demoLate = function () {
  const s = CC.newRound(4, 20261204);
  CC.lockReal(s, "1A");
  CC.lockReal(s, "1D");
  const animals = CC.entryByLabel(s, "4A");
  animals.cells.forEach(function (cell) {
    CC.assignLetter(s, CC.glyphAt(s, cell[0], cell[1]), s.grid[cell[0]][cell[1]]);
  });
  CC.assignLetter(s, s.cipher.letterToGlyph["N"], "B");
  CC.commitEntry(s, animals);
  s.timeLeft = 14;
  CC.selectCell(s, 6, 1, false);
  return s;
};

CC.demoEnd = function () {
  const s = CC.newRound(11, 20261204);
  CC.lockReal(s, "1A");
  CC.lockReal(s, "1D");
  const receipt = CC.entryByLabel(s, "4A");
  receipt.cells.forEach(function (cell) {
    CC.assignLetter(s, CC.glyphAt(s, cell[0], cell[1]), s.grid[cell[0]][cell[1]]);
  });
  CC.assignLetter(s, s.cipher.letterToGlyph["P"], "B");
  CC.commitEntry(s, receipt);
  CC.assignLetter(s, s.cipher.letterToGlyph["P"], "P");
  CC.commitEntry(s, receipt);
  CC.lockReal(s, "4D");
  CC.lockReal(s, "7A");
  CC.lockReal(s, "7D");
  s.timeLeft = 17;
  CC.finishRound(s, true);
  return s;
};

// --- boot ---------------------------------------------------------------
CC.boot = function () {
  CC.el("demo-row").innerHTML =
    '<div class="demo-cell">' + CC.sigilSVG(1, 34) + '<div class="demo-letter"></div></div>' +
    '<div class="demo-cell">' + CC.sigilSVG(1, 34) + '<div class="demo-letter"></div></div>' +
    '<div class="demo-arrow">→</div>' +
    '<div class="demo-cell">' + CC.sigilSVG(1, 34) + '<div class="demo-letter">C</div></div>' +
    '<div class="demo-cell">' + CC.sigilSVG(1, 34) + '<div class="demo-letter">C</div></div>' +
    '<div class="demo-note">One shape hides one letter — here the Chevron is C, in every word on the grid.</div>';
  CC.renderMini(CC.demoEarly());

  CC.wireInput(function () { return CC.currentState; });

  CC.el("btn-play").addEventListener("click", function () {
    CC.startRound(0, (Math.random() * 1e9) | 0);
  });
  CC.el("btn-next").addEventListener("click", function () {
    const next = CC.currentState ? (CC.currentState.puzzleIndex + 1) % 12 : 0;
    CC.startRound(next, (Math.random() * 1e9) | 0);
  });
  CC.el("btn-review").addEventListener("click", function () {
    CC.reviewMode = true;
    CC.showScreen("play");
    CC.currentState.hintOverride = "Reviewing the finished grid. <b>Click here to return to results.</b>";
    CC.renderAll(CC.currentState);
  });
  CC.el("hint-line").addEventListener("click", function () {
    if (CC.reviewMode) {
      CC.reviewMode = false;
      CC.currentState.hintOverride = null;
      CC.showEnd(CC.currentState);
    }
  });

  const params = new URLSearchParams(location.search);
  CC.shotMode = params.get("shot");
  if (CC.shotMode === "early" || CC.shotMode === "late") {
    CC.currentState = CC.shotMode === "early" ? CC.demoEarly() : CC.demoLate();
    CC.showScreen("play");
    CC.el("read-card").classList.add("hidden");
    CC.renderAll(CC.currentState);
    if (CC.shotMode === "late") CC.showToast("WRONG COMMIT −30", false, true);
  } else if (CC.shotMode === "end") {
    CC.currentState = CC.demoEnd();
    CC.showEnd(CC.currentState);
  } else {
    CC.showScreen("howto");
  }
};

document.addEventListener("DOMContentLoaded", CC.boot);
