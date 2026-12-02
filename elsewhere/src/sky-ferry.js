// The ferry uses the town clock and the residents' live positions on both paintings.
const skyFerry = (() => {
  const dock = $("ferry-dock"),
    chart = $("ferry-chart");
  const routes = {
    litefusion: {
      name: "Porch",
      color: "#e4a34b",
      pale: "#fff1b8",
      dark: "#92542e",
      sewing: "Porch folds a spare roof into a sail.",
      ending: "Isle has company. The goldfish learned to fly.",
    },
    dualattention: {
      name: "Shuttle",
      color: "#55a9ab",
      pale: "#dcf4dc",
      dark: "#2a637c",
      sewing: "Shuttle borrows two threads from the bridge.",
      ending: "A silver shoal swims in Isle’s wake.",
    },
  };
  const arrivals = new Set();
  let pilot = "",
    departed = null,
    stillArrival = "", scheduled = false;

  function skiff(c, x, y, size, tilt, route, sail) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(size, size);
    // Warm paper, a cool reverse side, and a narrow unprinted crease.
    poly(
      c,
      [
        [-1, -0.17],
        [-0.27, -0.02],
        [-0.1, -0.67],
        [0.2, -0.05],
        [1, -0.28],
        [0.38, 0.25],
        [-0.55, 0.25],
      ],
      "#554537",
    );
    poly(
      c,
      [
        [-0.96, -0.14],
        [-0.22, 0.0],
        [-0.1, -0.62],
        [0.2, -0.03],
        [0.95, -0.24],
        [0.35, 0.2],
        [-0.53, 0.21],
      ],
      "#fff0bd",
    );
    poly(
      c,
      [
        [-0.96, -0.14],
        [0.03, 0.06],
        [-0.53, 0.21],
      ],
      "#dc9954",
    );
    poly(
      c,
      [
        [-0.1, -0.62],
        [0.2, -0.03],
        [-0.22, 0],
      ],
      "#e5b978",
    );
    poly(
      c,
      [
        [-0.53, 0.21],
        [0.95, -0.24],
        [0.35, 0.2],
      ],
      "#b75b3e",
    );
    stroke(
      c,
      [
        [-0.49, 0.18],
        [0.87, -0.2],
      ],
      "#ffdfa0",
      0.035,
    );
    if (sail > 0) {
      c.save();
      c.translate(0.03, -0.06);
      c.scale(1, sail);
      poly(
        c,
        [
          [0, 0],
          [0, -1.03],
          [0.62, -0.23],
        ],
        route.color,
      );
      poly(
        c,
        [
          [0, -1.03],
          [0.2, -0.32],
          [0.62, -0.23],
        ],
        route.pale,
      );
      if (route === routes.dualattention)
        for (let j = 1; j < 5; j++)
          stroke(
            c,
            [
              [0.016, -0.94 + j * 0.14],
              [j * 0.08, -0.94 + j * 0.17],
            ],
            route.dark,
            0.026,
          );
      stroke(
        c,
        [
          [0, 0.02],
          [0, -1.12],
        ],
        route.dark,
        0.036,
      );
      poly(
        c,
        [
          [0, -1.12],
          [-0.3, -1.04],
          [0, -0.97],
        ],
        "#c65944",
      );
      c.restore();
    }
    c.restore();
  }

  function fish(c, x, y, size, heading, route, beat) {
    c.save();
    c.translate(x, y);
    c.scale(heading * size, size);
    c.rotate(0.12 * Math.sin(beat));
    poly(
      c,
      [
        [-0.6, 0],
        [-1.3, -0.42],
        [-1.08, 0.46],
      ],
      route.color,
    );
    oval(c, 0, 0, 0.75, 0.29, route.color, -0.08);
    oval(c, 0.05, -0.09, 0.48, 0.09, route.pale, -0.1);
    oval(c, 0.44, -0.05, 0.075, 0.075, route.dark);
    c.restore();
  }

  function draw(c, g) {
    if(typeof solidWorld!=="undefined" && solidWorld.ready){
      const elapsed=departed===null?0:t-departed;
      if(departed!==null&&elapsed>=9.3)arrivals.add(pilot);
      if(departed!==null&&elapsed>=14.6){departed=null;dock.classList.remove("at-sea");}
      solidWorld.route({pilot:departed===null?"":pilot,elapsed,arrivals});
      if(departed===null)return paused?stillArrival:"";
      const route=routes[pilot];
      return elapsed<2.4?"A paper boat sets out for "+route.name+".":elapsed<3.8?route.sewing:elapsed<9.3?"The river takes the scenic route. Up.":route.ending;
    }
    const wh = residents.get("getok");
    for (const key of arrivals) {
      const route = routes[key],
        side = key === "litefusion" ? -1 : 1;
      for (let i = 0; i < 4; i++) {
        const beat = t * 0.95 + i * 0.7;
        fish(
          c,
          g.whale.x + side * wh.w * (0.4 + i * 0.115) + Math.cos(beat) * 4,
          g.whale.y + wh.h * (0.17 + 0.09 * Math.sin(beat)) + i * 1.7,
          Math.max(2.4, wh.w * (0.043 - i * 0.004)),
          -side,
          route,
          beat,
        );
      }
    }
    if (departed === null) return paused ? stillArrival : "";
    const elapsed = t - departed,
      route = routes[pilot];
    const from = {
      x: width * (portrait ? 0.34 : 0.31),
      y: height * (portrait ? 0.855 : 0.858),
    };
    const guide = at(pilot, 0.36, -0.04);
    const to = { x: g.whale.x + 0.46 * wh.w, y: g.whale.y + 0.24 * wh.h };
    const transit = step(elapsed, 3.3, 9.3),
      pickup = step(elapsed, 0.1, 2.65);
    function position(u) {
      if (u <= 0) return curve(from, guide, pickup, height * 0.025);
      const pt = curve(guide, to, u, height * 0.11);
      pt.x +=
        Math.sin(u * Math.PI * 2) *
        width *
        (pilot === "litefusion" ? 0.07 : -0.1);
      return pt;
    }
    const boat = position(transit);
    if (transit > 0) {
      const pts = [];
      const fade = 1 - step(elapsed, 9.1, 11.2);
      c.save();
      c.globalAlpha = fade;
      for (let j = 0; j <= 34; j++) {
        const u =
          Math.max(0, transit - 0.48) + (Math.min(0.48, transit) * j) / 34;
        const pt = position(u);
        pts.push([pt.x, pt.y + 3]);
      }
      stroke(c, pts, "rgba(82,158,173,.39)", Math.max(4, width * 0.008));
      stroke(c, pts, route.pale, 1.3);
      for (let i = 1; i <= 4; i++) {
        const u = transit - i * 0.057;
        if (u <= 0) continue;
        const pt = position(u),
          ahead = position(u + 0.01);
        fish(
          c,
          pt.x,
          pt.y + 5 * Math.sin(t * 2 + i),
          Math.max(3, width * 0.008),
          ahead.x >= pt.x ? 1 : -1,
          route,
          t + i,
        );
      }
      c.restore();
    }
    c.save();
    c.globalAlpha = 1 - step(elapsed, 9.3, 10.6);
    skiff(
      c,
      boat.x,
      boat.y + Math.sin(t * 3) * 1.3,
      Math.max(13, Math.min(25, width * 0.031)),
      -0.15 * Math.sin(transit * Math.PI * 2),
      route,
      step(elapsed, 2.4, 3.4),
    );
    c.restore();
    if (elapsed >= 9.3 && !arrivals.has(pilot)) arrivals.add(pilot);
    if (elapsed >= 12) {
      departed = null;
      dock.classList.remove("at-sea");
      return;
    }
    return elapsed < 2.4
      ? "A paper boat sets out for " + route.name + "."
      : elapsed < 3.8
        ? route.sewing
        : elapsed < 9.3
          ? "The river takes the scenic route. Up."
          : route.ending;
  }

  // A little pilot chart: the two channels meet at the whale's harbor.
  function drawChart(highlight) {
    const c = $("ferry-map").getContext("2d");
    c.save();
    c.scale(2, 2);
    c.clearRect(0, 0, 320, 102);
    const sea = c.createLinearGradient(0, 0, 300, 102);
    sea.addColorStop(0, "#e8eee0");
    sea.addColorStop(1, "#d2e2db");
    c.fillStyle = sea;
    c.fillRect(0, 0, 320, 102);
    for (let j = 0; j < 7; j++) {
      c.beginPath();
      c.moveTo(-18, 41 + j * 9);
      c.bezierCurveTo(60, 68 + j * 11, 158, 22 + j * 7, 335, 55 + j * 8);
      c.strokeStyle = "#88a89a55";
      c.lineWidth = 0.7;
      c.stroke();
    }
    for (const key of ["litefusion", "dualattention"]) {
      const porch = key === "litefusion";
      c.save();
      c.globalAlpha = !highlight || highlight === key ? 1 : 0.26;
      c.lineWidth = highlight === key ? 2.2 : 1.35;
      c.strokeStyle = routes[key].dark;
      c.setLineDash([4, 3]);
      c.beginPath();
      c.moveTo(30, 77);
      if (porch) c.bezierCurveTo(137, 96, 194, 97, 271, 26);
      else c.bezierCurveTo(96, -18, 178, 34, 271, 26);
      c.stroke();
      c.fillStyle = routes[key].dark;
      c.font = "italic 14px Georgia";
      c.fillText(routes[key].name, porch ? 151 : 90, porch ? 78 : 22);
      c.restore();
    }
    skiff(c, 29, 76, 11, -0.08, routes.litefusion, 0.9);
    const whale = residents.get("getok")?.img;
    if (whale?.naturalWidth) c.drawImage(whale, 257, 6, 45, 34);
    c.fillStyle = "#365a62";
    c.font = "italic 14px Georgia";
    c.fillText("Isle", 274, 54);
    c.restore();
  }

  chart.querySelectorAll("[data-guide]").forEach((b) => {
    b.addEventListener("pointerenter", () => drawChart(b.dataset.guide));
    b.addEventListener("pointerleave", () => drawChart());
    b.addEventListener("focus", () => drawChart(b.dataset.guide));
    b.addEventListener("blur", () => drawChart());
  });
  const icon = dock.querySelector("canvas").getContext("2d");
  skiff(icon, 60, 49, 45, -0.06, routes.litefusion, 0);
  dock.onclick = () => {
    const question = $("ferry-question");
    if (arrivals.size === 2)
      question.textContent =
        "Gold and silver, swimming side by side. Shall we sail again?";
    else if (arrivals.size)
      question.textContent = arrivals.has("litefusion")
        ? "The goldfish made it. Shall we bring their silver cousins?"
        : "The silver fish made it. Shall we bring their golden cousins?";
    for (const b of chart.querySelectorAll("[data-guide]")) {
      const key = b.dataset.guide;
      b.querySelector("img").src = art[key];
      b.querySelector(".sailing-mark").hidden = !arrivals.has(key);
    }
    drawChart();
    chart.showModal();
  };
  chart.querySelector(".close").onclick = () => chart.close();
  function returnToDock(){
    departed=null;dock.classList.remove("at-sea");
  }
  function sail(key,regularService=false){
    pilot=key;scheduled=regularService;
    stillArrival=paused?routes[key].ending:"";
    departed=paused?null:t;
    if(paused)arrivals.add(key);
    dock.classList.toggle("at-sea",!paused);
  }
  chart.querySelectorAll("[data-guide]").forEach(b=>{
    b.onclick=()=>{
      townDay.yieldStage();riverbank.leave();sail(b.dataset.guide);
      chart.close();render();
      $("live").textContent=paused?routes[pilot].ending:"Sailing with "+routes[pilot].name+".";
    };
  });
  chart.addEventListener("close", () => dock.focus({ preventScroll: true }));
  return { draw,sail,returnToDock,get sailing(){return departed!==null;},get scheduled(){return scheduled&&departed!==null;}, clearStillArrival() { stillArrival = ""; } };
})();
