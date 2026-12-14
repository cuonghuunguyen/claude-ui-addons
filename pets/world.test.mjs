import assert from "node:assert/strict";
import { createWorld, step, setPhase, poke, pose, resize } from "./world.js";

/** Deterministic rng. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const kinds = [{ w: 32, speed: 1 }, { w: 34, speed: 1.15 }, { w: 22, speed: 0.8 }];

// Pets stay inside the window and turn at both edges.
{
  const w = createWorld(kinds, 300, seeded(1));
  const dirs = new Set();
  for (let i = 0; i < 6000; i++) {
    step(w, 1 / 60);
    for (const p of w.pets) {
      assert.ok(p.x >= 0 && p.x <= 300 - p.w, `x ${p.x} out of range`);
      assert.ok(p.y >= 0);
      dirs.add(p.dir);
    }
  }
  assert.deepEqual([...dirs].sort(), [-1, 1]);
}

// Thinking makes them run most of the time.
{
  const w = createWorld(kinds, 2000, seeded(2));
  setPhase(w, "thinking");
  let run = 0, n = 0;
  for (let i = 0; i < 3000; i++) {
    step(w, 1 / 60);
    for (const p of w.pets) (n++, p.mode === "run" && run++);
  }
  assert.ok(run / n > 0.6, `run share ${run / n}`);
}

// Waiting: pets hop with "!".
{
  const w = createWorld(kinds, 800, seeded(3));
  setPhase(w, "waiting");
  for (const p of w.pets) assert.equal(p.mode, "hop"), assert.equal(p.bubble?.text, "!");
}

// Thinking -> idle: every pet hops with a heart, then lands.
{
  const w = createWorld(kinds, 800, seeded(4));
  setPhase(w, "thinking");
  setPhase(w, "idle");
  for (const p of w.pets) assert.equal(p.bubble?.text, "♥");
  for (let i = 0; i < 120; i++) step(w, 1 / 60);
  for (const p of w.pets) assert.equal(p.y, 0);
}

// Long idle: they fall asleep; typing wakes them.
{
  const w = createWorld(kinds, 800, seeded(5));
  for (let i = 0; i < 200 * 60; i++) step(w, 1 / 60);
  assert.ok(w.pets.every((p) => p.mode === "sleep"), w.pets.map((p) => p.mode).join());
  assert.equal(pose(w.pets[0]), "sleep");
  poke(w);
  assert.ok(w.pets.every((p) => p.mode !== "sleep"));
}

// Unknown phase counts as idle; resize clamps.
{
  const w = createWorld(kinds, 800, seeded(6));
  setPhase(w, null);
  assert.equal(w.phase, "idle");
  resize(w, 40);
  for (const p of w.pets) assert.ok(p.x <= Math.max(0, 40 - p.w));
}

console.log("world.test ok");
