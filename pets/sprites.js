// @ts-check
// Pixel sprites of the pets, drawn facing right. One character is one pixel:
// "." transparent, other characters are keys of the pet's palette.

/** @typedef {"walk1" | "walk2" | "sit" | "sleep"} Pose */
/** @typedef {{ id: string, name: string, w: number, h: number, palette: Record<string, string>, frames: Record<Pose, string[]>, speed: number }} PetKind */

const catHead = [
  "..........k...k.",
  ".........kbk.kbk",
  ".........kbbbbbk",
  "k........kbebebk",
  "kk.......kbbpbbk",
  ".kk......kwbbbwk",
];
const catBody = [
  "..kkkkkkkkkbbbk.",
  "..kbbdbbdbbbbbk.",
  "..kbbdbbdbbwwk..",
  "..kbbbbbbbbwwk..",
];

/** @type {PetKind} */
const cat = {
  id: "cat",
  name: "Cat",
  w: 16,
  h: 12,
  speed: 1,
  palette: { k: "#3a2418", b: "#f0a040", d: "#c86e1e", w: "#fff4e0", e: "#1a1008", p: "#ff7c9c" },
  frames: {
    walk1: [...catHead, ...catBody, "..kb.kb..kb.kb..", "..kk.kk..kk.kk.."],
    walk2: [...catHead, ...catBody, ".kb...kbkb...kb.", ".kk...kkkk...kk."],
    sit: [
      "................",
      "................",
      "..........k...k.",
      ".........kbk.kbk",
      ".........kbbbbbk",
      ".........kbebebk",
      "k........kbbpbbk",
      "kk......kkwbbbwk",
      ".kk...kkbbbbbbk.",
      "..kk.kbbdbbdwwk.",
      "...kkbbbdbbwwwk.",
      "....kkkkkkkkkkk.",
    ],
    sleep: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "..........k...k.",
      "....kkkkkkbk.kbk",
      "..kkbbdbbdbbbbbk",
      ".kbbbbdbbdbkbkbk",
      "kbbbbbbbbbbbpbbk",
      "kkbbbbbbbbbwwwk.",
      ".kkkkkkkkkkkkkk.",
    ],
  },
};

const dogHead = [
  "..........kkkk..",
  ".........kbbbbk.",
  "........kdbbebbk",
  "........kdbbbbbbk",
  "k.......kdkbbbbnk",
  "kk.......k.kwwkk.",
];
const dogBody = [
  ".kkkkkkkkkkbbk..",
  "..kbbbwwbbbbbk..",
  "..kbbbwwbbbwwk..",
  "..kbbbbbbbbwwk..",
];

/** @type {PetKind} */
const dog = {
  id: "dog",
  name: "Dog",
  w: 17,
  h: 12,
  speed: 1.15,
  palette: { k: "#2b1a10", b: "#b9814f", d: "#6e4426", w: "#f6eadb", e: "#120a04", n: "#120a04" },
  frames: {
    walk1: [...dogHead, ...dogBody, "..kb.kb..kb.kb..", "..kk.kk..kk.kk.."],
    walk2: [...dogHead, ...dogBody, ".kb...kbkb...kb.", ".kk...kkkk...kk."],
    sit: [
      "................",
      "................",
      "..........kkkk..",
      ".........kbbbbk.",
      "........kdbbebbk",
      "........kdbbbbbbk",
      "........kdkbbbbnk",
      "k.......kbbkwwkk.",
      "kk....kkbbbbbbk..",
      ".kk.kkbbbbbwwwk..",
      "..kkbbbbbbwwwwk..",
      "...kkkkkkkkkkkk..",
    ],
    sleep: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "..........kkkk..",
      "....kkkkkkbbbbk.",
      "..kkbbbbbkdbbbbk",
      ".kbbbbwwbkdbkbbbk",
      "kbbbbbwwbkdbbbbnk",
      "kkbbbbbbbbkwwwkk.",
      ".kkkkkkkkkkkkkk..",
    ],
  },
};

/** @type {PetKind} */
const chick = {
  id: "chick",
  name: "Chick",
  w: 11,
  h: 10,
  speed: 0.8,
  palette: { k: "#5a3a08", b: "#ffd84a", d: "#f0b020", e: "#1a1008", o: "#ff8a1e" },
  frames: {
    walk1: [
      "......kkk..",
      ".....kbbbk.",
      ".....kbebkoo",
      "k....kbbbko",
      "kkkkkkbbbk.",
      "kbbbbdbbbk.",
      "kbbbdbbbbk.",
      ".kbbbbbbk..",
      "..kkokokk..",
      "....o.o....",
    ],
    walk2: [
      "......kkk..",
      ".....kbbbk.",
      ".....kbebkoo",
      "k....kbbbko",
      "kkkkkkbbbk.",
      "kbbbbdbbbk.",
      "kbbbdbbbbk.",
      ".kbbbbbbk..",
      "..kkokkok..",
      "...o...o...",
    ],
    sit: [
      "...........",
      "......kkk..",
      ".....kbbbk.",
      ".....kbebkoo",
      "k....kbbbko",
      "kkkkkkbbbk.",
      "kbbbbdbbbk.",
      "kbbbdbbbbk.",
      ".kbbbbbbk..",
      "..kkkkkk...",
    ],
    sleep: [
      "...........",
      "...........",
      "...........",
      "......kkk..",
      ".....kbbbk.",
      "k....kbbbkoo",
      "kkkkkkbbbk.",
      "kbbbbdbbbk.",
      ".kbbbdbbk..",
      "..kkkkkk...",
    ],
  },
};

/** @type {PetKind[]} */
export const KINDS = [cat, dog, chick];

/**
 * Width of the widest row of a frame set, so a pet never pokes out of its box.
 * @param {PetKind} kind
 */
export function spriteWidth(kind) {
  let w = 0;
  for (const rows of Object.values(kind.frames)) for (const r of rows) w = Math.max(w, r.length);
  return w;
}

/**
 * Height of the tallest frame.
 * @param {PetKind} kind
 */
export function spriteHeight(kind) {
  let h = 0;
  for (const rows of Object.values(kind.frames)) h = Math.max(h, rows.length);
  return h;
}
