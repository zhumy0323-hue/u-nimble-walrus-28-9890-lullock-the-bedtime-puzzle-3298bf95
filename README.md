# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zhumy0323-hue/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zhumy0323-hue/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a calm bedtime puzzle for desktop Chrome. One session, one puzzle:
three slow rings under a crescent moon. Drag a ring — or pick one with keys
1, 2, 3 and turn it with the arrow keys — until each ring's diamond rests at
the moon's marker. As the rings settle, the scene gradually dims and the soft
night hum quietly fades. When all three rings are home, the session closes on
a short breathing cue: three slow breaths, in for four seconds, out for six.
Then goodnight. No score, no timer, no fail state, no fast action — the whole
point is winding down.

## How to run it

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or, from this directory:

```sh
python3 -m http.server 8080 --directory game
```

No install, no build step, no network: every file the page loads lives under
`game/`, and the night hum is made with the Web Audio API.

## Files

- `game/index.html` — the page; `game/styles.css` — the night palette.
- `game/src/main.js` — the session: phases, input, the slow loop.
- `game/src/puzzle.js` — the three rings: turning, easing, settling.
- `game/src/render.js` — drawing the sky, the rings, the breathing circle.
- `game/src/sound.js` — the soft pad and wind, made with Web Audio.
- `game/src/breath.js` — the closing breathing cue.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` (`MAKEFUN_OUTPUT_DIR` stands
  in for `/output` outside the grader).
- `screenshots/` — real renders of the app: the puzzle near its start, the
  scene dimmed later, the breathing cue, and goodnight.
