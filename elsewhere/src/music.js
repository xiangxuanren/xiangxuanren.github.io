// Start with the arrival, then let the visitor's movements carry the tune.
(() => {
  const button = document.getElementById("music");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) {
    button.hidden = true;
    return;
  }

  const description = "Mozart · K. 219. Ben Goldstein, violin · Bendik Eide, piano.";
  let wanted = true;
  try { wanted = sessionStorage.getItem("elsewhere-muted") !== "yes"; } catch {}
  let context, volume, recording, buffer, voice;
  let position = 0, startedAt = 0, openingUntil = 0;
  let fadeTimer, stopTimer;
  let starting = false, fading = false;

  function render() {
    const on = wanted && context?.state === "running";
    button.setAttribute("aria-pressed", String(Boolean(on)));
    button.title = (on ? "Mute music. " : "Play music. ") + description;
  }

  function pause() {
    clearTimeout(fadeTimer);
    clearTimeout(stopTimer);
    if (!voice) return;
    position = (position + context.currentTime - startedAt) % buffer.duration;
    voice.stop();
    voice.disconnect();
    voice = null;
  }

  function fadeOut() {
    if (!voice || fading) return;
    fading = true;
    volume.gain.setTargetAtTime(0, context.currentTime, 0.30);
    stopTimer = setTimeout(pause, 1600);
  }

  function playFor(milliseconds) {
    if (!wanted || !buffer || document.hidden || context.state !== "running") return;
    clearTimeout(fadeTimer);
    clearTimeout(stopTimer);
    if (!voice) {
      voice = context.createBufferSource();
      voice.buffer = buffer;
      voice.loop = true;
      voice.connect(volume);
      startedAt = context.currentTime;
      volume.gain.setValueAtTime(0, startedAt);
      voice.start(startedAt, position);
      fading = true;
    }
    if (fading) {
      fading = false;
      volume.gain.setTargetAtTime(0.48, context.currentTime, 0.20);
    }
    fadeTimer = setTimeout(fadeOut, Math.max(milliseconds, openingUntil - performance.now()));
  }

  async function loadRecording() {
    const response = await fetch(button.dataset.track);
    if (!response.ok) throw new Error("Music could not be loaded");
    return context.decodeAudioData(await response.arrayBuffer());
  }

  function start() {
    if (!wanted || document.hidden) return;
    if (!context) {
      context = new AudioEngine();
      volume = context.createGain();
      volume.gain.value = 0;
      volume.connect(context.destination);
      context.addEventListener("statechange", render);
    }
    // Retry resume inside the gesture even if the first resume is still pending.
    const awake = context.resume();
    if (starting) {
      awake.catch(() => {});
      return;
    }
    starting = true;
    recording ??= loadRecording().catch(error => { recording = null; wanted = false; throw error; });
    Promise.all([recording, awake]).then(([decoded]) => {
      buffer = decoded;
      openingUntil = Math.max(openingUntil, performance.now() + 8500);
      playFor(4200);
    }).catch(() => {
      if (!recording) document.getElementById("live").textContent = "Music unavailable. Select the note to retry.";
    }).finally(() => { starting = false; render(); });
  }

  function activity(milliseconds) {
    if (!wanted) return;
    if (!buffer || context?.state !== "running") start();
    else playFor(milliseconds);
  }

  button.addEventListener("click", () => {
    wanted = !(wanted && context?.state === "running");
    try { sessionStorage.setItem("elsewhere-muted", wanted ? "no" : "yes"); } catch {}
    if (wanted) start();
    else { clearTimeout(fadeTimer); fadeOut(); }
    render();
  });

  document.getElementById("world").addEventListener("skyconcert", event => {
    openingUntil = performance.now() + event.detail;
    playFor(event.detail);
  });
  document.addEventListener("pointermove", () => playFor(1800), { passive: true });
  document.addEventListener("click", event => {
    if (!button.contains(event.target)) activity(4200);
  }, true);
  document.addEventListener("keydown", event => {
    if (!button.contains(event.target) && ["Tab", "Enter", " ", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) activity(4200);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else if (wanted) start();
  });
  window.addEventListener("pagehide", pause);
  window.addEventListener("pageshow", event => { if (event.persisted && wanted) start(); });
  render();
  if (wanted) start();
})();
