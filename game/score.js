// CIPHER CROSS — scoring. Points land only on committed moves:
//   +10 per cell the first time a clean commit covers it (330 max)
//   +60 for an entry committed clean on its first attempt (360 max)
//   -30 per wrong commit
//   +250 for a round with zero wrong commits (paid at the end)
//   +4 per whole second left when the grid is solved (356 max)
// A perfect round is 330 + 360 + 250 + 356 = 1,296.
window.CC = window.CC || {};

// Commit the active entry. Returns a result object describing what
// happened so the caller can toast, shake and finish as needed.
CC.commitEntry = function (state, entry) {
  if (state.locked[entry.label]) return { kind: "locked" };
  const missing = entry.cells.some(function (cell) {
    return !state.assign[CC.glyphAt(state, cell[0], cell[1])];
  });
  if (missing) return { kind: "incomplete" };

  state.attempts[entry.label] = (state.attempts[entry.label] || 0) + 1;
  const wrong = entry.cells.filter(function (cell) {
    return state.assign[CC.glyphAt(state, cell[0], cell[1])] !== state.grid[cell[0]][cell[1]];
  });

  if (wrong.length > 0) {
    state.wrongCommits += 1;
    state.penaltyScore -= 30;
    wrong.forEach(function (cell) { state.slashed[CC.key(cell[0], cell[1])] = true; });
    return { kind: "wrong", points: -30 };
  }

  state.locked[entry.label] = true;
  let gained = 0;
  entry.cells.forEach(function (cell) {
    const k = CC.key(cell[0], cell[1]);
    if (!state.paid[k]) { state.paid[k] = true; state.cellsScore += 10; gained += 10; }
    delete state.slashed[k];
  });
  if (state.attempts[entry.label] === 1) {
    state.bonusScore += 60;
    state.cleanCommits += 1;
    gained += 60;
  }
  return { kind: "clean", points: gained };
};

CC.runningScore = function (state) {
  return state.cellsScore + state.bonusScore + state.penaltyScore;
};

// Close the round and build the results ledger.
CC.finishRound = function (state, solved) {
  state.over = true;
  state.solved = solved;
  const timeBonus = solved ? Math.floor(state.timeLeft) * 4 : 0;
  const noMistake = solved && state.wrongCommits === 0 ? 250 : 0;
  const total = state.cellsScore + state.bonusScore + state.penaltyScore + timeBonus + noMistake;
  state.endInfo = {
    solved: solved,
    rows: [
      { label: "Cells cracked", value: state.cellsScore },
      { label: "Clean commits (" + state.cleanCommits + " × 60)", value: state.bonusScore },
      { label: "No-mistake bonus", value: noMistake },
      { label: "Wrong commits (" + state.wrongCommits + " × −30)", value: state.penaltyScore, neg: state.penaltyScore < 0 },
      { label: solved ? "Time left (" + Math.floor(state.timeLeft) + "s × 4)" : "Time bonus", value: timeBonus }
    ],
    total: total,
    grade: CC.grade(total)
  };
  return state.endInfo;
};

CC.grade = function (total) {
  if (total >= 1050) return "S";
  if (total >= 850) return "A";
  if (total >= 600) return "B";
  return "C";
};
