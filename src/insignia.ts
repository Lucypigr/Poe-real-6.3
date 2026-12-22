import { typesOf, rank, type Item } from "./arsenal";
// Hand-cut silhouettes in a 64-unit cartouche.
const forms = [
  "M32 3L38 12 35 41 49 38 46 45 35 46 35 56 38 59 32 62 26 59 29 56 29 46 18 45 15 38 29 41 26 12Z",
  "M28 5H36V12Q48 17 54 8Q65 27 47 37L46 29 35 25V59H29V25L16 29 17 37Q1 28 10 8Q16 18 28 12Z",
  "M13 4H20V10Q58 5 59 43Q49 22 20 23V61H13V23L6 18Z",
  "M32 1L42 16 38 33 43 39 55 32 50 43 35 45 36 58 32 62 28 58 29 45 14 43 9 32 21 39 26 33 22 16Z",
  "M29 4H35V10H48L52 6 57 11V30L51 34 48 29H35V60H29V29H16L13 34 7 30V11L12 6 16 10H29Z",
  "M46 6Q23 22 39 34L49 29 46 41 35 42 35 53 39 58 32 62 25 58 29 53 29 42 18 41 15 29 25 34Q11 16 46 6Z",
  "M12 2Q42 9 44 27L51 32 44 37Q42 55 12 62Q31 50 35 35L28 32 35 29Q31 14 12 2M12 4H14V60H12ZM5 31H51V27L61 32 51 37V33H5Z",
  "M15 3L30 18 32 5 35 18 49 3 44 24 35 29V61H29V29L20 24Z",
  "M32 3L42 14 35 22 49 15 41 29 35 32 34 57 32 61 30 57 29 32 23 29 15 15 29 22 22 14Z",
  "M6 12L22 5Q32 24 42 5L58 12 55 28 46 25 43 47 32 59 21 47 18 25 9 28Z",
  "M17 6L48 11 43 17 47 51 35 58H5Q3 49 21 43L25 32Z",
  "M22 25A21 21 0 1 0 42 25L48 13 32 3 16 13ZM32 31A12 12 0 1 0 33 31Z",
  "M8 3L21 15 32 4 43 15 56 3 51 31 47 51 36 59 40 35 46 28 35 31 32 51 29 31 18 28 24 35 28 59 17 51 13 31Z",
  "M13 5L22 9 21 26 26 25 27 4 34 7 33 25 38 23 40 6 46 10 45 28 55 20 57 29 44 45 49 57 14 60 18 43 10 29Z",
  "M32 3Q44 14 56 10L51 39Q44 53 32 61Q20 53 13 39L8 10Q20 14 32 3Z",
  "M4 17L20 21 32 10 44 21 60 17V43L44 40 32 54 20 40 4 43Z",
  "M5 4Q32 62 59 4L55 25 42 36 46 45 32 61 18 45 22 36 9 25Z",
  "M5 8L32 15 59 8V51L32 58 5 51Z",
];
let seq = 0;
export function crest(i: Item) {
  const grad = "arm" + ++seq;
  const k = typesOf[i.base],
    n = rank(i.base),
    u = i.unique;
  const tone =
    u == null
      ? ["#a3c8de", "#d28c60", "#9ddaba", "#d4adff"][n]
      : [
          "#ffc14a",
          "#fd6e76",
          "#70dedb",
          "#b49afb",
          "#90e4ff",
          "#ff7435",
          "#9acf56",
          "#e82f58",
          "#6be5cf",
          "#e4bda0",
          "#e473ba",
          "#ffedbd",
        ][u >> 1];
  const cut = slotArt(k) ? "rotate(32 32 32)" : "";
  const runes = Array.from(
    { length: ((u ?? n) % 6) + 3 },
    (_, j) =>
      '<path transform="rotate(' +
      (360 * j) / (((u ?? n) % 6) + 3) +
      ' 32 32)" d="M29 8L32 2 35 8 32 13Z"/>',
  ).join("");
  return (
    '<svg viewBox="0 0 64 64" aria-hidden="true" fill="' +
    tone +
    '"><defs><linearGradient id="' +
    grad +
    '" x2="0.4" y2="1"><stop stop-color="#fff8cf"/><stop offset=".42" stop-color="' +
    tone +
    '"/><stop offset=".8" stop-color="#302132"/><stop offset="1" stop-color="' +
    tone +
    '"/></linearGradient></defs>' +
    (u == null
      ? ""
      : '<g opacity=".85">' +
        runes +
        '<circle cx="32" cy="32" r="' +
        (u % 2 ? 26 : 22) +
        '" fill="none" stroke="currentColor" /></g>') +
    '<g transform="' +
    cut +
    '"><path fill="url(#' +
    grad +
    ')" fill-rule="evenodd" stroke="#ffe3ad" stroke-width="1.4" d="' +
    forms[k] +
    "M" +
    (19 + n * 4) +
    ' 42l3 3 -3 3 -3 -3Z"/><path d="M32 8L32 56 28 44Z" fill="#201c29" opacity=".7"/><path d="M32 22L42 32 32 42 22 32Z" fill="#302533" stroke="#ffdc88"/><path d="M32 25L37 32 32 39 27 32Z"/>' +
    Array.from(
      { length: n + 1 },
      (_, j) =>
        '<path d="M' +
        (21 + j * 5) +
        ' 47l3 3 -3 3 -3 -3Z" fill="#fff3ce" stroke="#533420"/>',
    ).join("") +
    "</g></svg>"
  );
}
function slotArt(f: number) {
  return f < 9 && f !== 6;
}
