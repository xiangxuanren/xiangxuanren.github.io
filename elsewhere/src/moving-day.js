// Each address changes the guest room, the whale's search, its flight, and the arrival.
const addresses = [
  {
    name: "Sun Orchard",
    wish: "Grow breakfast for the town",
    color: "#eab134",
    symbol: "fruit",
    x: 0.23,
    y: 0.285,
    tx: 0.32,
    ty: 0.365,
    ending: "Breakfast is ripe. Take a little sun.",
  },
  {
    name: "Moon Pier",
    wish: "Give the moon a bed",
    color: "#8892be",
    symbol: "moon",
    x: 0.86,
    y: 0.303,
    tx: 0.85,
    ty: 0.321,
    ending: "The moon is asleep. The tide can wait.",
  },
  {
    name: "Rain Library",
    wish: "Catch the stories in the rain",
    color: "#589b9b",
    symbol: "book",
    x: 0.55,
    y: 0.223,
    tx: 0.61,
    ty: 0.182,
    ending: "Every drop found a page. The library is open.",
  },
];
const journeySeconds = 18;
let journeyStart = null,
  addressIndex = 1,
  lastLine = "";
const moments = [0, 0.18, 0.29, 0.4, 0.57, 0.73, 0.88, 1];
const missions = {
  getok: 0.56,
  litefusion: 0.09,
  sparseocc: 0.22,
  dualattention: 0.34,
  agentworld: 0.46,
  cudam: 0.015,
  occgen: 0.05,
  radar: 0.49,
  veon: 0.86,
};
function progress() {
  return journeyStart === null ? 0 : bound((t - journeyStart) / journeySeconds);
}
function cueMission(key) {
  if (Object.hasOwn(missions, key))
    journeyStart = t - missions[key] * journeySeconds;
}
// Big shared gestures have rests between them. They use the same routes as a
// visitor's wish or ferry trip, so the residents always act on the visible room.
const townDay = (() => {
  let nextAt=3.8, ferryNext=true, guide=0, destination=0;
  let automaticWish=false, visitorHasAddress=false;
  function wish(index, chosen){
    skyFerry.clearStillArrival();riverbank.leave();
    if(skyFerry.sailing)skyFerry.returnToDock();
    addressIndex=index;automaticWish=!chosen;
    if(chosen)visitorHasAddress=true;
    journeyStart=paused?t-journeySeconds:t;lastLine="";
  }
  function yieldStage(){
    if(automaticWish&&progress()<1){journeyStart=null;automaticWish=false;lastLine="";}
    nextAt=t+22;
  }
  function tick(){
    if(residents.size!==people.length||paused)return;
    if(document.querySelector('dialog[open]')||document.body.classList.contains('register-open')||riverbank.seated){
      nextAt=Math.max(nextAt,t+5);return;
    }
    if(t<nextAt||skyFerry.sailing||(journeyStart!==null&&progress()<1))return;
    if(ferryNext||visitorHasAddress){
      skyFerry.sail(guide++%2?'dualattention':'litefusion',true);
      nextAt=t+(visitorHasAddress?46:24);
    }else{
      wish([0,2,1][destination++%3],false);
      nextAt=t+journeySeconds+24;
    }
    ferryNext=!ferryNext;
  }
  return {tick,wish,yieldStage,get automaticWish(){return automaticWish;}};
})();
function nextMoment() {
  const next = moments.find((at) => at > progress() + 0.015);
  journeyStart = t - ((next || 0) + 0.01) * journeySeconds;
}
function blend(a, b, u) {
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}
function curve(a, b, u, lift) {
  const q = blend(a, b, u);
  q.y -= 4 * u * (1 - u) * lift;
  return q;
}
function at(k, x = 0, y = 0) {
  const a = residents.get(k);
  return { x: a.x + x * a.w, y: a.y + y * a.h };
}
function cloud(i) {
  const a = addresses[i];
  return {
    x: width * (portrait ? a.tx : a.x),
    y: height * (portrait ? a.ty : a.y),
  };
}
function trip(p) {
  const porch = at("litefusion", 0.49, 0.43),
    stone = at("sparseocc", 0.42, 0.35),
    bridge = at("dualattention", 0.38, 0.29),
    pool = at("agentworld", 0.12, 0.03);
  const home = at("getok"),
    isle = residents.get("getok"),
    destination = cloud(addressIndex);
  const pickup = {
    x: pool.x - isle.w * 0.08,
    y: Math.min(pool.y - height * 0.17, height * 0.31),
  };
  const dock = {
    x: destination.x + isle.w * 0.17,
    y: destination.y - isle.h * 0.37,
  };
  let whale = curve(home, pickup, step(p, 0.44, 0.67), height * 0.055);
  if (p >= 0.72)
    whale = curve(pickup, dock, step(p, 0.72, 0.848), height * 0.07);
  if (p >= 0.89) whale = curve(dock, home, step(p, 0.89, 0.99), height * 0.04);
  const deck = { x: whale.x - isle.w * 0.15, y: whale.y - isle.h * 0.24 };
  let room = porch;
  if (p > 0.18) room = curve(porch, stone, step(p, 0.18, 0.29), height * 0.035);
  if (p > 0.29) room = curve(stone, bridge, step(p, 0.29, 0.4), height * 0.025);
  if (p > 0.4) room = curve(bridge, pool, step(p, 0.4, 0.52), height * 0.08);
  if (p > 0.57) room = curve(pool, deck, step(p, 0.57, 0.69), height * 0.018);
  if (p > 0.69) room = deck;
  if (p > 0.845)
    room = curve(deck, destination, step(p, 0.845, 0.885), height * 0.018);
  return { porch, stone, bridge, pool, whale, deck, destination, room };
}
// Each worker completes a whole, continuous gesture as the room reaches them.
const workCues = {
  litefusion: [0.045, 0.19],
  sparseocc: [0.16, 0.29],
  dualattention: [0.25, 0.4],
  agentworld: [0.4, 0.55],
  getok: [0.52, 0.71],
  radar: [0.46, 0.58],
  occgen: [0.001, 0.12],
  veon: [0.83, 0.95],
  occtrans: [0.04, 0.16],
  focusgs: [0.38, 0.5],
  bikt: [0.25, 0.39],
  ship: [0.41, 0.55],
  untrack: [0.39, 0.53],
  sparsepp: [0.13, 0.24],
  pixelpilot: [0.52, 0.67],
  vlaworld: [0.64, 0.8],
  cudam: [0, 0.115],
};
function actorPhase(k, p, f) {
  const cue = workCues[k];
  if (!cue) return f;
  // A full turn can join the independent work cycle across either end of a cue.
  return (f + step(p, cue[0], cue[1])) % 1;
}
function glyph(c, type, x, y, r) {
  c.save();
  c.translate(x, y);
  if (type === "fruit") {
    oval(c, 0, 0, r * 0.8, r, "#eaa630", -0.22);
    oval(c, r * 0.35, -r * 0.93, r * 0.56, r * 0.2, "#5d947a", -0.55);
    oval(c, -r * 0.2, -r * 0.2, r * 0.18, r * 0.34, "#f9d47e");
  }
  if (type === "moon") {
    c.fillStyle = "#d7bf7c";
    c.beginPath();
    c.moveTo(r * 0.7, -r * 0.75);
    c.bezierCurveTo(-r, -r, -r * 0.97, r * 0.9, r * 0.61, r * 0.72);
    c.bezierCurveTo(r * 0.0, r * 0.57, -r * 0.2, -r * 0.12, r * 0.7, -r * 0.75);
    c.fill();
  }
  if (type === "book") {
    poly(
      c,
      [
        [-r, -r * 0.38],
        [-r * 0.16, -r * 0.12],
        [0, r * 0.68],
        [-r * 0.96, r * 0.36],
      ],
      "#4c7c9b",
    );
    poly(
      c,
      [
        [0, r * 0.68],
        [-r * 0.16, -r * 0.12],
        [r * 0.82, -r * 0.64],
        [r, 0.14],
      ],
      "#fcdb96",
    );
  }
  c.restore();
}
function festival(c, p) {
  const stop = addresses[addressIndex],
    size = Math.max(3, Math.min(9, width * 0.008));
  for (let i = 0; i < 3; i++) {
    const pos = cloud(i);
    glyph(c, addresses[i].symbol, pos.x, pos.y - size * 0.62, size * 0.85);
  }
  // Cloth flags follow a catenary. Small lifts have a phase delay from the wind.
  const y0 = portrait ? 0.085 : 0.061,
    extent = portrait ? 0.44 : 0.32;
  c.save();
  c.globalAlpha = 0.82;
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    pts.push([
      width * (0.5 - extent + 2 * extent * u),
      height * y0 + size * 1.15 * Math.sin(u * Math.PI),
    ]);
  }
  stroke(c, pts, "#97764c", Math.max(0.6, size * 0.12));
  for (let i = 1; i < 12; i++) {
    const u = i / 12,
      x = width * (0.5 - extent + 2 * extent * u),
      y = height * y0 + size * 1.15 * Math.sin(u * Math.PI);
    poly(
      c,
      [
        [x - size * 0.62, y],
        [x + size * 0.62, y],
        [
          x + size * 0.77 * breeze(x / width),
          y + size * (1.15 + 0.19 * breeze(x / width, t - 0.45)),
        ],
      ],
      ["#d58a65", "#639b9e", "#c3a654", "#879bb5"][i % 4],
    );
  }
  c.restore();
  if (p > 0.52 && p < 0.74) {
    const i =
        p < 0.568
          ? (addressIndex + 2) % 3
          : p < 0.6
            ? (addressIndex + 1) % 3
            : addressIndex,
      point = cloud(i);
    c.save();
    c.globalAlpha = windowOf(p, 0.52, 0.545, 0.71, 0.74) * 0.72;
    c.strokeStyle = stop.color;
    c.lineWidth = Math.max(1.3, size * 0.24);
    const range = size * (i === addressIndex ? 2.1 : 3.05);
    c.beginPath();
    c.ellipse(point.x, point.y, range, range * 0.54, 0, 0, tau);
    c.stroke();
    c.restore();
  }
}
function storyUnder(c, p, g) {
  festival(c, p);
  if (p >= 0.16 && p < 0.445) {
    const glow = windowOf(p, 0.16, 0.19, 0.413, 0.445);
    c.save();
    c.globalAlpha = glow;
    for (let i = 1; i <= 3; i++) {
      const v = i / 4,
        goal = curve(g.porch, g.stone, v, height * 0.035),
        start = at("sparseocc", 0.1, -0.03);
      const pos = curve(
          start,
          goal,
          step(p, 0.16 + i * 0.012, 0.184 + i * 0.016),
          height * 0.034,
        ),
        w = Math.max(5, width * 0.015);
      poly(
        c,
        [
          [pos.x - w, pos.y],
          [pos.x + w * 0.42, pos.y - w * 0.23],
          [pos.x + w, pos.y],
          [pos.x - w * 0.35, pos.y + w * 0.2],
        ],
        ["#a1bfa4", "#e5b554", "#db9077"][i - 1],
      );
    }
    const span = step(p, 0.25, 0.35);
    for (let n = 0; n < 2; n++) {
      let pts = [];
      for (let j = 0; j <= 22; j++) {
        const q = curve(g.stone, g.bridge, (j / 22) * span, height * 0.025);
        pts.push([q.x, q.y + n * 3]);
      }
      stroke(c, pts, n ? "#deaf52" : "#536e8d", Math.max(1, width * 0.0018));
    }
    c.restore();
  }
  if (p > 0.41 && p < 0.615) {
    const u = step(p, 0.43, 0.555),
      s = Math.max(4, width * 0.008);
    for (let i = 0; i < 2; i++) {
      const x = g.pool.x + (i ? 1 : -1) * (1.6 + u * 3.8) * s,
        y = g.pool.y + s * (1.3 + i * 0.75);
      poly(
        c,
        [
          [x - s, y],
          [x + s, y],
          [x + s * 0.48, y + s * 0.57],
          [x - s * 0.48, y + s * 0.57],
        ],
        i ? "#458b9d" : "#be805f",
      );
      poly(
        c,
        [
          [x, y],
          [x, y - s],
          [x - s * 0.78, y],
        ],
        "#f1cc78",
      );
    }
  }
}
function littleRoom(c, x, y, s, open) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const color =
    journeyStart === null ? "#ce7049" : addresses[addressIndex].color;
  // A pool of lamplight keeps the same doorway visible on land and in the sky.
  const lamp = c.createRadialGradient(0, -0.42, 0.16, 0, -0.42, 1.28);
  lamp.addColorStop(0, "#fff2bda8");
  lamp.addColorStop(0.55, "#ffe3a265");
  lamp.addColorStop(1, "#fff3c100");
  c.fillStyle = lamp;
  c.fillRect(-1.3, -1.74, 2.6, 2.65);
  const wall = c.createLinearGradient(-0.60, -0.82, 0.54, 0.03);
  wall.addColorStop(0, "#fff1c5");
  wall.addColorStop(0.54, "#ffe5a9");
  wall.addColorStop(1, "#dcaf7c");
  // The navy plinth has the same exposed cut and lit rim as the paper ledges.
  poly(c, [[-0.78, 0.16], [0.69, 0.13], [0.88, -0.10], [0.87, -0.02],
           [0.70, 0.20], [-0.77, 0.22]], "#786957");
  poly(
    c,
    [
      [-0.94, -0.03],
      [0.88, -0.1],
      [0.69, 0.14],
      [-0.78, 0.17],
    ],
    "#385174",
  );
  poly(
    c,
    [
      [-0.64, -0.02],
      [-0.64, -0.78],
      [0.05, -1.18],
      [0.65, -0.78],
      [0.65, -0.04],
    ],
    wall,
  );
  // The overhanging roof casts onto the facade before the eave is drawn.
  poly(c, [[-0.62,-0.64],[-0.03,-1.10],[0.64,-0.68],[0.64,-0.57],
           [-0.02,-0.98],[-0.60,-0.54]], "#75553b33");
  poly(
    c,
    [
      [0.43, -0.02],
      [0.43, -0.76],
      [0.65, -0.78],
      [0.72, -0.06],
    ],
    "#ddaf7b",
  );
  poly(
    c,
    [
      [-0.83, -0.7],
      [-0.05, -1.31],
      [0.84, -0.76],
      [0.54, -0.66],
      [-0.04, -1.02],
      [-0.58, -0.62],
    ],
    color,
  );
  // A folded side wall and an upturned eave echo the planes of Porch’s shell.
  poly(
    c,
    [
      [0.65, -0.78],
      [0.88, -0.89],
      [0.86, -0.14],
      [0.65, -0.04],
    ],
    "#be946c",
  );
  poly(
    c,
    [
      [-0.05, -1.31],
      [0.17, -1.41],
      [0.98, -0.91],
      [0.84, -0.76],
    ],
    color,
  );
  poly(
    c,
    [
      [0.17, -1.41],
      [0.98, -0.91],
      [0.84, -0.76],
      [0.62, -0.92],
    ],
    "#584d642c",
  );
  poly(
    c,
    [
      [0.4, -1.21],
      [0.4, -1.53],
      [0.54, -1.55],
      [0.54, -1.1],
    ],
    "#b3684d",
  );
  poly(
    c,
    [
      [0.37, -1.55],
      [0.55, -1.6],
      [0.6, -1.53],
      [0.4, -1.48],
    ],
    "#675968",
  );
  for (let j = 0; j < 4; j++) {
    const x = 0.12 + j * 0.16,
      y = -1.26 + j * 0.105;
    stroke(
      c,
      [
        [x, y],
        [x + 0.19, y - 0.078],
      ],
      "#ffe2a24d",
      0.026,
    );
  }
  stroke(
    c,
    [
      [-0.82, -0.7],
      [-0.6, -0.63],
      [-0.05, -1.04],
    ],
    "#ffe3a4",
    0.045,
  );
  stroke(
    c,
    [
      [0.71, -0.51],
      [0.81, -0.56],
      [0.81, -0.34],
      [0.71, -0.3],
      [0.71, -0.51],
    ],
    "#6e7473",
    0.03,
  );
  mapleSeed(c, 0.03, -1.29, 0.17, t * 1.1);
  oval(c, 0, -0.3, 0.22, 0.28, "#ffcd63");
  poly(
    c,
    [
      [-0.21, -0.31],
      [0.21, -0.31],
      [0.21, -0.02],
      [-0.21, -0.02],
    ],
    "#ffdb78",
  );
  arch(c, -0.25, -0.02, 0.5, 0.62, "#934d3e");
  stroke(
    c,
    [
      [-0.57, -0.65],
      [-0.04, -1.05],
      [0.54, -0.69],
    ],
    "#7f5d59",
    0.033,
  );
  stroke(
    c,
    [
      [-0.65, -0.05],
      [0.65, -0.06],
    ],
    "#a76e49",
    0.044,
  );
  oval(c, 0.35, -0.54, 0.1, 0.12, "#77aeb3");
  if (open > 0.01) {
    poly(
      c,
      [
        [0.4, -0.68],
        [0.4 + 0.23 * open, -0.78],
        [0.4 + 0.23 * open, -0.43],
        [0.4, -0.42],
      ],
      color,
    );
  }
  if (journeyStart !== null)
    glyph(c, addresses[addressIndex].symbol, -0.02, -0.88, 0.16);
  c.restore();
}
// For two beats the house leaves a wet brushstroke. Its tip follows the actual handoffs.
function paintPassage(c, p, size) {
  if (p <= 0.18 || p >= 0.92) return;
  const points = [];
  for (let j = 0; j <= 14; j++) {
    const q = trip(Math.max(0.18, p - (1 - j / 14) * 0.052)).room;
    points.push([q.x, q.y + 0.07 * size]);
  }
  c.save();
  c.globalAlpha = 0.55 * windowOf(p, 0.18, 0.2, 0.88, 0.92);
  stroke(c, points, "#a6704a", size * 0.16);
  stroke(c, points, "#ffe6a2", size * 0.09);
  for (let j = 1; j < 12; j += 4) {
    const [x, y] = points[j];
    oval(c, x, y, 1.5, 1.5, "#fff5cc");
  }
  c.restore();
}

function storyOver(c, p, g, riverLine, paint = true) {
  const d = addresses[addressIndex];
  const size = Math.max(17, Math.min(38, width * 0.045));
  const arrived = p >= 1;
  const idle = journeyStart === null;
  const landing = step(p, 0.865, 1);
  if (paint) {
  if (p > 0 && p < 1) {
    // A broad, translucent wash quiets the busy painting around the handoff.
    c.save();
    c.globalAlpha = windowOf(p, 0, 0.12, 0.87, 1);
    const light = c.createRadialGradient(
      g.room.x,
      g.room.y,
      size,
      g.room.x,
      g.room.y,
      Math.max(width, height) * 0.62,
    );
    light.addColorStop(0, "#ffedba00");
    light.addColorStop(0.4, "#46516a0a");
    light.addColorStop(1, "#333b652d");
    c.fillStyle = light;
    c.fillRect(0, 0, width, height);
    c.restore();
  }
  paintPassage(c, p, size);
  if (!idle) seedFlight(c, p, g, size);
  if (landing > 0) wishPages(c, g.destination, size, landing);
  littleRoom(c, g.room.x, g.room.y, size * (1 - 0.22 * landing), landing);
  if (landing > 0) wishScene(c, d.symbol, g.destination, size, landing, t);

  }
  const box = $("addresses");
  box.hidden = !idle && !arrived && !townDay.automaticWish;
  if (!box.hidden) {
    // Clamp the label, while leaving its doorway target at the actual painted door.
    box.style.setProperty("--door-x", g.room.x + "px");
    box.style.left = g.room.x + "px";
    box.style.setProperty("--right-space", width - g.room.x + "px");
    box.style.top = g.room.y + size * 0.15 + "px";
  }
  $("replay").hidden = idle || !!riverLine;
  const ferryLine = skyFerry.draw(c, g);
  const phases = [
    "Porch opens the little room. In goes your wish.",
    "Pip lays stones under its feet.",
    "Shuttle weaves a bridge to the water.",
    "Prism clears a path through the harbor.",
    "Isle dives to pick up the house.",
    "All aboard for " + d.name + "!",
    "The front door opens…",
    d.ending,
  ];
  let beat = moments.length - 1;
  while (beat > 0 && p < moments[beat]) beat--;
  const line =
    riverLine || ferryLine ||
    (idle ? "Porch built a spare room. Who needs it?" : phases[beat]);
  if (line !== lastLine) {
    document.querySelector(".festival-line strong").textContent = riverLine ? "By the river" : ferryLine
      ? "Sky ferry"
      : idle
        ? "The spare room"
        : arrived
          ? d.name
          : d.wish;
    $("news").setAttribute("aria-live",(ferryLine?skyFerry.scheduled:!riverLine&&townDay.automaticWish)?"off":"polite");
    $("news").textContent = line;
    lastLine = line;
  }
  const label = arrived ? "Make another wish" : "Make a wish";
  if ($("addressBtn").textContent !== label)
    $("addressBtn").textContent = label;
}
function initAddresses() {
  const dialog = $("address"),
    button = $("addressBtn");
  for (const i of [1, 0, 2]) {
    const d = addresses[i];
    const ticket = document.createElement("button");
    ticket.className = "ticket";
    const seal = document.createElement("canvas");
    seal.width = 156;
    seal.height = 112;
    seal.setAttribute("aria-hidden", "true");
    const ink = seal.getContext("2d");
    ink.scale(2, 2);
    const center = { x: 48, y: 43 };
    wishPages(ink, center, 16, 1);
    wishScene(ink, d.symbol, center, 16, 1, 0);
    const info = document.createElement("span"),
      name = document.createElement("strong"),
      stop = document.createElement("small");
    name.textContent = d.wish;
    stop.textContent = d.name;
    info.append(name, stop);
    ticket.append(seal, info);
    ticket.onclick = () => {
      townDay.wish(i,true);
      dialog.close();
      render();
      $("live").textContent = paused
        ? d.ending
        : d.wish + ". The house is on its way.";
    };
    $("tickets").append(ticket);
  }
  button.onclick = () => dialog.showModal();
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    (button.closest("[hidden]") ? $("replay") : button).focus({
      preventScroll: true,
    });
  });
}
