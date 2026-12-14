// @ts-check
// Behaviour of the pets, without DOM or bridge: positions, moods and bubbles.
// Units: x in CSS px (left edge of the sprite box), time in seconds.

/** @typedef {"walk" | "run" | "sit" | "sleep" | "hop"} Mode */
/** @typedef {"thinking" | "waiting" | "idle"} Phase */
/** @typedef {{ text: string, ttl: number }} Bubble */
/**
 * @typedef {object} Pet
 * @property {number} kind   index into KINDS
 * @property {number} x
 * @property {1 | -1} dir    1 = facing right
 * @property {number} w      sprite box width in CSS px
 * @property {number} speed  kind speed factor
 * @property {Mode} mode
 * @property {number} timer  seconds left in the current mode
 * @property {number} y      height above the ground (hop)
 * @property {number} vy
 * @property {number} anim   walk cycle clock
 * @property {Bubble | null} bubble
 */
/** @typedef {{ pets: Pet[], phase: Phase, idleFor: number, width: number, rng: () => number }} World */

const GRAVITY = 900;
const HOP_V = 260;
const SLEEP_AFTER = 90;

/**
 * @param {{ w: number, speed: number }[]} kinds  one entry per pet
 * @param {number} width
 * @param {() => number} [rng]
 * @returns {World}
 */
export function createWorld(kinds, width, rng = Math.random) {
  const pets = kinds.map((k, i) => ({
    kind: i,
    x: rng() * Math.max(0, width - k.w),
    dir: /** @type {1 | -1} */ (rng() < 0.5 ? 1 : -1),
    w: k.w,
    speed: k.speed,
    mode: /** @type {Mode} */ ("walk"),
    timer: 2 + rng() * 4,
    y: 0,
    vy: 0,
    anim: rng(),
    bubble: null,
  }));
  return { pets, phase: "idle", idleFor: 0, width, rng };
}

/** @param {World} world @param {number} width */
export function resize(world, width) {
  world.width = width;
  for (const p of world.pets) p.x = clamp(p.x, 0, Math.max(0, width - p.w));
}

/**
 * Pick the next mode of a pet from the session phase.
 * @param {World} world @param {Pet} p
 */
function choose(world, p) {
  const r = world.rng();
  if (world.phase === "thinking") {
    setMode(p, r < 0.8 ? "run" : "walk", 1.5 + world.rng() * 3);
  } else if (world.phase === "waiting") {
    setMode(p, "sit", 1 + world.rng() * 2);
  } else if (world.idleFor > SLEEP_AFTER) {
    setMode(p, "sleep", 10 + world.rng() * 20);
  } else if (r < 0.6) {
    setMode(p, "walk", 2 + world.rng() * 5);
  } else if (r < 0.8) {
    setMode(p, "run", 1 + world.rng() * 2);
  } else {
    setMode(p, "sit", 2 + world.rng() * 4);
  }
  if (p.mode === "walk" || p.mode === "run") {
    if (world.rng() < 0.35) p.dir = p.dir === 1 ? -1 : 1;
  }
}

/** @param {Pet} p @param {Mode} mode @param {number} t */
function setMode(p, mode, t) {
  p.mode = mode;
  p.timer = t;
}

/** Ground speed in px/s. @param {Pet} p */
export function velocity(p) {
  const base = p.mode === "run" ? 95 : p.mode === "walk" ? 38 : p.mode === "hop" ? 30 : 0;
  return base * p.speed;
}

/**
 * Advance the world by `dt` seconds.
 * @param {World} world @param {number} dt
 */
export function step(world, dt) {
  if (world.phase === "idle") world.idleFor += dt;
  for (const p of world.pets) {
    if (p.bubble && (p.bubble.ttl -= dt) <= 0) p.bubble = null;
    if (p.mode === "hop") {
      p.vy -= GRAVITY * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.timer = 0;
      }
    } else {
      p.timer -= dt;
    }
    const v = velocity(p);
    p.anim += dt * (v / 14);
    p.x += p.dir * v * dt;
    const max = Math.max(0, world.width - p.w);
    if (p.x <= 0) (p.x = 0), (p.dir = 1);
    else if (p.x >= max) (p.x = max), (p.dir = -1);
    if (p.mode === "sleep" && world.rng() < dt * 0.4) p.bubble = { text: "z", ttl: 1.2 };
    if (p.timer <= 0) {
      if (world.phase === "waiting") hop(p, "!");
      else choose(world, p);
    }
  }
}

/**
 * Start a hop with an optional bubble.
 * @param {Pet} p @param {string} [text]
 */
export function hop(p, text) {
  p.mode = "hop";
  p.vy = HOP_V;
  p.y = Math.max(p.y, 0.01);
  p.timer = 1;
  if (text) p.bubble = { text, ttl: 1.4 };
}

/**
 * The session phase changed. Thinking → idle is a finished turn: every pet hops with a heart.
 * @param {World} world @param {string | null | undefined} raw
 */
export function setPhase(world, raw) {
  /** @type {Phase} */
  const phase = raw === "thinking" || raw === "waiting" ? raw : "idle";
  const prev = world.phase;
  if (phase === prev) return;
  world.phase = phase;
  world.idleFor = 0;
  for (const p of world.pets) {
    if (prev === "thinking" && phase === "idle") hop(p, "♥");
    else if (phase === "waiting") hop(p, "!");
    else choose(world, p);
  }
}

/**
 * Typing in the app: wakes the pets and makes one hop now and then.
 * @param {World} world
 */
export function poke(world) {
  world.idleFor = 0;
  for (const p of world.pets) if (p.mode === "sleep") choose(world, p);
  if (world.rng() < 0.15) {
    const p = world.pets[Math.floor(world.rng() * world.pets.length)];
    if (p && p.mode !== "hop") hop(p);
  }
}

/**
 * Pose to draw for a pet.
 * @param {Pet} p @returns {import("./sprites.js").Pose}
 */
export function pose(p) {
  if (p.mode === "sleep") return "sleep";
  if (p.mode === "sit") return "sit";
  if (p.mode === "hop") return "walk2";
  return Math.floor(p.anim) % 2 === 0 ? "walk1" : "walk2";
}

/** @param {number} v @param {number} lo @param {number} hi */
function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}
