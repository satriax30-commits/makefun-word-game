// shots.js — the deterministic screenshot scenes behind ?shot=start|play|end.
// Each scene is built by playing the REAL rules forward from a fresh round
// with a fixed seed, so the frame is what a real game looks like and the
// same seed always gives the same frame. The clock is frozen in shot mode,
// so the timer never drifts between screenshot runs.
import { newRound, submitWord } from "./chain.js";

/** A fixed, legal chain for the play/end shots: each word starts with the
 *  previous word's last letter — except MOON, a WILD rescue: RELAX ends on
 *  X, a Wild Letter, so ANY valid word may reset the chain (apple→elephant→
 *  tiger→relax→moon→nest→tax). Key Letter starts E, rotates to O when the
 *  Echo meter fills on TIGER. */
const PLAY_WORDS = ["apple", "elephant", "tiger", "relax", "moon", "nest", "tax"];

/** Play the fixed words into a fresh round; `extra` bad guesses cost lives. */
function playFixedWords(seed, keyLetter, extraBad) {
  const state = newRound(seed, keyLetter);
  for (const word of PLAY_WORDS) submitWord(state, word);
  for (const bad of extraBad) submitWord(state, bad);
  return state;
}

/**
 * Build the named scene (start, play or end; any other name is start).
 * Returns { screen, state } where state is null on the start screen.
 * Play shot: a healthy mid-round chain, 47s left, 2 lives, score 725
 * (100 + 170 + 120 + 25 Echo bonus + 65 + 120 + 65 + 60). Key Letter
 * rotated E → O when the Echo meter filled on TIGER (1 rotation), MOON
 * was a WILD rescue off X, and TAX ends on X again — so the play screen
 * shows the WILD LETTER banner and the rotated Key Letter.
 * End shot: the same chain plus three bad guesses that all fail the
 * dictionary check (so the WILD rule cannot rescue them) — lives run out.
 */
export function stageShot(name, seed) {
  if (name === "play") {
    const state = playFixedWords(seed, "E", []);
    state.timeLeft = 47;
    state.lives = 2;
    state.lastFeedback = {
      kind: "good",
      text: `✓ "TAX" accepted! +60 points. Streak: 7. Key Letter is now "O" (changed 1x). WILD LETTER "X" — any word resets the chain!`,
    };
    return { screen: "play", state };
  }
  if (name === "end") {
    const state = playFixedWords(seed, "E", ["zzq", "zxq", "qzx"]);
    state.timeLeft = 12;
    state.status = "over";
    state.endReason = "lives";
    return { screen: "end", state };
  }
  return { screen: "start", state: null };
}
