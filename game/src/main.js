// main.js — ECHO CHAIN boot and orchestration: screens, the round clock and
// the submit flow. The rules live in chain.js, the painting in render.js,
// the input wiring in input.js and the screenshot scenes in shots.js.
//
// ?seed=N fixes the round's Key Letter. ?shot=start|play|end (with &seed=N)
// stages that scene instead of starting the game, paints it and sets
// window.__shotReady for a screenshot. In shot mode the clock never ticks,
// so the frame is identical on every run.
import { newRound, submitWord, tickClock } from "./chain.js";
import { createInput } from "./input.js";
import { renderEnd, renderPlay, showScreen } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

let state = newRound(seed);
let roundCount = 0;
let timerId = null;

function stopClock() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startClock() {
  stopClock();
  timerId = setInterval(() => {
    tickClock(state);
    renderPlay(state);
    if (state.status === "over") finishRound();
  }, 1000);
}

function startRound() {
  stopClock();
  // Each new round advances the seed by one, so the Key Letter changes
  // round to round while staying fully deterministic from the ?seed= value.
  roundCount += 1;
  state = newRound(seed + roundCount - 1);
  showScreen("play");
  renderPlay(state);
  input.clear();
  input.focus();
  startClock();
}

function finishRound() {
  stopClock();
  renderEnd(state);
  showScreen("end");
}

const input = createInput({
  onSubmit(raw) {
    if (state.status !== "playing") return;
    submitWord(state, raw);
    renderPlay(state);
    if (state.status === "over") finishRound();
  },
  onPlay: startRound,
  onHow() {
    stopClock();
    showScreen("start");
  },
});

/** Stage one screenshot scene and mark it ready; the clock stays stopped. */
function runShot(name) {
  const scene = stageShot(name, seed);
  if (scene.screen === "start") {
    showScreen("start");
  } else if (scene.screen === "play") {
    state = scene.state;
    showScreen("play");
    renderPlay(state);
  } else {
    state = scene.state;
    renderEnd(state);
    showScreen("end");
  }
  window.__shotReady = true;
}

if (shot) {
  runShot(shot);
} else {
  showScreen("start");
  document.getElementById("status").textContent =
    "Echo Chain. Chain words letter to letter. Press Play to start.";
}
