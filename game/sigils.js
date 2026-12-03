// CIPHER CROSS — the Sigil Deck: eighteen glyphs, each one closed
// silhouette drawn on a 24-unit box with a 2.2 stroke. Glyphs sit in four
// colour families; colour is decoration only and carries no cipher
// information — that is stated on the how-to screen.
window.CC = window.CC || {};
CC.SIGILS = [
  { name: "Ring",    family: "amber",  path: '<circle cx="12" cy="12" r="7"/>' },
  { name: "Chevron", family: "coral",  path: '<path d="M5 16 L12 7 L19 16"/>' },
  { name: "Stack",   family: "teal",   path: '<path d="M4 7h16 M4 12h16 M4 17h16"/>' },
  { name: "Anvil",   family: "violet", path: '<path d="M4 9h16 M9 9v3h6V9 M12 12v3 M8 20h8 M12 15v5"/>' },
  { name: "Harrow",  family: "amber",  path: '<path d="M7 4v16 M12 4v16 M17 4v16 M4 12h16"/>' },
  { name: "Sluice",  family: "coral",  path: '<path d="M8 3 L16 9 L8 15 L16 21"/>' },
  { name: "Comb",    family: "teal",   path: '<path d="M5 5h14 M5 5v10 M9.7 5v7 M14.3 5v7 M19 5v10"/>' },
  { name: "Crook",   family: "violet", path: '<path d="M9 21 V8 a3.5 3.5 0 1 1 3.5 3.5"/>' },
  { name: "Loom",    family: "amber",  path: '<path d="M5 4h14v16H5z M9.7 4v16 M14.3 4v16"/>' },
  { name: "Barb",    family: "coral",  path: '<path d="M12 4 L19 15 L12 11 L5 15 Z"/>' },
  { name: "Spire",   family: "teal",   path: '<path d="M12 3 L18 20 H6 Z"/>' },
  { name: "Wisp",    family: "violet", path: '<path d="M12 20 a8 8 0 1 1 8-8 a5.5 5.5 0 1 0-5.5 5.5 a3 3 0 1 1 3-3"/>' },
  { name: "Kiln",    family: "amber",  path: '<path d="M5 20 V12 a7 7 0 0 1 14 0 V20 M3 20h18"/>' },
  { name: "Wake",    family: "coral",  path: '<path d="M3 7 q3-3 6 0 t6 0 t6 0 M3 12 q3-3 6 0 t6 0 t6 0 M3 17 q3-3 6 0 t6 0 t6 0"/>' },
  { name: "Notch",   family: "teal",   path: '<path d="M5 5h14v14H5z M9 5l3 4 3-4"/>' },
  { name: "Tally",   family: "violet", path: '<path d="M6 5v14 M10.5 5v14 M15 5v14 M19 5v14 M5 15 L20 8"/>' },
  { name: "Nub",     family: "amber",  path: '<path d="M12 7 L17 12 L12 17 L7 12 Z"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>' },
  { name: "Scythe",  family: "teal",   path: '<path d="M7 3v18 M7 4c5-1.5 9-.5 12 3"/>' }
];
CC.FAMILY_COLORS = { amber: "#D8A657", coral: "#E2604C", teal: "#3FA796", violet: "#9A7BD0" };

// An inline SVG string for glyph i, sized in px.
CC.sigilSVG = function (i, px) {
  const s = CC.SIGILS[i];
  return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ' +
    'style="color:' + CC.FAMILY_COLORS[s.family] + '">' + s.path + "</svg>";
};

// Deterministic shuffle (mulberry32) so demo states are stable.
CC.seededShuffle = function (list, seed) {
  let a = seed >>> 0;
  const rnd = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
};

// Build the cipher for a puzzle: distinct letters sorted by frequency in
// the grid (most frequent first), glyphs dealt from a seeded shuffle of
// the deck. Returns { letterToGlyph: {}, glyphToLetter: {} }.
CC.buildCipher = function (puzzle, seed) {
  const grid = CC.solutionGrid(puzzle);
  const freq = {};
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    const ch = grid[r][c];
    if (ch) freq[ch] = (freq[ch] || 0) + 1;
  }
  const letters = Object.keys(freq).sort(function (a, b) {
    return freq[b] - freq[a] || (a < b ? -1 : 1);
  });
  const deck = CC.seededShuffle(CC.SIGILS.map(function (_, i) { return i; }), seed);
  const letterToGlyph = {}, glyphToLetter = {};
  letters.forEach(function (ch, i) {
    letterToGlyph[ch] = deck[i];
    glyphToLetter[deck[i]] = ch;
  });
  return { letterToGlyph: letterToGlyph, glyphToLetter: glyphToLetter, letters: letters };
};
