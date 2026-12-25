const colors = {
  navy: "#173777",
  blue: "#2856b0",
  aqua: "#66b7ae",
  orange: "#ed704a",
  ochre: "#edb742",
  cream: "#fff1c9",
  pink: "#e7a4ae",
  dark: "#253e4c",
  lilac: "#b1a6ce",
  green: "#8ba65c",
};
function poly(c, points, color) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function oval(c, x, y, a, b, color, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function stroke(c, points, color, width = 2) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
}
function arch(c, x, y, w, h, color) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - h * 0.55);
  c.bezierCurveTo(x, y - h * 1.16, x + w, y - h * 1.16, x + w, y - h * 0.55);
  c.lineTo(x + w, y);
  c.lineTo(x + w * 0.78, y);
  c.lineTo(x + w * 0.78, y - h * 0.52);
  c.bezierCurveTo(
    x + w * 0.76,
    y - h * 0.86,
    x + w * 0.24,
    y - h * 0.86,
    x + w * 0.22,
    y - h * 0.52,
  );
  c.lineTo(x + w * 0.22, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function fit(cnv, logicalWidth, logicalHeight) {
  const rect = cnv.getBoundingClientRect();
  const d = Math.min(devicePixelRatio || 1, 2);
  let w = Math.max(1, Math.round(rect.width * d)),
    h = Math.max(1, Math.round(rect.height * d));
  if (cnv.width !== w || cnv.height !== h) {
    cnv.width = w;
    cnv.height = h;
  }
  let c = cnv.getContext("2d");
  c.setTransform(w / logicalWidth, 0, 0, h / logicalHeight, 0, 0);
  return c;
}
function garden(cnv, t = 0) {
  const c = fit(cnv, 600, 300),
    { navy, blue, aqua, orange, ochre, cream, pink, dark, lilac, green } =
      colors;
  c.fillStyle = "#e5eee3";
  c.fillRect(0, 0, 600, 300);
  oval(c, 471, 66, 44, 44, "#f6d779");
  poly(
    c,
    [
      [0, 235],
      [160, 190],
      [267, 241],
      [404, 194],
      [600, 215],
      [600, 300],
      [0, 300],
    ],
    "#c4dacf",
  );
  poly(
    c,
    [
      [0, 264],
      [152, 233],
      [371, 272],
      [480, 229],
      [600, 245],
      [600, 300],
      [0, 300],
    ],
    "#adcec8",
  );
  const all = joined.size === people.length;
  c.save();
  c.translate(0, all ? -15 + Math.sin(t) * 5 : 0);
  // Each contribution adds an individually drawn object to a single shared garden.
  const has = (k) => joined.has(k);
  if(has("thinkloc")){
    const x=80+9*Math.sin(t*.6);
    for(const [dx,dy,r] of [[-26,3,15],[0,-4,24],[26,3,14]])
      oval(c,x+dx,54+dy,r*1.3,r*.78,"#fffaf0");
    stroke(c,[[x-40,59],[x-10,65],[x+16,65],[x+40,59]],"#b2c3d8",3);
  }
  if (has("getok")) {
    c.beginPath();
    c.moveTo(80, 180);
    c.bezierCurveTo(190, 200, 385, 158, 481, 177);
    c.bezierCurveTo(440, 249, 187, 264, 80, 180);
    c.fillStyle = blue;
    c.fill();
    poly(
      c,
      [
        [100, 183],
        [310, 183],
        [188, 221],
      ],
      navy,
    );
  }
  if (has("sparseocc"))
    for (let i = 0; i < 5; i++)
      poly(
        c,
        [
          [112 + i * 59, 177 - (i % 2) * 4],
          [139 + i * 59, 174 - (i % 2) * 4],
          [144 + i * 59, 181],
          [117 + i * 59, 185],
        ],
        ochre,
      );
  if (has("sparsepp")) {
    c.beginPath();
    c.moveTo(91, 180);
    c.bezierCurveTo(189, 243, 390, 245, 474, 180);
    c.strokeStyle = ochre;
    c.lineWidth = 5;
    c.stroke();
  }
  if (has("focusgs")) {
    arch(c, 265, 180, 71, 65, orange);
    arch(c, 329, 179, 42, 38, pink);
  }
  if (has("dualattention")) {
    for (let y of [152, 160]) {
      c.beginPath();
      c.moveTo(161, y);
      c.bezierCurveTo(193, y + 18, 227, y + 14, 267, y - 3);
      c.strokeStyle = navy;
      c.lineWidth = 3;
      c.stroke();
    }
    stroke(
      c,
      [
        [161, 170],
        [161, 145],
      ],
      navy,
      3,
    );
    stroke(
      c,
      [
        [265, 166],
        [265, 141],
      ],
      navy,
      3,
    );
  }
  if (has("pixelpilot")) {
    c.setLineDash([4, 6]);
    c.beginPath();
    c.moveTo(54, 153);
    c.bezierCurveTo(93, 69, 143, 140, 191, 104);
    c.strokeStyle = "#ad7728";
    c.lineWidth = 3;
    c.stroke();
    c.setLineDash([]);
  }
  if (has("occtrans")) {
    stroke(
      c,
      [
        [309, 117],
        [309, 68],
      ],
      dark,
      3,
    );
    poly(
      c,
      [
        [309, 66],
        [335, 71],
        [309, 80],
      ],
      orange,
    );
  }
  if (has("agentworld"))
    for (let i = 0; i < 5; i++) {
      poly(
        c,
        [
          [367 + i * 9, 177 - i * 7],
          [386 + i * 9, 177 - i * 7],
          [386 + i * 9, 183 - i * 7],
          [367 + i * 9, 183 - i * 7],
        ],
        [aqua, lilac, ochre][i % 3],
      );
    }
  if (has("radar")) {
    stroke(
      c,
      [
        [150, 179],
        [150, 115],
        [161, 115],
      ],
      dark,
      3,
    );
    oval(c, 161, 126, 9, 12, ochre);
    oval(c, 161, 126, 4, 7, cream);
  }
  if (has("untrack")) {
    for (let i = 0; i < 3; i++) {
      let x = 78 + i * 26,
        y = 64 + (i % 2) * 9;
      poly(
        c,
        [
          [x, y],
          [x + 10, y + 6],
          [x + 26, y - 4],
          [x + 12, y + 10],
        ],
        blue,
      );
    }
  }
  if (has("cudam")) {
    oval(c, 221, 177, 28, 6, orange);
    poly(
      c,
      [
        [199, 177],
        [244, 177],
        [236, 189],
        [208, 189],
      ],
      "#af684d",
    );
  }
  if (has("occgen")) {
    stroke(
      c,
      [
        [223, 175],
        [218, 109],
      ],
      green,
      4,
    );
    oval(c, 228, 143, 13, 5, green, -0.5);
    for (let i = 0; i < 5; i++) {
      let a = i * 1.257;
      oval(
        c,
        218 + Math.cos(a) * 11,
        104 + Math.sin(a) * 9,
        14,
        9,
        i % 2 ? pink : orange,
        a,
      );
    }
    oval(c, 218, 104, 6, 6, navy);
  }
  if (has("ship")) {
    poly(
      c,
      [
        [75, 207],
        [112, 207],
        [100, 217],
        [83, 217],
      ],
      orange,
    );
    poly(
      c,
      [
        [94, 183],
        [94, 206],
        [79, 206],
      ],
      cream,
    );
    poly(
      c,
      [
        [97, 188],
        [107, 204],
        [97, 204],
      ],
      ochre,
    );
  }
  if (has("bikt")) {
    for (let i = 0; i < 7; i++) {
      let x = 365 + i * 9;
      stroke(
        c,
        [
          [x, 157],
          [x + 11, 166],
        ],
        blue,
        2,
      );
      stroke(
        c,
        [
          [x, 167],
          [x + 11, 158],
        ],
        ochre,
        2,
      );
    }
  }
  if (has("veon")) {
    stroke(
      c,
      [
        [404, 175],
        [403, 107],
        [427, 96],
      ],
      green,
      3,
    );
    for (let i = 0; i < 3; i++) {
      let x = 401 + i * 12;
      poly(
        c,
        [
          [x, 103 - i * 3],
          [x + 8, 101 - i * 3],
          [x + 6, 118 - i * 3],
        ],
        [blue, orange, ochre][i],
      );
    }
  }
  if (has("vlaworld")) {
    c.beginPath();
    c.moveTo(247, 186);
    c.bezierCurveTo(353, 151, 331, 136, 297, 150);
    c.bezierCurveTo(250, 169, 405, 149, 441, 127);
    c.lineWidth = 5;
    c.strokeStyle = cream;
    c.stroke();
  }
  if (has("litefusion")) {
    poly(
      c,
      [
        [427, 179],
        [427, 151],
        [440, 141],
        [457, 151],
        [457, 179],
      ],
      cream,
    );
    poly(
      c,
      [
        [423, 152],
        [440, 137],
        [460, 151],
        [456, 155],
        [440, 146],
        [427, 156],
      ],
      blue,
    );
    arch(c, 435, 179, 13, 19, orange);
  }
  if (!joined.size) {
    c.setLineDash([4, 6]);
    c.beginPath();
    c.ellipse(291, 181, 170, 29, 0, 0, 7);
    c.strokeStyle = "#7c9588";
    c.stroke();
    c.setLineDash([]);
    oval(c, 286, 174, 6, 9, ochre, 0.5);
  }
  c.restore();
}

function stillLife(can, p, v) {
  const c = fit(can, 520, 210),
    { pink, blue, navy, cream, green, lilac, orange, ochre, aqua } = colors,
    k = p.key;
  const fade = (a, fn) => {
    c.save();
    c.globalAlpha *= a;
    fn();
    c.restore();
  };
  c.fillStyle = "#f5ebd7";
  c.fillRect(0, 0, 520, 210);
  poly(
    c,
    [
      [0, 137],
      [520, 107],
      [520, 210],
      [0, 210],
    ],
    "#dab9a5",
  );
  oval(c, 421, 46, 28, 28, ochre);
  function bloom(x, y, size, color, petals = 5) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    stroke(
      c,
      [
        [0, 5],
        [4, 39],
        [-5, 79],
      ],
      "#496653",
      3,
    );
    oval(c, 11, 40, 17, 6, green, -0.53);
    for (let i = 0; i < petals; i++) {
      const a = i * 1.257 - 0.2;
      oval(
        c,
        11 * Math.cos(a),
        9 * Math.sin(a),
        13,
        8,
        i === 3 ? "#eea58c" : color,
        a,
      );
    }
    oval(c, 0, 0, 5.5, 5.5, navy);
    c.restore();
  }
  const stage = (color = orange) => {
    bloom(173, 91, 0.93, color);
    bloom(283, 77, 1.16, color);
    arch(c, 260, 164, 72, 76, "#bc8f9a");
  };
  stage();
  if (v < 0.001) return;
  const line = (pts, co = blue, w = 2) => stroke(c, pts, co, w);
  const curve = (x, y, x1, y1, x2, y2, u, w, co = blue, l = 2) => {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x1, y1, x2, y2, u, w);
    c.strokeStyle = co;
    c.lineWidth = l;
    c.stroke();
  };
  const ring = (x, y, r, color = blue) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.stroke();
  };
  const marks = (co = orange) => {
    for (let j = 0; j < 19; j++) {
      let a = j * 2.4;
      oval(
        c,
        173 + Math.cos(a) * (9 + (j % 4) * 5),
        91 + Math.sin(a) * (8 + (j % 3) * 4),
        3.4,
        3.4,
        co,
      );
    }
  };
  fade(v, () => {
    switch (k) {
      case "agentworld":
        for (const [x, y] of [
          [173, 91],
          [284, 77],
          [303, 138],
        ])
          ring(x, y, 8);
        curve(173, 89, 196, 40, 253, 42, 280, 75);
        curve(284, 80, 335, 69, 353, 109, 305, 136, orange);
        break;
      case "vlaworld":
        c.setLineDash([5, 5]);
        curve(246, 198, 220, 153, 98, 132, 157, 99);
        curve(246, 198, 246, 162, 383, 131, 300, 88, orange);
        bloom(129, 58, 0.5, pink);
        bloom(348, 57, 0.54, lilac);
        break;
      case "occtrans":
        line(
          [
            [80, 155],
            [385, 155],
          ],
          cream,
        );
        for (let j = 1; j < 4; j++)
          fade(0.2 * j, () => bloom(173 + j * 8 * v, 91 - j * 3, 0.93, blue));
        ring(287, 81, 31, ochre);
        break;
      case "ship":
        curve(54, 173, 137, 120, 166, 195, 248, 150, blue, 4);
        curve(68, 184, 143, 133, 183, 201, 266, 158, ochre, 4);
        poly(
          c,
          [
            [246, 150],
            [260, 146],
            [254, 155],
          ],
          blue,
        );
        break;
      case "pixelpilot":
        curve(62, 191, 88, 142, 191, 132, 202, 109, ochre, 5);
        for (let i = 0; i < 5; i++)
          line(
            [
              [81 + i * 26, 183 - i * 11],
              [81 + i * 26, 163 - i * 11],
            ],
            navy,
            1.2,
          );
        break;
      case "dualattention":
        for (let j of [-9, 9])
          curve(74, 204, 91, 168, 222, 157, 303 + j, 112 + j, navy, 2.5);
        c.setLineDash([4, 4]);
        line(
          [
            [207, 152],
            [285, 125],
          ],
          cream,
          4,
        );
        break;
      case "untrack":
        c.fillStyle = "#c3d8d5";
        c.fillRect(0, 0, 520, 210);
        poly(
          c,
          [
            [0, 140],
            [520, 109],
            [520, 210],
            [0, 210],
          ],
          aqua,
        );
        stage(blue);
        c.setLineDash([3, 5]);
        curve(84, 103, 130, 55, 160, 125, 172, 91, cream, 3);
        ring(173, 91, 27, cream);
        break;
      case "radar":
        c.fillStyle = "rgba(251,245,221,.8)";
        c.fillRect(0, 0, 520, 210);
        for (let r of [20, 30, 41]) {
          c.beginPath();
          c.arc(173, 91, r, -0.75, 0.8);
          c.strokeStyle = ochre;
          c.stroke();
        }
        marks(navy);
        break;
      case "litefusion":
        fade(0.4, () =>
          poly(
            c,
            [
              [65, 181],
              [173, 83],
              [284, 75],
            ],
            aqua,
          ),
        );
        for (const [x, y, z] of [
          [173, 91, 42],
          [283, 77, 93],
        ]) {
          line(
            [
              [x, y],
              [x + z, y + 40],
            ],
            blue,
          );
          line(
            [
              [x + z, y + 40],
              [x + z - 8, y + 41],
            ],
            blue,
          );
        }
        break;
      case "focusgs":
        fade(0.82, () => {
          c.fillStyle = "#e5c7b6";
          c.fillRect(244, 77, 105, 95);
        });
        bloom(283, 77, 1.16, orange);
        arch(c, 307, 165, 68, 73, "#bc8f9a");
        oval(c, 290, 88, 10, 6, ochre, 0.6);
        break;
      case "bikt":
        ring(174, 92, 27, ochre);
        c.setLineDash([3, 4]);
        ring(283, 77, 31, navy);
        curve(177, 124, 215, 161, 245, 102, 271, 101, blue);
        break;
      case "thinkloc": {
        const top=83-15*step(v,.15,.5),right=215-20*step(v,.51,.86);
        c.globalAlpha=1;
        c.setLineDash([4,4]);c.strokeStyle="#98785b";c.lineWidth=1;
        c.strokeRect(151,83,64,29);c.setLineDash([]);
        c.strokeStyle=blue;c.lineWidth=2.5;c.strokeRect(151,top,right-151,112-top);
        oval(c,(151+right)/2,top,3.5,3.5,ochre);
        oval(c,right,(top+112)/2,3.5,3.5,ochre);
        break;
      }
      case "getok":
        fade(0.64, () => {
          c.fillStyle = cream;
          c.fillRect(0, 0, 520, 210);
        });
        bloom(173, 91, 0.93, orange);
        line(
          [
            [82, 45],
            [119, 45],
            [157, 81],
          ],
          navy,
        );
        c.fillStyle = navy;
        c.font = "16px sans-serif";
        c.fillText("the left one", 42, 36);
        break;
      case "cudam":
        oval(c, 185, 86, 13, 8, blue, -0.7);
        ring(185, 86, 19, ochre);
        break;
      case "sparseocc":
        c.fillStyle = "#f5ebd7";
        c.fillRect(0, 0, 520, 210);
        marks();
        c.save();
        c.translate(110, -14);
        marks(pink);
        c.restore();
        for (let j = 0; j < 8; j++) {
          oval(c, 173, 108 + j * 7, 2, 3, green);
          oval(c, 284, 93 + j * 8, 2, 3, green);
        }
        break;
      case "sparsepp":
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          for (let i = 0; i <= 120; i++) {
            let a = (i * Math.PI) / 60,
              r = 20 + 3 * Math.cos(a * 5) + j * 5;
            let x = 173 + r * Math.cos(a),
              y = 91 + r * 0.82 * Math.sin(a);
            if (!i) c.moveTo(x, y);
            else c.lineTo(x, y);
          }
          c.strokeStyle = j === 1 ? blue : ochre;
          c.lineWidth = j === 1 ? 2 : 1;
          c.stroke();
        }
        break;
      case "occgen":
        c.fillStyle = "#f5ebd7";
        c.fillRect(0, 0, 520, 210);
        for (let j = 0; j < 5; j++) {
          let x = 66 + j * 92;
          fade(0.93, () => {
            oval(c, x, 112, 26 - j * 4, 18 - j * 2, j % 2 ? pink : "#e5bb9e");
            if (j) bloom(x, 103, 0.45 + j * 0.1, orange, j + 1);
          });
        }
        break;
      case "veon":
        fade(0.68, () => {
          c.fillStyle = cream;
          c.fillRect(0, 0, 520, 210);
        });
        oval(c, 184, 128, 16, 6, green, -0.53);
        line(
          [
            [195, 128],
            [233, 142],
            [263, 142],
          ],
          navy,
        );
        c.fillStyle = navy;
        c.font = "16px sans-serif";
        c.fillText("leaf", 271, 149);
        break;
    }
  });
}
