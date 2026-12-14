// @ts-check
// Canvas effect over the whole window: the pets run back and forth along the bottom edge.
import { defineEffect } from "./claude-ui-addon.js";
import { KINDS, spriteWidth, spriteHeight } from "./sprites.js";
import { createWorld, step, setPhase, poke, pose, resize } from "./world.js";

const SCALE = 2;
const GROUND = 3; // px between the feet and the bottom of the window

/** @typedef {import("./sprites.js").Pose} Pose */
/** One pre-drawn bitmap per kind, pose and direction. */
const sprites = KINDS.map((kind) => {
  const w = spriteWidth(kind);
  const h = spriteHeight(kind);
  /** @type {Record<string, HTMLCanvasElement>} */
  const out = {};
  for (const [name, rows] of Object.entries(kind.frames)) {
    for (const dir of [1, -1]) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d"));
      const top = h - rows.length; // frames sit on the same ground line
      rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          const col = kind.palette[ch];
          if (!col) return;
          g.fillStyle = col;
          g.fillRect(dir === 1 ? x : w - 1 - x, top + y, 1, 1);
        });
      });
      out[`${name}:${dir}`] = c;
    }
  }
  return { w: w * SCALE, h: h * SCALE, out };
});

const world = createWorld(
  KINDS.map((k, i) => ({ w: sprites[i].w, speed: k.speed })),
  800,
);

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} cx  centre x
 * @param {number} bottom
 * @param {import("./claude-ui-addon.js").EffectColors} colors
 */
function bubble(ctx, text, cx, bottom, colors) {
  ctx.font = "bold 12px system-ui, sans-serif";
  const tw = ctx.measureText(text).width;
  const w = Math.max(16, tw + 10);
  const h = 16;
  const x = Math.round(cx - w / 2);
  const y = Math.round(bottom - h);
  ctx.fillStyle = colors.card;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, w, h, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = text === "♥" ? "#ff4f7a" : colors.fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2 + 0.5, y + h / 2 + 1);
}

defineEffect({
  init(fx) {
    resize(world, fx.width);
    setPhase(world, fx.state.attrs["data-phase"]);
    if (!fx.motion) for (const p of world.pets) (p.mode = "sit"), (p.timer = Infinity);
  },
  rect(fx) {
    resize(world, fx.width);
  },
  state(state) {
    setPhase(world, state.attrs["data-phase"]);
  },
  pulse(name) {
    if (name === "input") poke(world);
  },
  frame(ctx, fx) {
    if (fx.motion) step(world, fx.dt);
    ctx.imageSmoothingEnabled = false;
    const ground = fx.height - GROUND;
    // Sleepers behind, the rest in a stable order, so overlaps do not flicker.
    const order = [...world.pets].sort((a, b) => Number(b.mode === "sleep") - Number(a.mode === "sleep"));
    for (const p of order) {
      const s = sprites[p.kind];
      const img = s.out[`${pose(p)}:${p.dir}`];
      const x = Math.round(p.x * fx.dpr) / fx.dpr;
      const y = Math.round((ground - s.h - p.y) * fx.dpr) / fx.dpr;
      ctx.drawImage(img, x, y, s.w, s.h);
      if (p.bubble) bubble(ctx, p.bubble.text, x + s.w / 2, y - 3, fx.colors);
    }
  },
});
