// The oath seal surrounds six cut-metal pictograms. Coordinates use a 32-unit die.
const dies = [
  "M3 29 12 16 10 12 14 13 26 2 29 3 28 8 17 18 19 23 14 20 6 30Z M14 17 27 5 M4 21Q8 7 21 4L14 4Q5 7 4 21",
  "M14 30C2 28 2 15 11 9L10 17Q18 10 14 1Q23 6 22 17L26 11C33 24 22 30 18 30Q26 24 17 15Q18 20 13 22L12 19Q8 25 14 30Z",
  "M16 1 22 13 16 31 10 13Z M16 1 16 31 M10 13 16 9 22 13 16 18Z M2 9 8 13 12 25 4 17Z M30 9 24 13 20 25 28 17Z",
  "M19 1 6 18 14 16 8 31 26 10 17 13 24 1Z M26 6 29 11 24 21 28 18 22 27 M7 6 3 15 4 19",
  "M2 18Q3 5 22 4L18 1 29 5 19 12 21 8Q8 8 2 18Z M30 14Q29 27 10 28L14 31 3 27 13 20 11 24Q24 24 30 14Z M11 16 16 10 21 16 16 22Z",
  "M1 25 14 15 7 9 17 10 14 2 30 14 13 29 18 19Z M1 11 10 15 2 18 5 15Z M25 8 31 11 27 5",
];
const relics = [
  dies[0],
  "M3 29 22 5 M10 4Q20 10 28 5L29 17Q26 22 19 23L21 14 10 11Z",
  "M4 30 19 4 M7 7Q29 0 30 23Q25 11 7 11Z",
  "M3 13 7 5 13 3 16 9 19 3 25 5 29 13 24 15 23 28 9 28 8 15Z M8 15 16 19 24 15 16 26Z",
  "M4 28 10 10 8 7 16 2 24 7 22 10 28 28 16 24Z M10 10 16 14 22 10 M16 14 16 24",
  "M1 14 4 4 14 8 16 5 18 8 28 4 31 14 23 16 22 27 16 31 10 27 9 16Z M5 10 16 14 27 10 M9 19 16 22 23 19",
  ...[0, 1, 2].map(
    (i) =>
      "M7 3 21 6 18 19 29 24 28 28 5 28 9 17Z M9 11 20 14 M8 17 18 18 " +
      ["M6 24 23 26", "M8 15 1 5 8 9", "M15 26 19 20 22 27"][i],
  ),
  ...[
    "M8 9 16 1 24 9 16 13Z",
    "M12 12 11 7 17 1 16 6 21 4 21 12Z",
    "M11 8 16 1 21 8 16 16Z",
  ].map((p) => p + " M10 10 A10 10 0 1 0 22 10 M13 13 A7 7 0 1 0 19 13"),
];
let sequence = 0;
export const icon = (i: number, item = false, uid = ++sequence) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="${item ? "r" : "s"}${uid}" x2=".3" y2="1"><stop stop-color="#fffbe1"/><stop offset=".45" stop-color="currentColor"/><stop offset="1" stop-color="#130f1b"/></linearGradient></defs><path fill="url(#${item ? "r" : "s"}${uid})" stroke-width="1.05" fill-rule="evenodd" d="${(item ? relics : dies)[i]}"/></svg>`;
