// render.js — ECHO CHAIN screen drawing: start, play and end screens.
// Every visible number, word and message on screen is painted here from the
// round state, so a screenshot always shows the true game state.
import { requiredLetter, roundSummary } from "./chain.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const n of ["start", "play", "end"]) {
    $(`screen-${n}`).classList.toggle("hidden", n !== name);
  }
}

function hearts(lives) {
  return "♥".repeat(Math.max(0, lives)) + "♡".repeat(Math.max(0, 3 - lives));
}

/** Paint the whole play screen from the round state. */
export function renderPlay(state) {
  $("hudScore").textContent = String(state.score);
  const timeEl = $("hudTime");
  timeEl.textContent = String(state.timeLeft);
  timeEl.classList.toggle("danger", state.timeLeft <= 10);
  $("hudLives").textContent = hearts(state.lives);
  $("hudKey").textContent = state.keyLetter;
  $("keyNote").textContent = state.keyRotations > 0
    ? `Changed ${state.keyRotations}x — rotates when Echo fills`
    : "Rotates when Echo fills";
  $("echoFill").style.width = `${(state.echo / 3) * 100}%`;
  $("echoLabel").textContent = `ECHO ${state.echo}/3`;
  $("hudStreak").textContent = String(state.streak);

  const need = requiredLetter(state);
  const nextEl = $("nextLetter");
  if (need && ["J", "Q", "X", "Z"].includes(need)) {
    // WILD LETTER: the chain ended on a letter almost no word starts with.
    nextEl.classList.add("wild");
    nextEl.innerHTML = `⚠ <b>WILD LETTER "${need}"!</b> Almost no word starts with it — play <b>ANY word</b> to reset the chain!`;
  } else {
    nextEl.classList.remove("wild");
    nextEl.innerHTML = need
      ? `Next word must start with <b>${need}</b> — last letter of “${state.chain[state.chain.length - 1].word.toUpperCase()}”`
      : "Start the chain with any word!";
  }

  const box = $("chainBox");
  box.innerHTML = "";
  if (state.chain.length === 0) {
    const span = document.createElement("span");
    span.className = "empty";
    span.textContent = "Your word chain will grow here…";
    box.appendChild(span);
  } else {
    state.chain.forEach((entry, i) => {
      if (i > 0) {
        const arrow = document.createElement("span");
        arrow.className = "arrow";
        arrow.textContent = "→";
        box.appendChild(arrow);
      }
      const chip = document.createElement("span");
      chip.className = "word-chip" + (entry.key ? " key" : "");
      chip.textContent = entry.word.toUpperCase() + " ";
      const pts = document.createElement("span");
      pts.className = "pts";
      pts.textContent = `+${entry.points}`;
      chip.appendChild(pts);
      box.appendChild(chip);
    });
  }

  const fb = $("feedback");
  fb.className = `feedback ${state.lastFeedback.kind}`;
  fb.textContent = state.lastFeedback.text;
  $("status").textContent = state.lastFeedback.text;
}

/** Paint the end-of-round screen from the finished round state. */
export function renderEnd(state) {
  const s = roundSummary(state);
  $("endScore").textContent = String(s.score);
  const best = s.bestWord
    ? `Best word: <span class="hl">${s.bestWord.word.toUpperCase()}</span> (+${s.bestWord.points})`
    : "No words played yet — try again!";
  const reason = s.endReason === "time"
    ? "Time ran out!"
    : s.endReason === "lives"
      ? "Out of lives!"
      : "Round over!";
  $("endResults").innerHTML =
    `${reason}<br>Longest chain: <b>${s.chainLength} word${s.chainLength === 1 ? "" : "s"}</b> &nbsp;·&nbsp; ` +
    `${best}<br>Echo bonuses earned: <b>${s.echoBonuses}</b> &nbsp;·&nbsp; Key Letter changed: <b>${s.keyRotations}x</b>` +
    (s.wildRescues > 0 ? ` &nbsp;·&nbsp; Wild Letter rescues: <b>${s.wildRescues}</b>` : "");
  const box = $("endChain");
  box.innerHTML = "";
  if (s.words.length === 0) {
    const span = document.createElement("span");
    span.className = "empty";
    span.textContent = "No chain yet — your words will appear here.";
    box.appendChild(span);
  } else {
    s.words.forEach((w, i) => {
      if (i > 0) {
        const arrow = document.createElement("span");
        arrow.className = "arrow";
        arrow.textContent = "→";
        box.appendChild(arrow);
      }
      const chip = document.createElement("span");
      chip.className = "word-chip";
      chip.textContent = w.toUpperCase();
      box.appendChild(chip);
    });
  }
}
