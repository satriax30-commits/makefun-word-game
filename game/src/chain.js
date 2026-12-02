// chain.js — ECHO CHAIN core rules: the letter chain, scoring, lives, timer,
// the Key Letter twist and the Echo meter. Pure logic, no DOM here, so the
// rules can be tested on their own. All randomness comes from a seeded PRNG.
import { isValidWord } from "./words.js";

export const ROUND_SECONDS = 90;
export const MAX_LIVES = 3;
export const ECHO_TARGET = 3;
export const ECHO_BONUS = 25;

/** Small deterministic PRNG (mulberry32) so a seed always deals the same round. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The letters a Key Letter can be: common, chain-friendly letters. */
export const KEY_LETTERS = ["E", "A", "R", "T", "N", "S", "L", "O"];

/**
 * WILD LETTERS: chain-ending letters almost no word starts with. When the
 * chain ends on one of these, the next player is stuck — so any valid,
 * unused word may be played as a WILD rescue that resets the chain.
 * A fixed rule, never random: the same ending always allows the rescue.
 */
export const WILD_LETTERS = ["J", "Q", "X", "Z"];
export function isWildLetter(letter) {
  return WILD_LETTERS.includes(String(letter || "").toUpperCase());
}

/** Pick the round's Key Letter from a seed: a common, chain-friendly letter. */
export function pickKeyLetter(seed) {
  return KEY_LETTERS[Math.floor(seededRandom(seed)() * KEY_LETTERS.length)];
}

/**
 * Rotate the Key Letter to a new one from the same set, different from the
 * current one. Drawn from the seeded PRNG keyed on (seed, rotation count),
 * so the same round always rotates to the same letters in the same order.
 * Called when the Echo meter fills: the twist moves mid-round and the
 * player has to adapt to a new letter.
 */
export function rotateKeyLetter(state) {
  const rng = seededRandom(state.seed * 7919 + state.keyRotations * 131 + 17);
  let next = KEY_LETTERS[Math.floor(rng() * KEY_LETTERS.length)];
  let guard = 0;
  while (next === state.keyLetter && guard < 8) {
    next = KEY_LETTERS[Math.floor(rng() * KEY_LETTERS.length)];
    guard += 1;
  }
  if (next === state.keyLetter) {
    next = KEY_LETTERS[(KEY_LETTERS.indexOf(state.keyLetter) + 1) % KEY_LETTERS.length];
  }
  state.keyLetter = next;
  state.keyRotations += 1;
  return next;
}

/** One fresh round of state. `seed` fixes the Key Letter; `keyLetter` overrides it. */
export function newRound(seed = 1, keyLetter = null) {
  return {
    seed,
    keyLetter: keyLetter || pickKeyLetter(seed),
    chain: [],            // [{ word, points, key }]
    used: new Set(),
    score: 0,
    lives: MAX_LIVES,
    timeLeft: ROUND_SECONDS,
    streak: 0,
    bestWord: null,       // { word, points }
    echo: 0,              // key words banked toward the Echo bonus
    echoBonuses: 0,
    keyRotations: 0,      // times the Key Letter rotated after an Echo bonus
    wildRescues: 0,       // words played as a WILD rescue off J/Q/X/Z
    status: "playing",    // playing | over
    endReason: null,      // "time" | "lives"
    lastFeedback: { kind: "info", text: "Type your first word and press ENTER." },
  };
}

/** The letter the next word must start with, or null for the first word. */
export function requiredLetter(state) {
  if (state.chain.length === 0) return null;
  return state.chain[state.chain.length - 1].word.slice(-1).toUpperCase();
}

/** Score for a word: length points + streak bonus, doubled on a Key Letter word. */
export function scoreWord(word, streak, isKey) {
  const base = word.length * 10 + Math.max(0, streak) * 5;
  return isKey ? base * 2 : base;
}

/**
 * Validate and apply one guess. Returns { ok, reason?, points? } and mutates
 * the round state: a good word grows the chain and the score; a bad word
 * costs one life and resets the streak. Never throws on bad input.
 */
export function submitWord(state, rawWord) {
  if (state.status !== "playing") return { ok: false, reason: "The round is over." };
  const word = String(rawWord || "").trim().toLowerCase();

  const reject = (reason) => {
    state.lives -= 1;
    state.streak = 0;
    if (state.lives <= 0) {
      state.status = "over";
      state.endReason = "lives";
    }
    state.lastFeedback = { kind: "bad", text: reason };
    return { ok: false, reason };
  };

  if (word.length < 3) return reject(`"${word.toUpperCase() || "…"}" is too short — words need at least 3 letters. −1 life.`);
  if (!/^[a-z]+$/.test(word)) return reject(`"${word.toUpperCase()}" has non-letters in it. Use letters only. −1 life.`);
  const need = requiredLetter(state);
  // WILD LETTER rescue: the chain ended on J, Q, X or Z, letters almost no
  // word starts with — so ANY valid, unused word may be played and the
  // chain resets from it instead of ending the player's run.
  const wild = need !== null && isWildLetter(need);
  if (need && !wild && word[0].toUpperCase() !== need) {
    return reject(`Chain broken! "${word.toUpperCase()}" must start with "${need}" (last letter of "${state.chain[state.chain.length - 1].word.toUpperCase()}"). −1 life.`);
  }
  if (state.used.has(word)) return reject(`"${word.toUpperCase()}" was already used in this chain. No repeats! −1 life.`);
  if (!isValidWord(word)) return reject(`"${word.toUpperCase()}" is not in the dictionary. −1 life.`);

  const isKey = word.toUpperCase().includes(state.keyLetter);
  const keyAtPlay = state.keyLetter; // the letter that paid double, before any rotation below
  const points = scoreWord(word, state.streak, isKey);
  state.chain.push({ word, points, key: isKey, wild });
  state.used.add(word);
  state.score += points;
  state.streak += 1;
  if (wild) state.wildRescues += 1;
  if (!state.bestWord || points > state.bestWord.points) state.bestWord = { word, points };
  let bonusText = "";
  if (isKey) {
    state.echo += 1;
    if (state.echo >= ECHO_TARGET) {
      // Echo meter full: +25 bonus AND the Key Letter rotates to a new
      // letter from the same set, so the twist changes mid-round and the
      // player must adapt — the old letter stops paying double.
      const oldKey = state.keyLetter;
      state.score += ECHO_BONUS;
      state.echo = 0;
      state.echoBonuses += 1;
      rotateKeyLetter(state);
      bonusText = ` ECHO METER FULL! +${ECHO_BONUS} bonus! Key Letter changed: "${oldKey}" → "${state.keyLetter}" — adapt!`;
    }
  }
  const keyText = isKey ? ` KEY LETTER "${keyAtPlay}" — DOUBLE POINTS!` : "";
  const wildText = wild ? ` WILD LETTER "${need}" — any word resets the chain!` : "";
  state.lastFeedback = {
    kind: "good",
    text: `✓ "${word.toUpperCase()}" accepted! +${points} points.${wildText}${keyText}${bonusText} Streak: ${state.streak}.`,
  };
  return { ok: true, points };
}

/** Tick the clock down one second; ends the round at zero. */
export function tickClock(state) {
  if (state.status !== "playing") return;
  state.timeLeft -= 1;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.status = "over";
    state.endReason = "time";
    state.lastFeedback = { kind: "info", text: "Time is up! Round over." };
  }
}

/** Longest chain length and the best word, for the end screen. */
export function roundSummary(state) {
  return {
    score: state.score,
    chainLength: state.chain.length,
    bestWord: state.bestWord,
    echoBonuses: state.echoBonuses,
    keyRotations: state.keyRotations,
    wildRescues: state.wildRescues,
    endReason: state.endReason,
    words: state.chain.map((c) => c.word),
  };
}
