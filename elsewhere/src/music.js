// The recording keeps its place while the visitor is still.
(() => {
  const button = document.getElementById("music");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) {
    button.hidden = true;
    return;
  }

  let context;
  let volume;
  let recording;
  let voice;
  let position = 0;
  let startedAt = 0;
  let enabled = false;
  let generation = 0;
  let fadeTimer;
  let stopTimer;
  const level = 0.48;
  const description = "Mozart · K. 219. Ben Goldstein, violin · Bendik Eide, piano.";

  function showState(message) {
    button.setAttribute("aria-pressed", String(enabled));
    button.title = message + " " + description;
  }

  function pause() {
    clearTimeout(fadeTimer);
    clearTimeout(stopTimer);
    if (!voice) return;
    position = (position + context.currentTime - startedAt) % voice.buffer.duration;
    voice.stop();
    voice.disconnect();
    voice = null;
  }

  function fadeOut() {
    if (!voice) return;
    volume.gain.setTargetAtTime(0, context.currentTime, 0.30);
    stopTimer = setTimeout(pause, 1600);
  }

  let buffer;
  function playFor(milliseconds) {
    if (!enabled || !buffer || document.hidden || context.state !== "running") return;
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
    }
    volume.gain.setTargetAtTime(level, context.currentTime, 0.20);
    fadeTimer = setTimeout(fadeOut, milliseconds);
  }

  async function loadRecording() {
    const response = await fetch(button.dataset.track);
    if (!response.ok) throw new Error("Music could not be loaded");
    return context.decodeAudioData(await response.arrayBuffer());
  }

  button.addEventListener("click", async () => {
    const request = ++generation;
    enabled = !enabled;
    if (!enabled) {
      showState("Turn on music. Move to play.");
      clearTimeout(fadeTimer);
      clearTimeout(stopTimer);
      fadeOut();
      return;
    }
    showState("Turn off music.");
    try {
      if (!context) {
        context = new AudioEngine();
        volume = context.createGain();
        volume.gain.value = 0;
        volume.connect(context.destination);
      }
      const awake = context.resume();
      if (!recording) {
        recording = loadRecording().catch(error => {
          recording = null;
          throw error;
        });
      }
      [buffer] = await Promise.all([recording, awake]);
      if (request === generation) playFor(4200);
    } catch {
      if (request !== generation) return;
      enabled = false;
      pause();
      showState("Music unavailable. Click to retry.");
      document.getElementById("live").textContent = "Music unavailable. Click the music note to retry.";
    }
  });

  document.addEventListener("pointermove", () => playFor(1800), { passive: true });
  document.addEventListener("pointerdown", event => {
    if (!button.contains(event.target)) playFor(4200);
  }, { passive: true });
  document.addEventListener("keydown", event => {
    if (["Tab", "Enter", " ", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      playFor(4200);
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  window.addEventListener("pagehide", pause);
})();
