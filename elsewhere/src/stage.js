const $ = (id) => document.getElementById(id),
  world = $("world"),
  media = matchMedia("(prefers-reduced-motion: reduce)");
const joined = new Set(),
  residents = new Map();
let paused = media.matches,
  t = 0,
  previous = 0,
  width = 0,
  height = 0,
  selected = "",
  pinned = "";
try {
  for (const key of JSON.parse(
    localStorage.getItem("dreamwrights-garden-v1") || "[]",
  ))
    if (byKey[key]) joined.add(key);
} catch {}
// X and Y are docking points on the two paintings, measured where the feet meet a ledge.
const places = {
  thinkloc: [74, 28.4, 13.8, 70, 27.4, 20],
  litefusion: [46, 55.1, 20.8, 42, 53.5, 32],
  agentworld: [76, 54.5, 12.2, 78, 53, 22],
  getok: [44, 27.1, 21, 36, 24.8, 31],
  cudam: [16.7, 28.8, 20.5, 19, 32.2, 38],
  vlaworld: [87, 26.8, 5.7, 83, 30.1, 11],
  occtrans: [61, 22.4, 4.35, 61, 21.5, 8],
  pixelpilot: [68, 13.5, 5.9, 67, 11.2, 12],
  radar: [66, 37, 5.8, 75, 40, 12],
  sparsepp: [32, 35.6, 5.4, 43, 39.9, 11],
  dualattention: [22, 63.8, 8.0, 16, 59, 17],
  ship: [12, 80, 7.7, 16, 81, 15],
  untrack: [25, 90.2, 7.2, 28, 89, 12],
  focusgs: [92, 64, 6.9, 89, 63.5, 13],
  bikt: [48, 82, 6.6, 51, 75.5, 14],
  sparseocc: [32, 76.5, 7.7, 33, 72, 15],
  occgen: [73, 87.7, 8.8, 72, 85, 17],
  veon: [91, 86.5, 6.5, 90, 88, 12],
};
const tau = Math.PI * 2,
  wave = (f) => Math.sin(f * tau),
  cycle = (f) => 0.5 - 0.5 * Math.cos(f * tau),
  bound = (n) => Math.max(0, Math.min(1, n));
function step(f, a, b) {
  let n = bound((f - a) / (b - a));
  return n * n * (3 - 2 * n);
}
function windowOf(f, a, b, c, d) {
  return step(f, a, b) - step(f, c, d);
}
function arc(f, a, b) {
  const u = bound((f - a) / (b - a));
  return 4 * u * (1 - u);
}
// Routes stop at a task, leave time for contact, then return for another turn.
function moveRole(k, f) {
  const walk = windowOf(f, 0.01, 0.36, 0.74, 0.99),
    reach = windowOf(f, 0.22, 0.44, 0.65, 0.91);
  switch (k) {
    case "thinkloc":
      return [0, 0, 0];
    case "litefusion":
      return [0.055 * walk - 0.025, -0.015 * reach, 0];
    case "agentworld":
      return [-0.06 * reach, -0.09 * arc(f, 0.09, 0.51) + 0.045 * reach, 0];
    case "getok":
      return [
        0.49 * (1 - windowOf(f, 0, 0.32, 0.65, 1)),
        -0.11 * (1 - windowOf(f, 0, 0.32, 0.65, 1)),
        0,
      ];
    case "vlaworld":
      return [
        -0.29 * windowOf(f, 0.2, 0.47, 0.71, 0.96),
        -0.43 * (arc(f, 0.2, 0.47) + arc(f, 0.69, 0.96)),
        0,
      ];
    case "occtrans":
      return [0.05 * walk, -0.045 * arc(f, 0.08, 0.27), 0];
    case "pixelpilot":
      return [
        0.4 * wave(f),
        -0.38 * wave(f) * Math.cos(tau * f),
        0.17 * Math.cos(tau * 2 * f),
      ];
    case "dualattention":
      return [-0.31 * walk, 0.08 * Math.sin(walk * Math.PI), 0];
    case "ship":
      return [-0.32 * walk, -0.07 * arc(f, 0.45, 0.75), 0.04 * wave(f)];
    case "untrack":
      return [
        0.34 * wave(f),
        0.3 * windowOf(f, 0.17, 0.44, 0.59, 0.85),
        0.28 * wave(f + 0.07),
      ];
    case "radar":
      return [0.16 * wave(f), -0.23 * arc(f, 0, 0.59), 0];
    case "focusgs":
      return [0.1 * reach, -0.08 * reach, 0];
    case "bikt":
      return [0.08 * walk, 0, 0];
    case "sparseocc":
      return [0.29 * walk, -0.045 * arc(f, 0.43, 0.65), 0];
    case "cudam":
      return [0.09 * walk, -0.1 * arc(f, 0.03, 0.28), 0];
    case "sparsepp":
      return [0.28 * wave(f), -0.22 * wave(f * 2), 0.12 * wave(f)];
    case "occgen":
      return [0.1 * walk, 0, 0];
    case "veon":
      return [0.026 * reach, -0.025 * reach, 0];
  }
}
function workMarks(c, k, f) {
  const { navy, blue, aqua, orange, ochre, cream, pink, green } = colors;
  const ln = (pts, color, w = 0.024) => stroke(c, pts, color, w),
    dot = (x, y, r, col) => oval(c, x, y, r, r, col);
  const line = (x, y, X, Y, col, w) =>
    ln(
      [
        [x, y],
        [X, Y],
      ],
      col,
      w,
    );
  const bend = (x, y, rx, ry, col, start = 0, end = tau) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, start, end);
    c.strokeStyle = col;
    c.lineWidth = 0.018;
    c.stroke();
  };
  const petal = (x, y, size) => {
    for (let i = 0; i < 5; i++) {
      let a = (i * tau) / 5;
      oval(
        c,
        x + Math.cos(a) * size * 0.65,
        y + Math.sin(a) * size * 0.65,
        size * 0.58,
        size * 0.34,
        orange,
        a,
      );
    }
    dot(x, y, size * 0.26, ochre);
  };
  const rise = windowOf(f, 0.12, 0.53, 0.81, 0.99),
    glow = windowOf(f, 0.32, 0.55, 0.8, 0.99);
  switch (k) {
    case "litefusion": {
      const open = windowOf(progress(), 0.07, 0.2, 0.3, 0.37);
      if (open > 0.01) {
        c.globalAlpha = 0.77 * open;
        line(-0.45, -0.29, 0.1, 0.05, ochre, 0.014);
        line(0.61, -0.26, 0.1, 0.05, aqua, 0.017);
        poly(
          c,
          [
            [0.1, 0.05],
            [0.16, 0.04],
            [0.62, 0.35],
            [0.47, 0.38],
          ],
          cream,
        );
      }
      break;
    }
    case "agentworld":
      line(-0.75, -0.17, -0.17, 0.0, cream, 0.032);
      for (let i = 0; i < 4; i++) {
        let x = 0.27 + i * 0.14,
          y = 0.33 - i * 0.085 * rise;
        line(0.03, -0.07, x, y, [ochre, pink, aqua, blue][i], 0.014);
        poly(
          c,
          [
            [x, y],
            [x + 0.23, y - 0.035],
            [x + 0.17, y + 0.006],
            [x - 0.04, y + 0.045],
          ],
          [cream, pink, aqua, ochre][i],
        );
      }
      break;
    case "getok": {
      if (progress() > 0.42 && progress() < 0.96) break;
      const board = step(f, 0.34, 0.57),
        fade = windowOf(f, 0.18, 0.29, 0.6, 0.68);
      c.globalAlpha = fade;
      line(-0.83, 0.4, -0.31, 0.14, ochre, 0.018);
      for (let i = 0; i < 2; i++) {
        let u = bound(board * 1.3 - i * 0.23),
          x = -0.82 + 0.51 * u,
          y = 0.39 - 0.26 * u;
        dot(x, y - 0.039, 0.019, navy);
        line(x, y - 0.014, x + 0.012, y + 0.016, orange, 0.028);
      }
      break;
    }
    case "vlaworld":
      for (let i = 0; i < 7; i++) {
        let x = i * 0.11;
        dot(x - 0.35, 0.46 - 0.18 * Math.sin(x * 4), 0.016, ochre);
        dot(x - 0.35, 0.46 + 0.12 * Math.sin(x * 4), 0.014, cream);
      }
      break;
    case "occtrans":
      line(0.39, 0.48, 0.39, -0.04, navy, 0.026);
      poly(
        c,
        [
          [0.39, -0.07],
          [0.48 + 0.13 * breeze(0.61), 0.01],
          [0.39, 0.06],
        ],
        orange,
      );
      break;
    case "pixelpilot":
    case "dualattention":
    case "bikt":
    case "sparsepp": {
      const braid = k === "bikt",
        bridge = k === "dualattention",
        hem = k === "sparsepp";
      for (let j = 0; j < (braid || bridge ? 2 : 1); j++) {
        const pts = [];
        for (let i = 0; i < 22; i++) {
          let u = (i / 21) * (0.55 + rise * 0.45);
          pts.push([
            -0.58 + u * 1.16,
            0.34 +
              0.12 *
                Math.sin(
                  u * (braid ? 13 : 5) + j * Math.PI + f * (hem ? tau : 2),
                ) +
              0.09 * j,
          ]);
        }
        ln(pts, j ? ochre : bridge ? navy : cream, bridge ? 0.034 : 0.023);
      }
      break;
    }
    case "ship":
    case "untrack":
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = (1 - ((f + i / 3) % 1)) * 0.82;
        bend(
          0.1,
          0.27,
          0.1 + 0.52 * ((f + i / 3) % 1),
          0.025 + 0.12 * ((f + i / 3) % 1),
          cream,
        );
      }
      break;
    case "radar":
      line(0.31, -0.1, 0.45, 0.25, navy, 0.018);
      dot(0.46, 0.27, 0.085, ochre);
      dot(0.46, 0.27, 0.065, cream);
      c.globalAlpha = 1 - rise;
      bend(0.46, 0.27, 0.1 + rise * 0.33, 0.1 + rise * 0.33, cream);
      break;
    case "focusgs":
      arch(c, 0.18, 0.48, 0.57, 0.41, pink);
      poly(
        c,
        [
          [0.49, 0.06 - 0.14 * (1 - rise)],
          [0.61, 0.1 - 0.14 * (1 - rise)],
          [0.53, 0.22 - 0.14 * (1 - rise)],
        ],
        ochre,
      );
      break;
    case "sparseocc":
      break;
    case "cudam":
      break;
    case "occgen":
      break;
    case "veon":
      line(0.2, 0.27, 0.62, -0.06, green, 0.023);
      for (let i = 0; i < 3; i++) {
        let x = 0.28 + i * 0.13,
          y = 0.2 - i * 0.1;
        poly(
          c,
          [
            [x, y],
            [x + 0.1, y - 0.05],
            [x + 0.06 + 0.05 * wave(f + i * 0.16), y + 0.15],
          ],
          [blue, ochre, orange][i],
        );
      }
      break;
  }
}
function highlight(key) {
  selected = key;
  for (const a of residents.values()) {
    const on = key === a.p.key;
    a.el.classList.toggle("lit", on);
    a.row.classList.toggle("lit", on);
    a.label.textContent = on ? a.p.name + " · " + a.p.job : (a.p.method || a.p.name);
  }
}
let portrait = false,
  lifeContext,
  paintOrder = [];
const ground = new Set([
  "litefusion",
  "cudam",
  "vlaworld",
  "occtrans",
  "dualattention",
  "sparseocc",
  "occgen",
  "veon",
]);
function sizeCast() {
  width = world.clientWidth;
  height = world.clientHeight;
  portrait = width / height < 0.84;
  world.classList.toggle("tall", portrait);
  for (const a of residents.values()) {
    const loc = places[a.p.key],
      i = portrait ? 3 : 0,
      ratio = a.img.naturalWidth / Math.max(1, a.img.naturalHeight) || 1.4;
    a.x = (width * loc[i]) / 100;
    a.floor = (height * loc[i + 1]) / 100;
    a.w = Math.max(
      15,
      Math.min(
        (width * loc[i + 2]) / 100,
        height *
          (a.p.key === "litefusion"
            ? 0.215
            : a.p.key === "getok"
              ? 0.215
              : a.p.key === "cudam"
                ? 0.234
                : 0.15) *
          ratio,
      ),
    );
    a.h = a.w / ratio;
    a.y = a.floor - a.h * 0.49;
    a.el.style.width = a.w + "px";
    a.el.style.height = a.h + "px";
    a.el.style.zIndex = String(Math.round(loc[i + 1]));
  }
  paintOrder = [...residents.values()].sort((a, b) => a.floor - b.floor);
  lifeContext = fit($("life"), width, height);
  render();
}
function render() {
  if (!width || !height || residents.size !== people.length) return;
  if (solidWorld.pending) return;
  const c = lifeContext;
  if (typeof solidWorld !== "undefined" && solidWorld.ready) {
    const p = progress(), g = trip(p), afternoon = riverbank.scene(p);
    solidWorld.begin();
    storyOver(c, p, g, afternoon.line, false);
    solidWorld.draw(p, g, afternoon);
    return;
  }
  paperStage.update();
  paintWeather();
  c.clearRect(0, 0, width, height);
  const p = progress(),
    g = trip(p);

  const afternoon = riverbank.scene(p);
  storyUnder(c, p, g);
  riverbank.paint(c, afternoon);
  for (const a of paintOrder) {
    const k = a.p.key;
    let f = (t / (8.4 + (a.i % 5) * 1.62) + a.phase) % 1;
    f = actorPhase(k, p, f);
    if (a.start != null) {
      const v = (t - a.start) / 5.6;
      if (v < 1 && k !== "cudam") f = v;
      else a.start = null;
    }
    const ride = k === "untrack" ? afternoon.ride : 0;
    if (ride) f += (0.52 - f) * ride;
    const [dx, dy, angle] = moveRole(k, f);
    let x = a.x + dx * a.w,
      y = a.y + dy * a.w;
    if (k === "getok") {
      x = g.whale.x;
      y = g.whale.y + dy * a.w * 0.16;
    }
    if (ride) {
      x += (afternoon.boat.x - x) * ride;
      y += (afternoon.boat.y - a.h * 0.37 - y) * ride;
    }
    const wind = breeze(x / width);
    const airborne = ["getok", "radar", "pixelpilot", "sparsepp"].includes(k);
    const heel = k === "cudam" ? arc(p, 0, 0.035) : 0;
    if (airborne) {
      x += wind * a.w * 0.027;
      y += breeze(x / width, t - 0.65) * a.w * 0.015;
    }
    y -= heel * a.h * 0.052;
    a.el.style.transform =
      "translate3d(" + (x - a.w / 2) + "px," + (y - a.h / 2) + "px,0)";
    if (ground.has(k)) {
      paperStage.shadow(c, a, x, a.floor, 1);
    } else if (k === "getok") {
      // The moving whale only casts onto its home cloud within reach of it.
      const reach = Math.hypot((x - a.x) / a.w, (y - a.y) / a.h);
      if (reach < 0.7) paperStage.shadow(c, a, x, a.floor, (1 - reach / 0.7) * 0.67);
    }
    if (k === "focusgs") {
      // A hanging repair station is suspended from the bowl above.
      const rail = a.floor + a.h * 0.02;
      stroke(
        c,
        [
          [width * (portrait ? 0.871 : 0.865), height * 0.565],
          [a.x + a.w * 0.3, rail],
          [a.x - a.w * 0.32, rail],
        ],
        "#aa8355",
        Math.max(1, a.w * 0.02),
      );
      poly(
        c,
        [
          [a.x - a.w * 0.47, rail],
          [a.x + a.w * 0.5, rail - 2],
          [a.x + a.w * 0.3, rail + 4],
        ],
        "#d4a05f",
      );
    }
    c.save();
    c.translate(a.x, a.y);
    c.scale(a.w, a.w);
    if (ride < 1) {
      c.globalAlpha = 1 - ride;
      workMarks(c, k, f);
    }
    c.restore();
    c.save();
    c.translate(x, y);
    c.rotate(angle + (airborne ? wind * 0.028 : 0) - heel * 0.055);
    if (k === "untrack") {
      const dive = windowOf(f, 0.18, 0.42, 0.59, 0.84);
      c.globalAlpha = 1 - dive * 0.46 * (1 - ride);
    }
    const tucked = ride * windowOf(afternoon.time, 23.5, 28, 36, 40);
    if (tucked < 1) {
      c.save();
      c.globalAlpha *= 1 - tucked;
      drawPuppet(c, a, f, 0, 0);
      c.restore();
    }
    if (tucked) riverbank.restingSwallow(c, a, tucked);
    c.restore();
    if (k === "untrack" && ride < 0.1) {
      const gx = x + a.w * 0.47,
        gy = a.floor + a.h * (0.12 + 0.17 * wave(f + 0.12));
      oval(c, gx, gy, a.w * 0.09, a.w * 0.035, "#ce9950", -0.15);
      poly(
        c,
        [
          [gx - a.w * 0.075, gy],
          [gx - a.w * 0.15, gy - a.w * 0.055],
          [gx - a.w * 0.13, gy + a.w * 0.04],
        ],
        "#d8a75c",
      );
    }
    if (k === "ship" || k === "untrack" || k === "agentworld") {
      const tide = k === "untrack" ? windowOf(f, 0.14, 0.4, 0.64, 0.9) : 0.42;
      c.save();
      c.globalAlpha = (0.34 + tide * 0.32) * (1 - ride);
      for (let j = 0; j < 2; j++) {
        c.beginPath();
        c.ellipse(
          x + (j - 0.5) * a.w * 0.27,
          a.floor + j * 2,
          a.w * (0.24 + 0.05 * j),
          Math.max(1, a.h * 0.036),
          0,
          0,
          Math.PI,
        );
        c.lineWidth = Math.max(0.9, a.w * 0.011);
        c.strokeStyle = "#f5f3cb";
        c.stroke();
      }
      c.restore();
    }
  }
  storyOver(c, p, g, afternoon.line);
}
// Keep the harbour alive behind a reading panel. The close-up gets the
// foreground frame budget while the distant scene updates less frequently.
let backgroundPaint=0;
document.addEventListener("visibilitychange",()=>{previous=0;});
function frame(now) {
  requestAnimationFrame(frame);
  if(document.hidden){previous=0;return;}
  const dt=previous?Math.min(.35,(now-previous)/1000):0;
  previous=now;
  if(paused || solidWorld.pending)return;
  if($("dream").open){garden($("garden"),now/1000);return;}
  if($("address").open||$("ferry-chart").open)return;
  t+=dt;
  townDay.tick();
  if($("profile").open){
    if(now-backgroundPaint<110)return;
    backgroundPaint=now;
    paintIdea();
    if(!solidWorld.ready)paintFlatPortrait();
  }
  render();
}
