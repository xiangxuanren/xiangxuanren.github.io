// Puppet coordinates are fractions of the original painted sheet. Each joint moves only
// its patch of pigment. Motion phases include time to reach, hold an object, and release it.
const residentRig = {};
const puppetStage = (() => {
  const cache = new WeakMap();
  const turn = Math.PI * 2;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
  const beat = (f, a, b, c, d) =>
    ease((f - a) / (b - a)) - ease((f - c) / (d - c));
  const shift = (cx, cy, rx, ry, channel, dx, dy) => ({
    cx,
    cy,
    rx,
    ry,
    channel,
    dx,
    dy,
  });
  const pivot = (cx, cy, rx, ry, channel, px, py, angle) => ({
    cx,
    cy,
    rx,
    ry,
    channel,
    px,
    py,
    angle,
  });
  const rigs = {
    // Pip takes two alternating steps, uses her feelers to place the next stone.
    sparseocc: [
      shift(0.1, 0.87, 0.22, 0.29, "left", 0.095, -0.065),
      shift(0.33, 0.9, 0.14, 0.26, "right", 0.075, -0.08),
      shift(0.43, 0.93, 0.13, 0.26, "left", 0.055, -0.07),
      shift(0.59, 0.92, 0.15, 0.25, "right", 0.09, -0.07),
      shift(0.72, 0.92, 0.13, 0.24, "left", 0.065, -0.06),
      shift(0.9, 0.83, 0.17, 0.29, "right", 0.055, -0.065),
      pivot(0.79, 0.26, 0.35, 0.45, "examine", 0.64, 0.52, 0.2),
      shift(0.66, 0.12, 0.13, 0.23, "close", 0.055, 0.048),
      shift(0.91, 0.1, 0.15, 0.23, "close", -0.052, 0.057),
    ],
    // The rays belong to the dorsal fin. The curled tail hooks briefly around a step.
    agentworld: [
      pivot(0.86, 0.48, 0.4, 0.43, "open", 0.42, 0.43, -0.33),
      pivot(0.84, 0.68, 0.39, 0.32, "open", 0.44, 0.52, 0.21),
      pivot(0.49, 0.85, 0.34, 0.26, "grasp", 0.33, 0.71, -0.39),
      pivot(0.49, 0.2, 0.36, 0.25, "place", 0.39, 0.36, 0.24),
    ],
    getok: [
      pivot(0.83, 0.22, 0.35, 0.37, "stroke", 0.72, 0.52, -0.39),
      shift(0.97, 0.1, 0.22, 0.25, "release", -0.045, 0.085),
      pivot(0.55, 0.78, 0.3, 0.29, "open", 0.49, 0.58, 0.4),
      pivot(0.17, 0.61, 0.26, 0.26, "invite", 0.39, 0.56, -0.18),
    ],
    vlaworld: [
      pivot(0.71, 0.17, 0.39, 0.29, "examine", 0.27, 0.36, 0.26),
      pivot(0.74, 0.32, 0.35, 0.22, "look", 0.31, 0.36, -0.28),
      shift(0.56, 0.82, 0.35, 0.27, "crouch", -0.055, 0.085),
      shift(0.29, 0.91, 0.25, 0.19, "spring", -0.085, -0.065),
      shift(0.39, 0.53, 0.22, 0.25, "spring", 0.037, -0.075),
    ],
    occtrans: [
      pivot(0.41, 0.14, 0.43, 0.2, "look", 0.49, 0.16, -0.26),
      pivot(0.51, 0.42, 0.35, 0.31, "examine", 0.48, 0.57, 0.26),
      pivot(0.75, 0.61, 0.32, 0.25, "open", 0.54, 0.51, -0.3),
      shift(0.4, 0.86, 0.2, 0.22, "left", 0.052, -0.05),
      shift(0.57, 0.87, 0.16, 0.2, "right", -0.045, -0.055),
    ],
    pixelpilot: [
      pivot(0.29, 0.25, 0.43, 0.37, "wing", 0.51, 0.55, 0.42),
      pivot(0.17, 0.84, 0.35, 0.3, "wingBack", 0.47, 0.58, -0.32),
      shift(0.81, 0.42, 0.23, 0.2, "place", 0.043, 0.072),
      shift(0.85, 0.77, 0.19, 0.34, "release", 0.055, -0.035),
    ],
    dualattention: [
      shift(0.14, 0.68, 0.24, 0.24, "left", -0.095, 0.055),
      shift(0.21, 0.83, 0.27, 0.25, "right", 0.11, -0.09),
      pivot(0.76, 0.23, 0.49, 0.3, "weave", 0.35, 0.42, -0.27),
      pivot(0.78, 0.42, 0.49, 0.25, "unweave", 0.34, 0.44, 0.24),
      pivot(0.83, 0.78, 0.3, 0.31, "place", 0.65, 0.56, 0.34),
    ],
    ship: [
      pivot(0.75, 0.3, 0.37, 0.43, "open", 0.43, 0.56, -0.32),
      pivot(0.8, 0.6, 0.35, 0.25, "grasp", 0.45, 0.55, 0.25),
      shift(0.33, 0.72, 0.37, 0.26, "place", 0.035, -0.055),
    ],
    untrack: [
      pivot(0.43, 0.2, 0.43, 0.34, "wing", 0.57, 0.52, 0.51),
      pivot(0.37, 0.8, 0.48, 0.3, "wingBack", 0.58, 0.53, -0.41),
      shift(0.88, 0.37, 0.22, 0.25, "dive", 0.018, 0.14),
      shift(0.15, 0.59, 0.3, 0.22, "release", 0.07, -0.05),
    ],
    radar: [
      pivot(0.19, 0.25, 0.33, 0.39, "wing", 0.43, 0.5, 0.45),
      pivot(0.8, 0.2, 0.34, 0.37, "wing", 0.64, 0.45, -0.48),
      shift(0.52, 0.84, 0.19, 0.27, "place", 0.07, 0.12),
      shift(0.57, 0.38, 0.18, 0.22, "examine", -0.035, 0.052),
    ],
    focusgs: [
      pivot(0.84, 0.3, 0.3, 0.26, "reach", 0.58, 0.48, -0.38),
      shift(0.85, 0.57, 0.26, 0.2, "grasp", 0.088, -0.08),
      pivot(0.71, 0.85, 0.26, 0.27, "place", 0.62, 0.57, -0.4),
      pivot(0.25, 0.65, 0.32, 0.26, "brace", 0.46, 0.5, 0.29),
      shift(0.16, 0.82, 0.24, 0.2, "release", 0.058, -0.07),
    ],
    bikt: [
      shift(0.34, 0.17, 0.26, 0.22, "weave", 0.1, 0.075),
      shift(0.75, 0.2, 0.25, 0.25, "unweave", -0.11, 0.05),
      shift(0.35, 0.48, 0.31, 0.25, "unweave", -0.085, 0.012),
      shift(0.72, 0.53, 0.28, 0.27, "weave", 0.082, -0.045),
      shift(0.42, 0.85, 0.29, 0.24, "weave", 0.095, -0.04),
      shift(0.67, 0.9, 0.26, 0.19, "unweave", -0.075, -0.032),
    ],
    litefusion: [
      shift(0.09, 0.82, 0.17, 0.21, "left", 0.05, -0.062),
      shift(0.28, 0.83, 0.14, 0.21, "right", -0.049, -0.05),
      shift(0.47, 0.84, 0.17, 0.2, "left", 0.052, -0.058),
      shift(0.71, 0.83, 0.18, 0.21, "right", -0.044, -0.058),
      pivot(0.67, 0.65, 0.24, 0.22, "place", 0.49, 0.55, 0.34),
      pivot(0.86, 0.52, 0.22, 0.22, "examine", 0.7, 0.64, 0.18),
    ],
    cudam: [
      pivot(0.85, 0.27, 0.32, 0.36, "reach", 0.66, 0.47, -0.3),
      shift(0.94, 0.15, 0.15, 0.24, "grasp", -0.065, 0.086),
      pivot(0.49, 0.32, 0.21, 0.25, "wing", 0.55, 0.47, -0.49),
      shift(0.16, 0.82, 0.17, 0.25, "left", 0.06, -0.058),
      shift(0.32, 0.92, 0.16, 0.21, "right", -0.067, -0.07),
      shift(0.5, 0.91, 0.16, 0.22, "left", 0.055, -0.06),
      shift(0.68, 0.77, 0.17, 0.23, "right", 0.052, -0.085),
    ],
    sparsepp: [
      pivot(0.2, 0.38, 0.35, 0.38, "wing", 0.5, 0.29, 0.48),
      pivot(0.81, 0.36, 0.36, 0.39, "wing", 0.5, 0.29, -0.46),
      shift(0.33, 0.8, 0.27, 0.27, "place", 0.09, 0.055),
      shift(0.71, 0.74, 0.27, 0.25, "place", -0.065, 0.055),
    ],
    occgen: [
      pivot(0.43, 0.22, 0.29, 0.26, "blossom", 0.55, 0.39, -0.4),
      pivot(0.73, 0.21, 0.31, 0.28, "blossom", 0.56, 0.4, 0.38),
      shift(0.56, 0.12, 0.26, 0.18, "blossom", -0.01, -0.08),
      pivot(0.83, 0.65, 0.25, 0.28, "examine", 0.64, 0.73, -0.32),
      shift(0.2, 0.64, 0.26, 0.25, "brace", 0.05, -0.025),
    ],
    veon: [
      pivot(0.64, 0.31, 0.27, 0.24, "examine", 0.47, 0.45, 0.21),
      shift(0.77, 0.56, 0.27, 0.22, "reach", 0.11, -0.015),
      shift(0.91, 0.37, 0.2, 0.31, "unroll", 0.105, -0.06),
      shift(0.89, 0.65, 0.21, 0.22, "unroll", 0.12, 0.07),
      pivot(0.26, 0.81, 0.3, 0.28, "grasp", 0.26, 0.58, 0.32),
    ],
  };

  function channels(f) {
    const stride = beat(f, 0, 0.08, 0.33, 0.43) + beat(f, 0.73, 0.8, 0.92, 1);
    const s = Math.sin(turn * (f * 4 - 0.12));
    const wing =
      Math.sin(turn * (f * 2 - 0.08)) *
      (0.3 + 0.7 * beat(f, 0.02, 0.14, 0.65, 0.86));
    return {
      left: s * stride,
      right: -s * stride,
      examine: beat(f, 0.18, 0.38, 0.55, 0.72),
      close: beat(f, 0.36, 0.49, 0.61, 0.68),
      place: beat(f, 0.42, 0.64, 0.76, 0.92),
      grasp: beat(f, 0.32, 0.51, 0.7, 0.86),
      open: beat(f, 0.12, 0.4, 0.61, 0.88),
      invite: beat(f, 0.5, 0.63, 0.73, 0.88),
      release: beat(f, 0.66, 0.78, 0.85, 0.98),
      stroke: Math.sin(turn * f) * 0.92,
      wing,
      wingBack:
        Math.sin(turn * (f * 2 - 0.19)) *
        (0.36 + 0.64 * beat(f, 0.05, 0.15, 0.61, 0.83)),
      look: beat(f, 0.03, 0.14, 0.29, 0.42),
      crouch: beat(f, 0.02, 0.14, 0.2, 0.34) + beat(f, 0.54, 0.65, 0.68, 0.79),
      spring: beat(f, 0.2, 0.31, 0.36, 0.52) + beat(f, 0.69, 0.77, 0.82, 0.97),
      dive: beat(f, 0.26, 0.43, 0.63, 0.83),
      reach: beat(f, 0.12, 0.38, 0.55, 0.76),
      weave:
        Math.sin(turn * f) * (0.45 + 0.55 * beat(f, 0.08, 0.2, 0.84, 0.99)),
      unweave: Math.sin(turn * (f - 0.18)),
      brace: beat(f, 0.14, 0.25, 0.7, 0.9),
      blossom: beat(f, 0.14, 0.55, 0.76, 0.96),
      unroll: beat(f, 0.28, 0.54, 0.76, 0.91),
    };
  }

  // Articulate the paint on a coarse inverse deformation grid. Sampling the resulting
  // sheet once leaves no seams along joints, even on the transparent edges of wings.
  Object.assign(residentRig, {rigs, channels});
  const margin = 0.14,
    cells = 20,
    nodes = cells + 1;
  // Two neighboring poses are enough for continuous playback, including seeking.
  // At a loop boundary the last (odd) and first (even) pose occupy different slots.
  const poseCount = 96;

  function makeSurface(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  function makeSheet(img, key, pixelWidth) {
    const sw = Math.max(30, pixelWidth),
      sh = Math.max(
        22,
        Math.round((sw * img.naturalHeight) / img.naturalWidth),
      );
    const source = document.createElement("canvas");
    source.width = sw;
    source.height = sh;
    const sourceCtx = source.getContext("2d", { willReadFrequently: true });
    sourceCtx.drawImage(img, 0, 0, sw, sh);
    const original = sourceCtx.getImageData(0, 0, sw, sh);
    const surface = makeSurface(
      Math.round(sw * (1 + 2 * margin)),
      Math.round(sh * (1 + 2 * margin)),
    );
    const compositor = surface.getContext("2d");
    const poses = Array.from({ length: 2 }, () => {
      const canvas = makeSurface(surface.width, surface.height);
      return { canvas, context: canvas.getContext("2d"), frame: -1 };
    });
    const pixels = poses[0].context.createImageData(
      surface.width,
      surface.height,
    );
    const restX = new Float32Array(nodes * nodes),
      restY = new Float32Array(nodes * nodes);
    const joints = rigs[key].map((j) => ({
      ...j,
      weights: new Float32Array(nodes * nodes),
    }));
    for (let row = 0; row < nodes; row++)
      for (let col = 0; col < nodes; col++) {
        const n = row * nodes + col,
          x = (col / cells) * (1 + margin * 2) - margin,
          y = (row / cells) * (1 + margin * 2) - margin;
        restX[n] = x;
        restY[n] = y;
        for (const j of joints) {
          const d = ((x - j.cx) / j.rx) ** 2 + ((y - j.cy) / j.ry) ** 2;
          // A broad interior follows the bone; the smooth rim blends into the body.
          const weight = clamp(1 - d * 0.51);
          j.weights[n] = weight * weight * (3 - 2 * weight);
        }
      }
    return {
      surface,
      compositor,
      poses,
      pixels,
      src: extendEdgeColor(original, sw, sh),
      dst: new Uint32Array(pixels.data.buffer),
      restX,
      restY,
      sampleX: new Float32Array(nodes * nodes),
      sampleY: new Float32Array(nodes * nodes),
      joints,
      sw,
      sh,
      frame: -1,
    };
  }

  // Interpolate two pairs of color channels at once. Smoothing the mask as well as
  // the paint keeps thin antennae and threads intact between poses.
  function mixColor(a, b, f) {
    const g = 256 - f,
      mask = 0x00ff00ff;
    const rb = (((a & mask) * g + (b & mask) * f) >>> 8) & mask;
    const ga = ((((a >>> 8) & mask) * g + ((b >>> 8) & mask) * f) >>> 8) & mask;
    return rb | (ga << 8);
  }
  // Canvas readback drops color from fully transparent texels. Carry the nearest
  // painted color across the one-texel filtering footprint without changing alpha.
  function extendEdgeColor(original, width, height) {
    const src = new Uint32Array(original.data.buffer);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = y * width + x;
        if (src[at] >>> 24) continue;
        let neighbor = 0;
        for (
          let ny = Math.max(0, y - 1);
          ny <= Math.min(height - 1, y + 1);
          ny++
        ) {
          for (
            let nx = Math.max(0, x - 1);
            nx <= Math.min(width - 1, x + 1);
            nx++
          ) {
            const color = src[ny * width + nx];
            if (color >>> 24 > neighbor >>> 24) neighbor = color;
          }
        }
        src[at] = neighbor & 0xffffff;
      }
    }
    return src;
  }
  function paint(s, slot, frame) {
    const f = frame / poseCount;
    const drive = channels(f),
      { restX, restY, sampleX, sampleY, sw, sh } = s;
    sampleX.set(restX);
    sampleY.set(restY);
    for (const j of s.joints) {
      const v = drive[j.channel];
      if (Math.abs(v) < 0.002) continue;
      if (j.angle !== undefined) {
        const angle = -j.angle * v,
          cs = Math.cos(angle) - 1,
          sn = Math.sin(angle);
        for (let n = 0; n < sampleX.length; n++) {
          const w = j.weights[n];
          if (!w) continue;
          const x = restX[n] - j.px,
            y = restY[n] - j.py;
          sampleX[n] += w * (cs * x - (sn * y * sh) / sw);
          sampleY[n] += w * ((sn * x * sw) / sh + cs * y);
        }
      } else {
        const dx = -j.dx * v,
          dy = -j.dy * v;
        for (let n = 0; n < sampleX.length; n++) {
          sampleX[n] += j.weights[n] * dx;
          sampleY[n] += j.weights[n] * dy;
        }
      }
    }
    const W = s.surface.width,
      H = s.surface.height;
    for (let row = 0; row < cells; row++) {
      const y0 = Math.round((row * H) / cells),
        y1 = Math.round(((row + 1) * H) / cells);
      for (let col = 0; col < cells; col++) {
        const x0 = Math.round((col * W) / cells),
          x1 = Math.round(((col + 1) * W) / cells),
          a = row * nodes + col,
          b = a + nodes;
        for (let y = y0; y < y1; y++) {
          const v = ((y + 0.5) / H) * cells - row;
          const lX = sampleX[a] + v * (sampleX[b] - sampleX[a]),
            rX = sampleX[a + 1] + v * (sampleX[b + 1] - sampleX[a + 1]);
          const lY = sampleY[a] + v * (sampleY[b] - sampleY[a]),
            rY = sampleY[a + 1] + v * (sampleY[b + 1] - sampleY[a + 1]);
          const dx = ((rX - lX) * sw * cells) / W,
            dy = ((rY - lY) * sh * cells) / W,
            u = ((x0 + 0.5) / W) * cells - col;
          let sx = (lX + (rX - lX) * u) * sw - 0.5,
            sy = (lY + (rY - lY) * u) * sh - 0.5,
            at = y * W + x0;
          for (let x = x0; x < x1; x++, sx += dx, sy += dy) {
            if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) {
              s.dst[at++] = 0;
              continue;
            }
            const ix = sx | 0,
              iy = sy | 0,
              i = iy * sw + ix,
              ix1 = ix < sw - 1 ? 1 : 0,
              iy1 = iy < sh - 1 ? sw : 0;
            const ul = s.src[i],
              ur = s.src[i + ix1],
              ll = s.src[i + iy1],
              lr = s.src[i + iy1 + ix1];
            if (ul === ur && ul === ll && ul === lr) {
              s.dst[at++] = ul;
              continue;
            }
            const fx = ((sx - ix) * 256) | 0,
              fy = ((sy - iy) * 256) | 0;
            s.dst[at++] = mixColor(
              mixColor(ul, ur, fx),
              mixColor(ll, lr, fx),
              fy,
            );
          }
        }
      }
    }
    slot.context.putImageData(s.pixels, 0, 0);
    slot.frame = frame;
  }

  return (ctx, a, f, x, y) => {
    const img = a.img;
    if (!img.complete || !img.naturalWidth || !a.w || !a.h) return;
    const pixelWidth = Math.max(
      48,
      Math.min(
        290,
        Math.ceil((a.w * Math.min(devicePixelRatio || 1, 1.75)) / 16) * 16,
      ),
    );
    let s = cache.get(img);
    if (s !== null && (!s || s.sw !== pixelWidth)) {
      try {
        s = makeSheet(img, a.p.key, pixelWidth);
      } catch {
        // Local-file canvases can disallow pixel reads. Keep the source illustration
        // available without repeatedly retrying readback inside the animation loop.
        s = null;
      }
      cache.set(img, s);
    }
    if (!s) {
      ctx.drawImage(img, x - a.w / 2, y - a.h / 2, a.w, a.h);
      return;
    }

    const position = (f - Math.floor(f)) * poseCount;
    const current = Math.floor(position);
    const next = (current + 1) % poseCount;
    const weight = position - current;
    const first = s.poses[current % 2];
    if (first.frame !== current) paint(s, first, current);
    let source = first.canvas;
    if (weight > 0.0001) {
      const second = s.poses[next % 2];
      if (second.frame !== next) paint(s, second, next);
      if (position !== s.frame) {
        // Blend on transparent backing using premultiplied addition. The backdrop
        // is drawn only once, so fine translucent wings keep their brush edges.
        const out = s.compositor;
        out.globalCompositeOperation = "copy";
        out.globalAlpha = 1 - weight;
        out.drawImage(first.canvas, 0, 0);
        out.globalCompositeOperation = "lighter";
        out.globalAlpha = weight;
        out.drawImage(second.canvas, 0, 0);
        s.frame = position;
      }
      source = s.surface;
    }
    ctx.drawImage(
      source,
      x - (0.5 + margin) * a.w,
      y - (0.5 + margin) * a.h,
      a.w * (1 + 2 * margin),
      a.h * (1 + 2 * margin),
    );
  };
})();

function drawPuppet(ctx, a, f, x, y) {
  if(a.p.key==="thinkloc"){
    if(!a.img.naturalWidth)return;
    const reach=windowOf(f,.09,.33,.61,.82),size=1-.84*windowOf(f,.32,.58,.67,.94);
    ctx.save();ctx.translate(x,y);ctx.scale(a.w,a.w);
    for(const [dx,dy,r] of [[0,0,.075],[-.08,.01,.046],[.066,.012,.045]])
      oval(ctx,-.453+dx*size,.12+dy,r*size,r*.8*size,'#fff8e2');
    ctx.rotate(-.38*reach);
    ctx.drawImage(a.img,-.37,-.295,.77,.599);
    ctx.restore();return;
  }
  puppetStage(ctx, a, f, x, y);
}
