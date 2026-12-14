# pets

A pixel cat, dog and duckling run back and forth along the bottom of the claude-ui window.

| Session | Pets |
| --- | --- |
| Claude works (`thinking`) | Run, mostly fast |
| Claude waits for you (`waiting`) | Hop with `!` |
| A turn ends | Hop with a heart |
| Quiet | Walk, run, sit; asleep (`z`) after 90 s |
| You type | Sleepers wake; one pet hops now and then |

Reduced motion: the pets sit still. Works with every theme.

## Install

Needs Claude UI 1.7 or newer (canvas effects).

1. `/addons` in the prompt box > **Local folder** > absolute path of this folder > **Install**.
2. Approve `ui.effect` > **Approve and enable**.

Dev loop: `claude-ui addon dev /path/to/claude-ui-addons/pets`.

## Capability

`ui.effect`: one canvas frame over the whole window (`target: "window"`). It gets the window size, the session phase (`data-phase`), input pulses (no key, no text) and the theme colours. It never sees session content. Clicks and typing go through to the app.

## Files

| File | Role |
| --- | --- |
| `addon.json` | Manifest, one effect |
| `pets.html`, `pets.js` | Effect frame: draws the sprites and bubbles |
| `sprites.js` | Pixel art, one character per pixel |
| `world.js` | Behaviour: movement, moods, bubbles (no DOM) |
| `world.test.mjs` | `node world.test.mjs` |
| `claude-ui-addon.js`, `.d.ts` | SDK, copied from claude-ui, never edited |

Check types: `npx -y -p typescript tsc -p jsconfig.json`.
