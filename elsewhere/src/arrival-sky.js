// A short score of rising comets, flower-shaped bursts and falling gold.
(() => {
  const welcome = document.getElementById("planet-welcome");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!welcome?.open || reduced.matches || document.hidden) return;

  const canvas = document.getElementById("arrival-sky");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const portrait = welcome.querySelector(".planet-portrait");
  const colors = {
    honey: ["#fff0ab", "#eeb24f", "#dc8247"],
    rose: ["#ffc2a8", "#fd8785", "#db608b"],
    blue: ["#c1ffef", "#63d7df", "#729ce9"],
    lilac: ["#ffdaeb", "#dca7df", "#a492dd"]
  };
  // Time of bloom, horizontal position, height relative to the planet, style.
  const score = [
    [0.85, .22, -.02, "honey", "flower"], [1.5, .79, .27, "rose", "flower"],
    [2.1, .11, .63, "blue", "ring"], [2.55, .65, -.45, "blue", "flower"],
    [3.05, .31, -.55, "rose", "ring"], [3.55, .86, .02, "lilac", "flower"],
    [4.15, .17, .26, "honey", "willow"], [4.55, .74, -.16, "honey", "willow"]
  ];
  const blooms = score.map(([time, x, y, palette, shape]) => {
    const count = shape === "ring" ? 44 : 68;
    const sparks = Array.from({length: count}, (_, i) => {
      const angle = 2 * Math.PI * (i + Math.random() * .6) / count;
      const speed = shape === "ring" ? .88 + .12 * Math.random() : .43 + .65 * Math.random();
      return {
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed * (shape === "ring" ? .58 : .86),
        life: (shape === "willow" ? 2.45 : 1.55) + Math.random() * .65,
        color: colors[palette][i % 3], phase: Math.random() * 6.28
      };
    });
    return {time, x, y, shape, sparks};
  });
  let width, height, planetY, planetSize, scale, frame;
  function resize() {
    width = welcome.clientWidth;
    height = welcome.clientHeight;
    const planet = portrait.getBoundingClientRect();
    planetSize = planet.height;
    planetY = planet.top + planet.height * (width < 600 ? -.31 : .28);
    scale = Math.min(width * .19, height * .19, 150);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
  }
  function star(x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size * .7, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size * .7, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.fill();
  }
  function drawBloom(bloom, time) {
    const age = time - bloom.time;
    if (age < -.8 || age > 3.1) return;
    const x = width * bloom.x;
    const y = Math.max(scale * .42, planetY + planetSize * bloom.y);
    if (age < 0) {
      const rest = -age / .8;
      const direction = bloom.x < .5 ? -1 : 1;
      const px = x + direction * scale * .45 * rest;
      const py = y + scale * 1.55 * rest * rest;
      const trail = ctx.createLinearGradient(px, py, px, py + 25);
      trail.addColorStop(0, "#fff0b9");
      trail.addColorStop(1, "#f4ab5c00");
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + direction * 7, py + 25);
      ctx.stroke();
      ctx.fillStyle = "#fff4bf";
      star(px, py, 3.5);
      return;
    }
    const willow = bloom.shape === "willow";
    const radius = scale * (willow ? 1.25 : 1);
    const spread = t => radius * (1 - Math.exp(-2.55 * t));
    const fall = t => radius * (willow ? .20 : .12) * t * t;
    const reach = spread(age), drop = fall(age);
    const haloSize = 4 + radius * .43 * Math.min(age * 3, 1);
    const halo = ctx.createRadialGradient(x, y, 0, x, y, haloSize);
    halo.addColorStop(0, bloom.sparks[0].color + "90");
    halo.addColorStop(1, bloom.sparks[0].color + "00");
    ctx.globalAlpha = Math.max(0, 1 - age);
    ctx.fillStyle = halo;
    ctx.fillRect(x - haloSize, y - haloSize, 2 * haloSize, 2 * haloSize);
    for (const [i, spark] of bloom.sparks.entries()) {
      if (age >= spark.life) continue;
      const past = Math.max(0, age - (willow ? .85 : .44));
      const middle = (past + age) / 2;
      const tipX = x + spark.dx * reach, tipY = y + spark.dy * reach + drop;
      const remaining = Math.min(1, (spark.life - age) / .8);
      ctx.globalAlpha = remaining * (.84 + .15 * Math.sin(age * 9 + spark.phase));
      ctx.strokeStyle = spark.color;
      ctx.lineWidth = willow ? 1.65 : 1.9;
      ctx.beginPath();
      ctx.moveTo(x + spark.dx * spread(past), y + spark.dy * spread(past) + fall(past));
      ctx.quadraticCurveTo(x + spark.dx * spread(middle), y + spark.dy * spread(middle) + fall(middle), tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = i % 3 ? spark.color : "#fff7d4";
      if (i % 5 === 0) {
        const shimmer = .7 + .3 * Math.cos(age * 5 + spark.phase);
        ctx.globalAlpha = remaining * .22;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 4 * shimmer, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = remaining;
        star(tipX, tipY, 4.2 * shimmer);
      }
      else ctx.fillRect(tipX - .7, tipY - .7, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
  }

  function finish() {
    cancelAnimationFrame(frame);
    welcome.classList.remove("is-celebrating");
    canvas.hidden = true;
    canvas.width = canvas.height = 1;
    window.removeEventListener("resize", resize);
    window.removeEventListener("pagehide", finish);
    document.removeEventListener("visibilitychange", visibilityChanged);
    reduced.removeEventListener("change", finish);
    welcome.removeEventListener("close", finish);
  }
  function visibilityChanged() { if (document.hidden) finish(); }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pagehide", finish);
  document.addEventListener("visibilitychange", visibilityChanged);
  reduced.addEventListener("change", finish);
  welcome.addEventListener("close", finish);
  welcome.classList.add("is-celebrating");
  const start = performance.now();
  function draw(now) {
    const time = (now - start) / 1000;
    if (time > 7.7 || !welcome.open) { finish(); return; }
    ctx.clearRect(0, 0, width, height);
    for (const bloom of blooms) drawBloom(bloom, time);
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
})();
