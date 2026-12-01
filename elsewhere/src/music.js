// One player carries the score through the welcome, the town and its papers.
(() => {
  const button = document.getElementById("music");
  const player = new Audio();
  player.src = button.dataset.track;
  player.loop = true;
  player.volume = 0.48;

  let muted = false;
  let leaving = false;
  try { muted = sessionStorage.getItem("elsewhere-muted") === "yes"; } catch {}
  const description = "Mozart · K. 219. Ben Goldstein, violin · Bendik Eide, piano.";

  function render() {
    const playing = !muted && !player.paused;
    button.setAttribute("aria-pressed", String(playing));
    button.title = (playing ? "Mute music. " : "Play music. ") + description;
  }

  function play() {
    if (muted || leaving || !player.paused) return;
    if (player.error) player.load();
    player.play().catch(error => {
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
        document.getElementById("live").textContent = "Music unavailable. Select the note to retry.";
      }
      render();
    });
  }

  button.addEventListener("click", () => {
    muted = !player.paused;
    try { sessionStorage.setItem("elsewhere-muted", muted ? "yes" : "no"); } catch {}
    if (muted) player.pause();
    else play();
    render();
  });

  // A direct visit can require one gesture before the browser allows audio.
  function unlock(event) {
    if (!button.contains(event.target)) play();
  }
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  player.addEventListener("playing", render);
  player.addEventListener("pause", render);
  window.addEventListener("pagehide", () => { leaving = true; player.pause(); });
  window.addEventListener("pageshow", () => { leaving = false; play(); });
  render();
  play();
})();
