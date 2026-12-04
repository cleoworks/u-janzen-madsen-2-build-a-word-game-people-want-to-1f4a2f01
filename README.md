[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cleoworks/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/cleoworks/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# MEANING LADDER — climb by meaning, not letters

A word game for the [make.fun bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) **"Build a Word Game People Want to Play"**
(`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`, $100, Top 10).

## The game

Five rounds, eight links each — forty links in all, three lives. Every step
shows one big word and four option cards. Pick the word **closest in
meaning** to the big word:

- **Strong link** (synonym) — **+10**
- **Weak link** (related, but not the strongest) — **+3**
- **Unrelated** — **−1 life**
- **★ FLIP** (the antonym, steps 3 and 6 of every round) — **+25 "PERFECT LINK!"**

A streak of consecutive strong links and FLIPs adds **+2** per pick.
Reaching the round's target word adds **+20**. The perfect game scores
**728**; rank is Genius at 70%+, Wordsmith at 40%+, Beginner below that.
Every pick explains itself in one line ("HOT is the OPPOSITE of
FREEZING"), so a wrong pick still teaches.

## How to play

Click a card or press **1–4**. **P** pauses, **M** mutes, **R** plays again
after the results screen, **Enter** starts. No network, no account, no
files beyond this folder — the game is plain static files.

## Run it locally

```sh
node serve.ts        # then open http://localhost:8080
```

Screenshots are staged by `?shot=start|play|end&seed=7` (see `shots.json`);
the first screenshot by name is the cover. The entry is handed in by
`main.ts` (Node 22, standard library only), which copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Files

| File | Job |
|---|---|
| `game/index.html` | Canvas page, module script |
| `game/src/config.js` | Every number: rounds, lives, scoring, palette |
| `game/src/words.js` | The 5 curated 9-word chains + weak links + distractors |
| `game/src/meaning.js` | Link kinds, reason lines, scoring, ranks |
| `game/src/game.js` | State machine: title → play → pause → results |
| `game/src/render.js` | Canvas drawing (title, play, pause, results) |
| `game/src/input.js` | Keyboard + mouse |
| `game/src/audio.js` | WebAudio synth, no files |
| `game/src/shots.js` | `?shot=` staging + autopilot |
| `game/src/main.js` | Loop, `window.__shotReady`, `window.__game` |
| `game/src/random.js` | Seeded RNG (mulberry32) |
| `main.ts`, `serve.ts`, `shots.json`, `vendor/makefun-game.ts` | Kit-provided hand-in boilerplate |

All game code and all word chains were written from scratch for this
entry. The concept owes a nod to Wordle's colour feedback, NYT Spelling
Bee's big-find rank, and Lewis Carroll's word ladder (1879, public
domain) — concepts only; no code, art, music, or word list was copied
from any of them or from any other entry.
