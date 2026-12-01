// Each address changes the guest room, the whale's search, its flight, and the arrival.
const addresses = [
  {
    name: "Sun Orchard",
    wish: "I want to pick breakfast from the sun.",
    color: "#eab134",
    symbol: "fruit",
    x: 0.23,
    y: 0.285,
    tx: 0.24,
    ty: 0.312,
    ending: "The first orange rises like a little sun.",
  },
  {
    name: "Moon Pier",
    wish: "I want the moon to sleep in my spare room.",
    color: "#8892be",
    symbol: "moon",
    x: 0.86,
    y: 0.303,
    tx: 0.85,
    ty: 0.321,
    ending: "A sleepy moon ties its boat to the front step.",
  },
  {
    name: "Rain Library",
    wish: "I want a roof where stories fall like rain.",
    color: "#589b9b",
    symbol: "book",
    x: 0.55,
    y: 0.223,
    tx: 0.57,
    ty: 0.21,
    ending: "The rain comes down in books. The windows open.",
  },
];
const journeySeconds = 32;
let journeyStart = -0.7,
  addressIndex = 0,
  lastLine = "";
const moments = [0, 0.13, 0.235, 0.36, 0.49, 0.59, 0.72, 0.86, 0.95];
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
  const p = (t - journeyStart) / journeySeconds;
  return p - Math.floor(p);
}
function cueMission(key) {
  if (Object.hasOwn(missions, key))
    journeyStart = t - missions[key] * journeySeconds;
}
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
  const porch = at("litefusion", -0.02, 0.26),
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
  const color = addresses[addressIndex].color;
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
    "#ffe5a9",
  );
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
  mapleSeed(c, 0.03, -1.29, 0.17, t * 1.1);
  arch(c, -0.24, -0.02, 0.47, 0.58, "#ad533d");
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
  glyph(c, addresses[addressIndex].symbol, -0.02, -0.93, 0.16);
  c.restore();
}
function arrival(c, p, g) {
  if (p < 0.844) return;
  const kind = addresses[addressIndex].symbol,
    r = Math.min(15, Math.max(6, width * 0.014)),
    growth = step(p, 0.845, 0.94);
  const x = g.destination.x,
    y = g.destination.y;
  c.save();
  c.globalAlpha = windowOf(p, 0.844, 0.87, 0.982, 1);
  if (kind === "fruit") {
    for (let j = 0; j < 5; j++) {
      const h = bound(growth * 1.45 - j * 0.085),
        a = -2.83 + j * 0.525;
      const tip = {
        x: x + Math.cos(a) * r * (1.1 + h * 2.55),
        y: y + Math.sin(a) * r * (1.2 + h * 2.7),
      };
      stroke(
        c,
        [
          [x, y],
          [x + Math.cos(a) * r * 0.75, y - r * 0.85],
          [tip.x, tip.y],
        ],
        "#849465",
        Math.max(0.8, r * 0.11),
      );
      glyph(c, kind, tip.x, tip.y, r * 0.52 * h);
    }
  } else if (kind === "moon") {
    const dx = (1 - growth) * r * 4,
      mx = x + r * 2.85 + dx,
      my = y - r * (0.23 + 0.09 * Math.sin(t * 1.6));
    stroke(
      c,
      [
        [x + r * 0.45, y],
        [mx - r * 0.68, my + r * 0.67],
        [mx, my + r * 0.22],
      ],
      "#99794d",
      1,
    );
    c.fillStyle = "#4a648e";
    c.beginPath();
    c.moveTo(mx - r * 1.35, my + r * 0.3);
    c.quadraticCurveTo(mx, my + r * 1.8, mx + r * 1.3, my + r * 0.16);
    c.closePath();
    c.fill();
    glyph(c, "moon", mx, my - r * 0.38, r * 0.96);
    oval(c, mx + r * 1.4, my + r * 0.78, r * 0.71, r * 0.05, "#9db7bb");
  } else {
    const shelfY = y + r * 0.42;
    stroke(
      c,
      [
        [x - r * 2.5, shelfY],
        [x + r * 2.5, shelfY],
      ],
      "#7c755b",
      Math.max(1, r * 0.16),
    );
    for (let j = 0; j < 7; j++) {
      const u = bound(growth * 1.85 - j * 0.12),
        bx = x + (j - 3) * r * 0.64 + Math.sin(u * Math.PI * 2 + j) * r * 0.3,
        by = shelfY - r * 0.3 - (1 - u) * r * (4 + (j % 3));
      glyph(c, "book", bx, by, r * (0.36 + u * 0.09));
    }
  }
  c.restore();
}
function storyOver(c, p, g) {
  const d = addresses[addressIndex],
    s = Math.max(12, Math.min(33, width * 0.029)),
    size =
      s * (0.18 + 0.82 * step(p, 0.14, 0.19)) * (1 - 0.22 * step(p, 0.6, 0.72));
  c.save();
  c.globalAlpha = windowOf(p, 0.139, 0.163, 0.974, 1);
  littleRoom(c, g.room.x, g.room.y, size, step(p, 0.84, 0.93));
  c.restore();
  seedFlight(c, p, g, s);
  arrival(c, p, g);
  const lines = [
    "Hmm found a seed that falls up.",
    "It lands on Porch. Out pops a spare room.",
    "Pip lays stones only where the room will step.",
    "Shuttle ties the last two stones together.",
    "Prism lets the fish go first. The harbor clears.",
    "Isle looks for the cloud that fits the wish.",
    "Next stop, " + d.name + ". All rooms aboard!",
    "Welcome home, " + d.name + ".",
    d.ending,
  ];
  let index = 0;
  while (index + 1 < moments.length && moments[index + 1] <= p) index++;
  const ferryLine = skyFerry.draw(c, g);
  const line = ferryLine || lines[index];
  if (line !== lastLine) {
    document.querySelector(".festival-line strong").textContent = ferryLine ? "Sky ferry" : "Moving Day";
    $("news").textContent = line;
    lastLine = line;
  }
}
function initAddresses() {
  const dialog = $("address"),
    button = $("addressBtn");
  addresses.forEach((d, i) => {
    const ticket = document.createElement("button");
    ticket.className = "ticket";
    ticket.style.setProperty("--paint", d.color);
    const seal = document.createElement("i"),
      info = document.createElement("span"),
      name = document.createElement("strong"),
      wish = document.createElement("small");
    name.textContent = d.name;
    wish.textContent = d.wish;
    info.append(name, wish);
    ticket.append(seal, info);
    ticket.onclick = () => {
      addressIndex = i;
      journeyStart = t;
      lastLine = "";
      dialog.close();
      render();
    };
    $("tickets").append(ticket);
  });
  button.onclick = () => dialog.showModal();
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => button.focus());
}
