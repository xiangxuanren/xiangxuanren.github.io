// The river keeps its own afternoon. Looking at a paper stops the town clock,
// and the wish and ferry stories have the stage whenever they are travelling.
const riverbank = (() => {
  const seat = $("river-seat"),
    next = $("river-next");
  const stills = [8.9, 18.5, 25.3, 32];
  let elapsed = 0,
    previousTick = 0,
    presence = 1,
    seated = false;
  const cycleLength = 47;
  function sit(on) {
    seated = on;
    world.classList.toggle("by-the-river", on);
    seat.setAttribute("aria-pressed", String(on));
    seat.querySelector("span").textContent = on ? "Stand up" : "Sit awhile";
  }
  seat.onclick = () => {
    if(!seated){townDay.yieldStage();if(skyFerry.sailing)skyFerry.returnToDock();}
    sit(!seated);
    if (seated) {
      if (paused) elapsed = stills[0];
      else if (elapsed > 32 && elapsed < 36) elapsed = 32;
      skyFerry.clearStillArrival();
    } else if (elapsed >= 28) elapsed = 36;
    previousTick = t;
    render();
  };
  next.onclick = () => {
    elapsed = stills.find((second) => second > elapsed + 0.1) ?? stills[0];
    render();
  };

  function scene(p) {
    const busy =
      (journeyStart !== null && p < 1) ||
      $("ferry-dock").classList.contains("at-sea");
    const dt = Math.max(0, t - previousTick);
    previousTick = t;
    const fade = paused ? 1 : dt;
    presence = bound(presence + (busy ? -fade : fade));
    if (busy && seated) sit(false);
    seat.hidden = busy && !townDay.automaticWish && !skyFerry.sailing;
    next.hidden = !seated || !paused;
    if (!busy && !$("planet-welcome")?.open) {
      elapsed =
        seated && elapsed <= stills.at(-1)
          ? Math.min(stills.at(-1), elapsed + dt)
          : (elapsed + dt) % cycleLength;
    }
    const s = Math.max(14, Math.min(33, width * 0.036, height * 0.049));
    const bank = {
      x: width * (portrait ? 0.58 : 0.56),
      y: height * (portrait ? 0.865 : 0.917),
    };
    const bloom = at("occgen", -0.5, 0.3);
    const flower = { x: bloom.x - s * 0.2, y: bloom.y - s * 0.82 };
    const landing = { x: bank.x - s * 1.72, y: bank.y - s * 0.2 };
    const boarding = at("untrack", 0, 0.35);
    const time = elapsed;
    const drift = step(time, 20, 28);
    const boat = curve(boarding, landing, drift, height * 0.016);
    boat.y += 1.2 * Math.sin(time * 1.4);
    const ride = windowOf(time, 16.9, 20, 36, 42) * presence;
    if (!next.hidden) {
      const again = elapsed >= stills.at(-1);
      next.textContent = again ? "Again" : "Next";
      next.setAttribute("aria-label", again ? "Watch again" : "Next moment");
    }
    let line = "";
    if (seated) {
      line =
        time >= 36
          ? "Comma slips back into the river."
          : time < 10.6
            ? "Hmm brings a cloud to water Bloom’s poppy."
            : time < 20
              ? "Bloom lends Comma a petal. Even a swimmer gets tired."
              : time < 28
                ? "Echo leaves a light on by the shore."
                : "Comma rests her wings. The other seat is yours.";
    }
    return { s, bank, flower, boarding, boat, ride, time, line };
  }

  // All the small things use the same mineral blues, vermilion and gilded edges as the town.
  function brush(c, points, ink, weight) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    c.bezierCurveTo(...points.slice(2));
    c.strokeStyle = ink;
    c.lineWidth = weight;
    c.lineCap = "round";
    c.stroke();
  }
  function paintBench(c, light) {
    const teal = "#346d74",
      edge = "#244852",
      brass = "#d2a05b";
    oval(c, 0.04, 0.05, 1.15, 0.095, "#866b553d");
    for (const x of [-0.7, 0.66]) {
      brush(
        c,
        [x, -0.97, x + 0.09, -0.66, x - 0.11, -0.1, x - 0.19, 0.02],
        edge,
        0.075,
      );
      brush(c, [x, -0.4, x, -0.22, x + 0.2, -0.1, x + 0.23, 0.02], teal, 0.074);
      oval(c, x - 0.18, 0.028, 0.11, 0.036, brass);
    }
    for (let i = 0; i < 2; i++) {
      const y = -0.91 + i * 0.18;
      c.beginPath();
      c.moveTo(-0.88, y);
      c.bezierCurveTo(-0.49, y + 0.08, 0.49, y + 0.02, 0.86, y - 0.065);
      c.lineTo(0.87, y + 0.05);
      c.bezierCurveTo(0.42, y + 0.17, -0.46, y + 0.2, -0.89, y + 0.12);
      c.closePath();
      c.fillStyle = i ? "#49828a" : teal;
      c.fill();
      brush(
        c,
        [-0.82, y + 0.02, -0.48, y + 0.09, 0.44, y + 0.05, 0.81, y - 0.044],
        "#c2d6b5",
        0.028,
      );
    }
    poly(
      c,
      [
        [-0.82, -0.43],
        [0.73, -0.46],
        [0.96, -0.34],
        [-0.99, -0.31],
      ],
      "#699a93",
    );
    poly(
      c,
      [
        [-0.99, -0.31],
        [0.96, -0.34],
        [0.95, -0.25],
        [-0.97, -0.23],
      ],
      edge,
    );
    poly(
      c,
      [
        [-0.63, -0.44],
        [-0.07, -0.46],
        [0.03, -0.34],
        [-0.79, -0.32],
      ],
      "#eab366",
    );
    for (const x of [-0.69, 0.67]) oval(c, x, -0.82, 0.032, 0.032, brass);
    // A curved reed serves as a lamppost.
    brush(
      c,
      [1.02, 0.02, 1.02, -0.7, 1.46, -1.98, 0.82, -1.72],
      "#596a5b",
      0.065,
    );
    stroke(
      c,
      [
        [0.83, -1.72],
        [0.81, -1.53],
      ],
      brass,
      0.042,
    );
    lamp(c, 0.81, -1.39, 0.26, light);
  }

  function lamp(c, x, y, r, light) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    if (light > 0) {
      const glow = c.createRadialGradient(0, 0, 0.12, 0, 0, 3.4);
      glow.addColorStop(0, "#fff0a6");
      glow.addColorStop(0.35, "#ffc66c91");
      glow.addColorStop(1, "#ffcd7300");
      c.globalAlpha *= light;
      c.fillStyle = glow;
      c.fillRect(-3.4, -3.4, 6.8, 6.8);
      c.globalAlpha = 1;
    }
    poly(
      c,
      [
        [-0.65, -0.45],
        [0, -0.95],
        [0.66, -0.44],
        [0.47, 0.55],
        [0, 0.79],
        [-0.49, 0.45],
      ],
      "#546f76",
    );
    poly(
      c,
      [
        [-0.45, -0.36],
        [0.43, -0.36],
        [0.31, 0.42],
        [0.02, 0.61],
        [-0.35, 0.38],
      ],
      light > 0.25 ? "#ffe69c" : "#bcc6b2",
    );
    stroke(
      c,
      [
        [0, -0.4],
        [0, 0.54],
      ],
      "#bc945b",
      0.08,
    );
    c.restore();
  }

  function wateringCloud(c, angle) {
    c.rotate(angle);
    brush(c, [0.45, 0.04, 1.15, -0.94, 1.46, 0.32, 0.5, 0.33], "#648796", 0.14);
    brush(c, [0.48, -0.01, 1.14, -0.8, 1.3, 0.22, 0.55, 0.25], "#fae3ae", 0.04);
    poly(
      c,
      [
        [-0.42, 0.13],
        [-0.94, 0.2],
        [-1.44, -0.24],
        [-1.57, -0.17],
        [-1.06, 0.54],
        [-0.37, 0.43],
      ],
      "#8bb7be",
    );
    oval(c, -1.52, -0.19, 0.2, 0.065, "#d5b26d", -0.45);
    const wash = c.createLinearGradient(0, -0.68, 0, 0.58);
    wash.addColorStop(0, "#fff3d9");
    wash.addColorStop(0.44, "#e9deb9");
    wash.addColorStop(1, "#83a8b1");
    c.beginPath();
    c.moveTo(-0.81, 0.01);
    c.bezierCurveTo(-0.93, -0.3, -0.72, -0.55, -0.45, -0.42);
    c.bezierCurveTo(-0.22, -1.0, 0.32, -0.88, 0.43, -0.47);
    c.bezierCurveTo(1.07, -0.52, 1.03, 0.21, 0.61, 0.38);
    c.bezierCurveTo(0.21, 0.62, -0.54, 0.64, -0.81, 0.01);
    c.fillStyle = wash;
    c.fill();
    brush(c, [-0.68, 0.2, -0.34, 0.5, 0.31, 0.52, 0.6, 0.29], "#f6d589", 0.065);
  }

  // The same curved stroke changes from a poppy petal to the hull of the boat.
  function petal(c, fold) {
    const lip = -0.68 + fold * 0.53;
    const paint = c.createLinearGradient(0, -0.6, 0, 0.44);
    paint.addColorStop(0, "#ffd294");
    paint.addColorStop(0.35, "#f78769");
    paint.addColorStop(1, "#b94953");
    c.beginPath();
    c.moveTo(-1.02, -0.3);
    c.bezierCurveTo(-0.78, lip - 0.16, -0.33, lip - 0.18, -0.08, lip);
    c.bezierCurveTo(0.29, lip - 0.26, 0.59, lip + 0.07, 0.98, -0.41);
    c.bezierCurveTo(0.77, 0.36, -0.57, 0.61, -1.02, -0.3);
    c.fillStyle = paint;
    c.fill();
    brush(
      c,
      [-0.9, -0.2, -0.49, 0.23, 0.39, 0.32, 0.86, -0.22],
      "#ffd99a",
      0.055,
    );
  }

  // Comma’s flight feathers meet in a single folded wing when she tucks her head.
  function restingSwallow(c, a, tuck) {
    c.save();
    c.globalAlpha *= tuck;
    c.translate(-a.w * 0.03, a.h * 0.18);
    const scale = a.w * 0.39;
    c.scale(scale, scale * (1 + 0.018 * Math.sin(t * 1.45)));
    poly(
      c,
      [
        [-0.28, 0.02],
        [-1.12, -0.27],
        [-0.71, 0.02],
        [-1.18, 0.14],
        [-0.3, 0.24],
      ],
      "#2d466b",
    );
    const coat = c.createLinearGradient(-0.3, -0.42, 0.27, 0.31);
    coat.addColorStop(0, "#497fa1");
    coat.addColorStop(0.46, "#365a86");
    coat.addColorStop(0.52, "#f2c28b");
    coat.addColorStop(1, "#fff0be");
    oval(c, 0.04, 0.0, 0.69, 0.39, coat, 0.06);
    oval(c, 0.4, -0.2, 0.32, 0.31, "#385f83", -0.32);
    oval(c, 0.49, -0.095, 0.19, 0.11, "#df8b5c", -0.28);
    poly(
      c,
      [
        [0.51, -0.14],
        [0.66, -0.12],
        [0.52, -0.02],
      ],
      "#896550",
    );
    c.beginPath();
    c.moveTo(0.4, -0.09);
    c.bezierCurveTo(0, -0.52, -0.36, -0.22, -0.91, -0.05);
    c.bezierCurveTo(-0.52, 0.2, -0.1, 0.38, 0.4, -0.09);
    c.fillStyle = "#315785";
    c.fill();
    brush(
      c,
      [-0.8, -0.05, -0.52, -0.06, -0.16, 0.1, 0.12, -0.04],
      "#8caeae",
      0.048,
    );
    brush(
      c,
      [0.44, -0.2, 0.49, -0.15, 0.53, -0.16, 0.56, -0.2],
      "#182f4c",
      0.04,
    );
    c.restore();
  }

  function paint(c, a) {
    const { s, time, bank, flower, boarding, boat } = a;
    const lampOn = presence * windowOf(time, 23, 26, 38, 43);
    c.save();
    c.translate(bank.x, bank.y);
    c.scale(s, s);
    if (lampOn > 0) {
      c.save();
      c.scale(1, 0.24);
      c.globalAlpha = lampOn * 0.6;
      const pool = c.createRadialGradient(0, 0, 0.12, 0, 0, 2.4);
      pool.addColorStop(0, "#ffda87");
      pool.addColorStop(0.55, "#ffe3ac99");
      pool.addColorStop(1, "#ffe6ae00");
      oval(c, 0, 0, 2.4, 2.4, pool);
      c.restore();
    }
    paintBench(c, lampOn);
    c.restore();
    const head = { x: flower.x, y: flower.y };
    const open = presence * windowOf(time, 6.9, 10.75, 38, 44);
    c.save();
    c.translate(head.x, head.y);
    c.scale(s, s);
    brush(c, [-0.23, 0.94, 0.0, 0.77, -0.31, 0.29, 0, 0], "#526e61", 0.06);
    oval(c, -0.31, 0.55, 0.25, 0.085, "#759c7e", 0.5);
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate((i - 1) * (0.13 + open * 0.64));
      c.translate(0, -0.1 - open * 0.07);
      c.scale(0.22 + open * 0.28, 0.65 + open * 0.22);
      if (i === 2)
        c.globalAlpha = 1 - step(time, 10.6, 12.3) + step(time, 40, 45);
      petal(c, 0);
      c.restore();
    }
    oval(c, 0, 0.01, 0.09 + open * 0.07, 0.09, "#6c5148");
    c.restore();

    const cloudOpacity = presence * windowOf(time, 0.3, 1.6, 9.8, 12.7);
    if (cloudOpacity > 0) {
      const origin = at("cudam", 0.41, -0.29);
      const target = { x: head.x + s * 0.78, y: head.y - s * 2.5 };
      const pos = curve(origin, target, step(time, 1.4, 7.1), height * 0.13);
      pos.y += s * 0.07 * Math.sin(time * 1.8);
      const tip = windowOf(time, 6.5, 7.8, 9.9, 11.2);
      c.save();
      c.globalAlpha = cloudOpacity;
      c.translate(pos.x, pos.y);
      c.scale(s * 0.74, s * 0.74);
      wateringCloud(c, -0.42 * tip);
      c.restore();
      if (tip > 0) {
        for (let j = 0; j < 8; j++) {
          const u = (time * 1.18 + j * 0.381) % 1;
          const drop = curve(
            { x: pos.x - s * 1.05, y: pos.y + s * 0.32 },
            head,
            u,
            s * 0.08,
          );
          c.save();
          c.globalAlpha = presence * tip * Math.sin(Math.PI * u);
          const x = drop.x + s * 0.14 * Math.sin(j * 8);
          stroke(
            c,
            [
              [x, drop.y],
              [x - 0.75, drop.y + s * 0.17],
            ],
            "#578697",
            Math.max(1.2, s * 0.06),
          );
          c.restore();
        }
      }
    }
    const sail = presence * windowOf(time, 10.6, 12.0, 37.5, 41);
    if (sail > 0) {
      const u = step(time, 11.4, 17.8);
      const pos = time < 18 ? curve(head, boarding, u, height * 0.13) : boat;
      c.save();
      c.globalAlpha = sail;
      c.translate(pos.x, pos.y);
      c.rotate(
        -0.25 * (1 - u) +
          0.31 * Math.sin(u * Math.PI * 2) +
          0.035 * Math.sin(time * 1.6),
      );
      const size = s * (0.45 + 0.73 * u);
      c.scale(size, size);
      petal(c, u);
      c.restore();
    }
    if (time > 18 && time < 25.5) {
      const from = at("radar", 0.12, 0.32),
        to = { x: bank.x + s * 0.81, y: bank.y - s * 1.39 };
      const u = step(time, 18.8, 25);
      const pt = curve(from, to, u, height * 0.06);
      c.save();
      c.globalAlpha = presence * windowOf(time, 18, 19.4, 24.6, 25.5);
      const glow = c.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, s * 0.42);
      glow.addColorStop(0, "#fff6bf");
      glow.addColorStop(0.28, "#fbc966");
      glow.addColorStop(1, "#f5c56900");
      oval(c, pt.x, pt.y, s * 0.42, s * 0.42, glow);
      for (let j = 1; j <= 3; j++) {
        const tail = curve(from, to, Math.max(0, u - j * 0.018), height * 0.06);
        oval(c, tail.x, tail.y, s * (0.08 - j * 0.014), s * 0.035, "#ffde94");
      }
      c.restore();
    }
  }
  function remark(key) {
    if (presence < 0.9) return "";
    if (key === "cudam" && elapsed > 1 && elapsed < 10.6)
      return "My watering can thinks it’s a cloud. I let it.";
    if (key === "occgen" && elapsed > 10 && elapsed < 22)
      return "I grew a boat by mistake. Comma can have it.";
    if (key === "untrack" && elapsed > 17 && elapsed < 36)
      return "I can swim. Today I’m a passenger.";
    if (key === "radar" && elapsed > 18 && elapsed < 36)
      return "I’ll leave the light on. Take the long way.";
    return "";
  }

  return {
    scene,
    paint,
    remark,
    restingSwallow,
    get seated(){return seated;},
    leave() {
      if (seated) sit(false);
    },
  };
})();
