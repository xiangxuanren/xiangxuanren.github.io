// The painted stage and its hit areas share a perspective transform. Only the
// deeper scenery moves relative to that plane, through the relief texture.
const paperStage = (() => {
  const stage = $("paper-stage");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const shadows = new WeakMap();
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    lastTick = 0;

  world.addEventListener(
    "pointermove",
    (event) => {
      if (
        paused ||
        media.matches ||
        !finePointer.matches ||
        event.pointerType !== "mouse"
      )
        return;
      const box = world.getBoundingClientRect();
      targetX = Math.max(
        -1,
        Math.min(1, (2 * (event.clientX - box.left)) / box.width - 1),
      );
      targetY = Math.max(
        -1,
        Math.min(1, (2 * (event.clientY - box.top)) / box.height - 1),
      );
    },
    { passive: true },
  );
  function center() {
    targetX = targetY = 0;
  }
  world.addEventListener("pointerleave", center);
  window.addEventListener("blur", center);

  function update() {
    const dt = Math.max(0, Math.min(0.1, t - lastTick));
    lastTick = t;
    if (paused || media.matches || !finePointer.matches) {
      center();
      x = y = 0;
      if (stage.style.transform) stage.style.removeProperty("transform");
      return;
    }
    if (x === targetX && y === targetY) return;
    const weight = 1 - Math.exp(-dt * 7.5);
    x += (targetX - x) * weight;
    y += (targetY - y) * weight;
    if (Math.abs(x - targetX) < 0.001) x = targetX;
    if (Math.abs(y - targetY) < 0.001) y = targetY;
    if (!x && !y) {
      stage.style.removeProperty("transform");
      return;
    }
    const lens = Math.max(width, height) * 1.45;
    const scale = 1 + 0.017 * Math.max(Math.abs(x), Math.abs(y));
    stage.style.transform = `perspective(${lens}px) scale(${scale}) rotateY(${x * 1.7}deg) rotateX(${-y * 1.15}deg)`;
  }

  // Project the shape of the resident onto its ledge. The softened ink plate is
  // made once per source image; shadows follow the feet as the resident works.
  function shadow(c, a, px, floor, strength) {
    if (!a.img.naturalWidth) return;
    let plate = shadows.get(a.img);
    if (!plate) {
      const size = 152,
        pad = 6;
      const stamp = document.createElement("canvas");
      stamp.width = size;
      stamp.height = size;
      const ink = stamp.getContext("2d", { willReadFrequently: true });
      ink.drawImage(a.img, pad, pad, size - 2 * pad, size - 2 * pad);
      let foot = 1;
      try {
        const pixels = ink.getImageData(0, 0, size, size).data;
        for (let row = size - pad - 1; row >= pad; row--) {
          let count = 0;
          for (let col = pad; col < size - pad; col++)
            if (pixels[(row * size + col) * 4 + 3] > 96) count++;
          if (count >= 3) {
            foot = (row - pad + 1) / (size - 2 * pad);
            break;
          }
        }
      } catch {
        /* A local file can still use a full-height projection. */
      }
      ink.clearRect(0, 0, size, size);
      ink.filter = "blur(2px)";
      ink.drawImage(a.img, pad, pad, size - 2 * pad, size - 2 * pad);
      ink.filter = "none";
      ink.globalCompositeOperation = "source-in";
      const wash = ink.createLinearGradient(0, 0, 0, size);
      wash.addColorStop(0, "#51455152");
      wash.addColorStop(1, "#514551");
      ink.fillStyle = wash;
      ink.fillRect(0, 0, size, size);
      plate = { stamp, foot };
      shadows.set(a.img, plate);
    }
    const groundY = floor - (1 - plate.foot) * a.h;
    c.save();
    c.translate(px, groundY);
    c.globalAlpha *= strength * 0.26;
    c.transform(1, 0.018, -0.4, -0.14, 0, 0);
    c.drawImage(
      plate.stamp,
      -a.w * 0.543,
      -a.h * (plate.foot + 0.043),
      a.w * 1.086,
      a.h * 1.086,
    );
    c.restore();
  }
  return {
    update,
    shadow,
    get x() {
      return x;
    },
    get y() {
      return y;
    },
  };
})();
