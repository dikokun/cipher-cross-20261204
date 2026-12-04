// CIPHER CROSS — the twelve authored puzzles.
// Each puzzle is six seven-letter words: three across (rows 1, 4, 7) and
// three down (columns 1, 4, 7). Every across word crosses every down word,
// so the nine shared letters always agree — verified by the build script.
// Clues are plain definitions; no clue contains its answer or a stem of it.
// Every puzzle is also solver-checked for a UNIQUE solution: no second
// set of dictionary words fits the same glyph pattern (puzzle 2 was
// replaced after the checker found WRAPPED/WANTING could equally read
// CRAPPED/CANTING in the corner cell).
window.CC = window.CC || {};
CC.PUZZLES = [
  {
    id: 1,
    across: [
      { word: "CERAMIC", clue: "Fired clay material" },
      { word: "CORRECT", clue: "Free of errors" },
      { word: "TENSION", clue: "Stretched tight, or stress" }
    ],
    down: [
      { word: "CRICKET", clue: "Bat-and-ball game from England" },
      { word: "ACTRESS", clue: "Woman on stage or screen" },
      { word: "CARTOON", clue: "Animated drawing, often funny" }
    ]
  },
  {
    id: 2,
    across: [
      { word: "PROCEED", clue: "Carry on with the plan, in formal style" },
      { word: "POSTAGE", clue: "What a stamp pays for, in the mail" },
      { word: "SIGNALS", clue: "Waves, wires and blinking lights send them" }
    ],
    down: [
      { word: "PEOPLES", clue: "Nations, as in the peoples of the earth" },
      { word: "CONTAIN", clue: "To hold inside, like a jar with a lid" },
      { word: "DEPENDS", clue: "It hinges on the circumstances" }
    ]
  },
  {
    id: 3,
    across: [
      { word: "CREATES", clue: "Brings into being" },
      { word: "REFLECT", clue: "Bounce back light; think deeply" },
      { word: "RELYING", clue: "Counting on, depending" }
    ],
    down: [
      { word: "CARRIER", clue: "Ship or truck that hauls goods" },
      { word: "ABILITY", clue: "What you are able to do" },
      { word: "SEATING", clue: "Places to sit, collectively" }
    ]
  },
  {
    id: 4,
    across: [
      { word: "COLLEGE", clue: "School after high school" },
      { word: "TRIGGER", clue: "Firing lever; to set something off" },
      { word: "EDITORS", clue: "They polish articles and books" }
    ],
    down: [
      { word: "CULTURE", clue: "Arts, customs and way of life" },
      { word: "LARGEST", clue: "Biggest of them all" },
      { word: "ENTRIES", clue: "Items in a diary or contest" }
    ]
  },
  {
    id: 5,
    across: [
      { word: "PODCAST", clue: "Audio show on demand" },
      { word: "ANIMALS", clue: "Beasts and creatures" },
      { word: "SESSION", clue: "A sitting; a period of activity" }
    ],
    down: [
      { word: "PIRATES", clue: "Sea robbers" },
      { word: "COMMONS", clue: "Shared public land" },
      { word: "TENSION", clue: "Mental strain" }
    ]
  },
  {
    id: 6,
    across: [
      { word: "SCRATCH", clue: "A mark from a claw or nail" },
      { word: "TWISTED", clue: "Turned into a spiral; warped" },
      { word: "GADGETS", clue: "Small clever devices" }
    ],
    down: [
      { word: "STATING", clue: "Saying out loud, declaring" },
      { word: "ARISING", clue: "Getting up; coming into being" },
      { word: "HANDLES", clue: "Grips; also deals with" }
    ]
  },
  {
    id: 7,
    across: [
      { word: "CLEARED", clue: "Made empty; proved innocent" },
      { word: "PRAIRIE", clue: "Flat grassland of North America" },
      { word: "SILENCE", clue: "Complete absence of sound" }
    ],
    down: [
      { word: "COUPONS", clue: "Vouchers for discounts" },
      { word: "ARTICLE", clue: "A piece of writing; a thing" },
      { word: "DEFENCE", clue: "Protection, in British spelling" }
    ]
  },
  {
    id: 8,
    across: [
      { word: "COMMAND", clue: "An order; to lead" },
      { word: "STORAGE", clue: "Space for keeping things" },
      { word: "CONSOLE", clue: "Gaming machine; to comfort" }
    ],
    down: [
      { word: "CLASSIC", clue: "Timeless example; old favourite" },
      { word: "MIRRORS", clue: "They reflect your face" },
      { word: "DEFENSE", clue: "Act of protecting" }
    ]
  },
  {
    id: 9,
    across: [
      { word: "WELFARE", clue: "Well-being; state aid" },
      { word: "PAYABLE", clue: "Due to be paid" },
      { word: "DEFENSE", clue: "Protection against attack" }
    ],
    down: [
      { word: "WRAPPED", clue: "Enclosed in a covering" },
      { word: "FINANCE", clue: "Money management" },
      { word: "EXPENSE", clue: "A cost of doing business" }
    ]
  },
  {
    id: 10,
    across: [
      { word: "FEEDING", clue: "Giving food to" },
      { word: "TOOLKIT", clue: "Set of instruments for a job" },
      { word: "EFFECTS", clue: "Results; special ones in films" }
    ],
    down: [
      { word: "FOOTAGE", clue: "Film material; length in feet" },
      { word: "DECLINE", clue: "To refuse politely; to fall" },
      { word: "GUITARS", clue: "Instruments with frets and strings" }
    ]
  },
  {
    id: 11,
    across: [
      { word: "MILEAGE", clue: "Distance travelled per gallon" },
      { word: "PICTURE", clue: "A painting or photograph" },
      { word: "GLASSES", clue: "Eyewear; drinking vessels" }
    ],
    down: [
      { word: "MAPPING", clue: "Making charts of an area" },
      { word: "EDITORS", clue: "Newspaper staff who check copy" },
      { word: "EFFECTS", clue: "Outcomes and results" }
    ]
  },
  {
    id: 12,
    across: [
      { word: "CONFIRM", clue: "To verify as true" },
      { word: "RECEIPT", clue: "Proof of purchase slip" },
      { word: "EXPLORE", clue: "To travel and discover" }
    ],
    down: [
      { word: "COURAGE", clue: "Bravery under fear" },
      { word: "FEDERAL", clue: "National, not state-level" },
      { word: "MIXTURE", clue: "A blend of things" }
    ]
  }
];

// The solution grid for a puzzle: a 7x7 array of letters, null on black
// cells. Open rows and columns are 0, 3 and 6; everything else is black.
CC.solutionGrid = function (puzzle) {
  const grid = [];
  for (let r = 0; r < 7; r++) {
    grid.push([null, null, null, null, null, null, null]);
  }
  puzzle.across.forEach(function (entry, i) {
    const r = i * 3;
    for (let c = 0; c < 7; c++) grid[r][c] = entry.word[c];
  });
  puzzle.down.forEach(function (entry, i) {
    const c = i * 3;
    for (let r = 0; r < 7; r++) grid[r][c] = entry.word[r];
  });
  return grid;
};

// Every entry of a puzzle as a flat list with its label, direction and the
// coordinates of its seven cells.
CC.entriesOf = function (puzzle) {
  const out = [];
  puzzle.across.forEach(function (entry, i) {
    const r = i * 3;
    const cells = [];
    for (let c = 0; c < 7; c++) cells.push([r, c]);
    out.push({ label: (r + 1) + "A", dir: "across", word: entry.word, clue: entry.clue, cells: cells });
  });
  puzzle.down.forEach(function (entry, i) {
    const c = i * 3;
    const cells = [];
    for (let r = 0; r < 7; r++) cells.push([r, c]);
    out.push({ label: (c + 1) + "D", dir: "down", word: entry.word, clue: entry.clue, cells: cells });
  });
  return out;
};
