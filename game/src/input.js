// input.js — ECHO CHAIN keyboard and mouse input.
// Keyboard: type letters into the word box, ENTER submits, BACKSPACE fixes.
// Mouse: click SUBMIT, PLAY, PLAY AGAIN or HOW TO PLAY. Enter on the play
// screen also submits, and the input is kept focused so typing just works.
export function createInput(handlers) {
  const input = document.getElementById("wordInput");

  function submit() {
    const value = input.value;
    input.value = "";
    handlers.onSubmit(value);
    input.focus();
  }

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  });

  document.getElementById("btnSubmit").addEventListener("click", submit);
  document.getElementById("btnPlay").addEventListener("click", handlers.onPlay);
  document.getElementById("btnAgain").addEventListener("click", handlers.onPlay);
  document.getElementById("btnHow").addEventListener("click", handlers.onHow);

  return {
    /** Put the cursor in the word box (called when a round starts). */
    focus() {
      input.focus();
    },
    /** Clear the word box. */
    clear() {
      input.value = "";
    },
  };
}
