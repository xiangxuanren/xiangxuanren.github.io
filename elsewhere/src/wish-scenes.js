// Two folded pages open from the doorstep. The same miniature appears on its wish ticket.
function wishPages(c, origin, size, growth) {
  c.save();
  c.translate(origin.x, origin.y + size * 0.09);
  c.scale(size * growth, size * (0.45 + growth * 0.55));
  const left = [
    [0, 0.16],
    [-0.74, -0.17],
    [-1.99, -0.19],
    [-1.63, 0.33],
    [-0.58, 0.35],
    [0, 0.55],
  ];
  const right = [
    [0, 0.16],
    [0.66, -0.09],
    [1.03, -0.03],
    [0.82, 0.39],
    [0.37, 0.39],
    [0, 0.55],
  ];
  c.translate(0, 0.1);
  poly(c, left, "#405878");
  poly(c, right, "#2c5264");
  c.translate(0, -0.1);
  poly(c, left, "#f8dfaa");
  poly(c, right, "#f6c97b");
  stroke(
    c,
    [
      [-1.78, -0.08],
      [-0.74, -0.06],
      [-0.12, 0.19],
    ],
    "#c18b58",
    0.034,
  );
  stroke(
    c,
    [
      [-1.64, 0.17],
      [-0.6, 0.21],
      [-0.12, 0.38],
    ],
    "#fff4cc",
    0.044,
  );
  c.restore();
}

function moonBed(c, growth, clock) {
  // The moon comes down to the pillow and closes its eye as the quilt rises.
  const settle = step(growth, 0.05, 0.85);
  c.save();
  c.translate(-1.13 - (1 - settle) * 0.67, -0.26 - (1 - settle) * 1.52);
  c.rotate(-0.16 - (1 - settle) * 0.55);
  c.scale(0.77, 0.77);
  c.beginPath();
  c.moveTo(-0.42, -1.02);
  c.bezierCurveTo(-1.36, -0.22, -0.78, 0.86, 0.2, 0.78);
  c.bezierCurveTo(0.65, 0.74, 0.89, 0.45, 1.02, 0.1);
  c.bezierCurveTo(0.34, 0.47, -0.55, 0.02, -0.42, -1.02);
  c.fillStyle = "#fad064";
  c.fill();
  c.lineWidth = 0.045;
  c.strokeStyle = "#aa713f";
  c.stroke();
  c.beginPath();
  c.moveTo(-0.57, 0.1);
  c.quadraticCurveTo(-0.47, 0.28, -0.32, 0.17);
  c.strokeStyle = "#614849";
  c.stroke();
  oval(c, -0.55, 0.32, 0.1, 0.06, "#e59a74", -0.2);
  c.restore();
  const tuck = step(growth, 0.42, 0.95);
  c.save();
  c.translate(-1.06, 0.24);
  c.rotate(0.028 * Math.sin(clock * 1.3));
  poly(
    c,
    [
      [-0.74, -0.16],
      [-0.44, -0.13],
      [0.38, -0.18 - tuck * 0.4],
      [0.64, -0.03],
      [0.37, 0.09],
      [-0.51, 0.1],
    ],
    "#476f9e",
  );
  poly(
    c,
    [
      [-0.4, -0.14],
      [0.38, -0.18 - tuck * 0.4],
      [0.45, -0.46 * tuck],
      [-0.32, -0.03],
    ],
    "#a7cad4",
  );
  for (let i = 0; i < 3; i++) {
    const x = -0.1 + i * 0.19;
    stroke(
      c,
      [
        [x, -0.08],
        [x + 0.07, -0.005],
      ],
      "#eec977",
      0.036,
    );
  }
  stroke(
    c,
    [
      [-0.85, -0.35],
      [-0.66, -0.01],
      [-0.45, 0.13],
      [0.26, 0.13],
      [0.65, -0.03],
      [0.76, -0.23],
    ],
    "#8c5941",
    0.08,
  );
  c.restore();
}

function sunriseTree(c, growth, clock) {
  const grow = Math.max(0.01, growth);
  c.save();
  c.translate(-0.94, 0.12);
  c.scale(grow, grow);
  poly(
    c,
    [
      [-0.13, 0],
      [0.01, -0.61],
      [-0.23, -1.1],
      [-0.06, -1.07],
      [0.06, -0.83],
      [0.28, -1.39],
      [0.37, -1.4],
      [0.15, -0.63],
      [0.15, -0.03],
    ],
    "#9c6144",
  );
  const limbs = [
    [-0.7, -1.05],
    [-0.48, -1.52],
    [0.05, -1.83],
    [0.54, -1.49],
    [0.74, -0.93],
  ];
  for (let j = 0; j < limbs.length; j++) {
    const [x, y] = limbs[j];
    c.save();
    c.rotate(0.025 * Math.sin(clock * 1.45 + j));
    stroke(
      c,
      [
        [0.06, -0.7],
        [x * 0.76, y * 0.93],
        [x, y],
      ],
      "#7a7451",
      0.07,
    );
    oval(
      c,
      x - 0.1,
      y - 0.11,
      0.27,
      0.12,
      j % 2 ? "#669c86" : "#468079",
      -0.49,
    );
    oval(c, x + 0.16, y - 0.02, 0.2, 0.09, "#95ad74", 0.41);
    c.translate(x, y + 0.12);
    const radius = 0.22;
    for (let n = 0; n < 8; n++) {
      const a = (n * Math.PI) / 4;
      stroke(
        c,
        [
          [Math.cos(a) * 0.24, Math.sin(a) * 0.24],
          [Math.cos(a) * 0.29, Math.sin(a) * 0.29],
        ],
        "#dfab4e",
        0.028,
      );
    }
    oval(c, 0, 0, radius, radius, "#df8c35");
    oval(c, -0.033, -0.035, 0.178, 0.183, "#ffcb53");
    oval(c, -0.08, -0.1, 0.055, 0.032, "#fff0b5", -0.58);
    c.restore();
  }
  c.restore();
}

function rainShelf(c, growth, clock) {
  const shades = ["#ba604c", "#537b99", "#c79843", "#60816d", "#8a739b"];
  c.save();
  c.translate(-1.08, 0.06);
  // An open book makes the roof. Drops turn into volumes before reaching its shelf.
  const roof = step(growth, 0, 0.47);
  c.save();
  c.translate(0, -1.02);
  c.scale(Math.max(0.01, roof), roof);
  poly(
    c,
    [
      [-0.89, 0.12],
      [-0.67, -0.11],
      [-0.21, -0.22],
      [0, -0.12],
      [0.26, -0.28],
      [0.57, -0.3],
      [0.92, -0.12],
      [0.34, -0.1],
      [0, 0.08],
      [-0.29, -0.01],
    ],
    "#486882",
  );
  stroke(
    c,
    [
      [-0.81, 0.02],
      [-0.43, -0.18],
      [-0.17, -0.16],
      [0, -0.07],
      [0.36, -0.25],
      [0.64, -0.23],
      [0.81, -0.16],
    ],
    "#ffe5a7",
    0.065,
  );
  c.restore();
  for (let j = 0; j < 5; j++) {
    const x = -0.54 + j * 0.23;
    const land = step(growth, 0.18 + j * 0.07, 0.54 + j * 0.08);
    if (land <= 0) continue;
    c.save();
    c.translate(x, -(1 - land) * (1.38 + (j % 2) * 0.35));
    c.rotate((j === 0 ? -0.21 : 0.03) + (1 - land) * 0.6);
    const h = 0.4 + (j % 3) * 0.12;
    poly(
      c,
      [
        [-0.081, 0],
        [-0.081, -h],
        [0.08, -h],
        [0.08, 0],
      ],
      shades[j],
    );
    stroke(
      c,
      [
        [-0.05, -h * 0.8],
        [0.05, -h * 0.8],
      ],
      "#ffe2a4",
      0.045,
    );
    c.restore();
  }
  stroke(
    c,
    [
      [-0.8, -0.1],
      [-0.65, 0.07],
      [0.6, 0.07],
      [0.73, -0.05],
    ],
    "#846345",
    0.085,
  );
  for (let j = 0; j < 3; j++) {
    const u = (clock * 0.4 + j * 0.33) % 1;
    c.globalAlpha = growth * Math.sin(Math.PI * u) * 0.85;
    const x = -0.68 + j * 0.57 - u * 0.15,
      y = -2.1 + u * 0.79;
    poly(
      c,
      [
        [x, y - 0.16],
        [x + 0.028, y + 0.045],
        [x - 0.056, y + 0.073],
        [x - 0.068, y + 0.016],
      ],
      "#4e839c",
    );
  }
  c.restore();
}

function wishScene(c, kind, origin, size, growth, clock) {
  c.save();
  c.translate(origin.x, origin.y);
  c.scale(size, size);
  c.globalAlpha *= step(growth, 0, 0.21);
  if (kind === "moon") moonBed(c, growth, clock);
  else if (kind === "fruit") sunriseTree(c, growth, clock);
  else rainShelf(c, growth, clock);
  c.restore();
}
