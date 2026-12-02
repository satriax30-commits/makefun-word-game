# ECHO CHAIN — The Word Chain Game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/satriax30-commits/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/satriax30-commits/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Every word must start with the **last letter** of the word before it:
APPLE → ELEPHANT → TIGER → ROSE → EAGLE → EGG…

The twist: each round has a **Key Letter**. Any word containing it scores
**double** and fills the **Echo meter** — fill it (3 key words) for a
**+25 Echo bonus**, and the Key Letter **rotates** to a new letter, so the
twist changes mid-round. And if the chain ends on **J, Q, X or Z**, the
**WILD LETTER** rule lets you play any valid word you have not used yet to
reset the chain — nobody gets stuck on FOX or QUIZ. Longer words score
more, and a streak of good words adds a streak bonus. You have **3 lives**
and **90 seconds**: a word that is too short, not in the dictionary, breaks
the chain, or repeats a word costs 1 life. Clear rules, readable feedback
on every guess, and a full round from the how-to-play screen to the end
screen.

## How to run

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no build step, no network — plain static files under `game/`.
Keyboard: type letters, **Enter** to submit. Mouse: click **SUBMIT** or
**PLAY**. Deterministic screenshot states: `?shot=start|play|end&seed=1`.

## Files

- `game/index.html` — the page, layout and styling
- `game/src/words.js` — the game's own English word list (~2,200 words) + validation
- `game/src/chain.js` — chain rules, scoring, lives, timer, Key Letter, Echo meter
- `game/src/render.js` — paints the start, play and end screens
- `game/src/input.js` — keyboard and mouse wiring
- `game/src/shots.js` — deterministic `?shot=` scenes (real rules, fixed seed)
- `game/src/main.js` — boot, round clock and submit flow
- `main.ts` — hands `game/` + `screenshots/` in as `dossier.json`
- `screenshots/` — real renders of the game in headless Chrome
