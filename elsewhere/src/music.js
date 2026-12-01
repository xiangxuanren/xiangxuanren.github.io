// Decode once. The audio rendering thread owns both the loop and the performance clock.
(() => {
  const button = document.getElementById("music");
  const Engine = window.AudioContext || window.webkitAudioContext;
  if (!Engine) { button.hidden = true; return; }

  const context = new Engine({latencyHint: "playback"});
  const volume = context.createGain();
  volume.connect(context.destination);
  let muted = false;
  try { muted = sessionStorage.getItem("elsewhere-muted") === "yes"; } catch {}
  volume.gain.value = muted ? 0 : .48;
  let source, recording, startedAt, away = false, failed = false;
  const description = "Mozart · K. 219. Ben Goldstein, violin · Bendik Eide, piano.";

  window.elsewhereConcert = {
    get time() {
      if (!source) return null;
      const output = context.getOutputTimestamp?.().contextTime;
      return Math.max(0, (output > 0 ? output : context.currentTime) - startedAt);
    },
    get duration() { return source?.buffer.duration; },
    get silentPreview() { return muted || failed || context.state === "closed"; }
  };

  function render() {
    const on = !muted && !!source && context.state === "running";
    button.setAttribute("aria-pressed", String(on));
    button.title = (on ? "Mute music. " : "Play music. ") + description;
  }

  async function prepare() {
    const response = await fetch(button.dataset.track);
    if (!response.ok) throw new Error("Music unavailable");
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(volume);
    startedAt = context.currentTime;
    source.start(startedAt);
    render();
  }

  function start() {
    if (away) return;
    if (context.state !== "running") context.resume().catch(render);
    if (!recording) {
      failed = false;
      recording = prepare().catch(() => {
        recording = null;
        failed = true;
        document.getElementById("live").textContent = "Music unavailable. Select the note to retry.";
        render();
      });
    }
  }

  button.addEventListener("click", () => {
    muted = !muted && !!source && context.state === "running";
    try { sessionStorage.setItem("elsewhere-muted", muted ? "yes" : "no"); } catch {}
    volume.gain.setTargetAtTime(muted ? 0 : .48, context.currentTime, .025);
    start();
    render();
  });
  // Browsers that block a direct visit can unlock on the first ordinary gesture.
  function unlock(event) {
    if (!button.contains(event.target) && (context.state !== "running" || !recording)) start();
  }
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  context.addEventListener("statechange", render);
  window.addEventListener("pagehide", () => { away = true; context.suspend().catch(render); });
  window.addEventListener("pageshow", () => { away = false; start(); });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && context.state !== "running") start();
  });
  render();
  start();
})();
