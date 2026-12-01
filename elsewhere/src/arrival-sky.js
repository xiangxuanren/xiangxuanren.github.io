// A short score of rising comets, flower-shaped bursts and falling gold.
(() => {
  const welcome = document.getElementById("planet-welcome");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const world = document.getElementById("world");
  const motion = document.getElementById("motion");
  const townCanvas = document.getElementById("festival-sky");

  const colors = {
    honey: ["#fff0ab", "#eeb24f", "#dc8247"],
    rose: ["#ffc2a8", "#fd8785", "#db608b"],
    blue: ["#c1ffef", "#63d7df", "#729ce9"],
    lilac: ["#ffdaeb", "#dca7df", "#a492dd"]
  };
  // Time of bloom, horizontal position, height relative to the planet, style.
  const welcomeScore = [
    [0.85, .22, -.02, "honey", "flower"], [1.5, .79, .27, "rose", "flower"],
    [2.1, .11, .63, "blue", "ring"], [2.55, .65, -.45, "blue", "flower"],
    [3.05, .31, -.55, "rose", "ring"], [3.55, .86, .02, "lilac", "flower"],
    [4.15, .17, .26, "honey", "willow"], [4.55, .74, -.16, "honey", "willow"]
  ];
  const townScore = [
    [.9,.18,.29,"rose","flower"], [1.3,.80,.27,"blue","flower"],
    [2.15,.49,.20,"honey","crown"], [2.7,.28,.18,"lilac","ring"],
    [3.1,.70,.24,"rose","ring"], [4.1,.11,.32,"blue","flower"],
    [4.35,.90,.30,"honey","flower"], [5.05,.51,.22,"rose","crown"],
    [5.95,.23,.19,"honey","willow"], [6.35,.74,.16,"honey","willow"],
    [7.6,.40,.18,"blue","ring"], [8.15,.62,.16,"lilac","flower"],
    [9.4,.22,.23,"rose","willow"], [9.65,.79,.23,"honey","willow"]
  ];
  const meteorColors = ["#b1ffff", "#ffe5a4", "#e6d9ff"];
  const meteors = Array.from({length: 28}, (_, i) => ({
    time: 6.2 + i * .28 + .17 * Math.sin(i * 7),
    x: .28 + ((i * .618) % 1) * 1.1,
    y: ((i * .373) % 1) * .26 - .08,
    speed: .70 + (i % 4) * .09,
    color: meteorColors[i % 3],
    size: i % 6 === 0 ? 1.8 : .8 + (i % 3) * .13
  }));
  function playSky(canvas, inTown) {
    if (reduced.matches || document.hidden) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = inTown ? world : welcome;
    const score = inTown ? townScore : welcomeScore;
    const duration = inTown ? 16 : 7.7;
    canvas.hidden = false;
    const blooms = score.map(([time, x, y, palette, shape]) => {
      const count = shape === "crown" ? 124 : shape === "ring" ? 44 : 68;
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
      width = host.clientWidth;
      height = host.clientHeight;
      if (inTown) {
        planetY = 0;
        planetSize = height;
        scale = Math.min(width * .28, height * .25, 225);
      } else {
        const planet = welcome.querySelector(".planet-portrait").getBoundingClientRect();
        planetSize = planet.height;
        planetY = planet.top + planet.height * (width < 600 ? -.31 : .28);
        scale = Math.min(width * .19, height * .19, 150);
      }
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
      const radius = scale * (bloom.shape === "crown" ? 1.5 : willow ? 1.25 : 1);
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

    function drawMeteors(time) {
      for (const meteor of meteors) {
        const age = (time - meteor.time) * meteor.speed;
        if (age < 0 || age > 1.35) continue;
        const travel = Math.min(width * .65, height * .96);
        const x = width * meteor.x - travel * age;
        const y = height * meteor.y + travel * (.36 * age + .04 * age * age);
        const length = travel * Math.min(.38, age) * meteor.size;
        const tailX = x + length, tailY = y - length * (.36 + .07 * age);
        const tail = ctx.createLinearGradient(tailX, tailY, x, y);
        tail.addColorStop(0, meteor.color + "00");
        tail.addColorStop(.77, meteor.color + "96");
        tail.addColorStop(1, "#fff9df");
        ctx.globalAlpha = Math.min(1, age * 6, (1.35 - age) * 3);
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.quadraticCurveTo(x + length * .37, y - length * .13 - meteor.size, x, y - meteor.size);
        ctx.lineTo(x, y + meteor.size);
        ctx.quadraticCurveTo(x + length * .37, y - length * .13 + meteor.size, tailX, tailY);
        ctx.fill();
        ctx.fillStyle = "#fff5cd";
        star(x, y, 3.6 * meteor.size);
        // Dust lingers a little below the fading tail.
        for (let j = 1; j <= 6; j++) {
          const t = j / 8;
          ctx.fillStyle = meteor.color;
          ctx.fillRect(x + length * t, y + (tailY - y) * t + 9 * t * t, 1.6, 1.4);
        }
      }
      ctx.globalAlpha = 1;
    }
    function finish() {
      cancelAnimationFrame(frame);
      host.classList.remove("is-celebrating");
      canvas.hidden = true;
      canvas.width = canvas.height = 1;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pagehide", finish);
      document.removeEventListener("visibilitychange", visibilityChanged);
      reduced.removeEventListener("change", finish);
      host.removeEventListener("close", finish);
      motion.removeEventListener("click", finish);
    }
    function visibilityChanged() { if (document.hidden) finish(); }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pagehide", finish);
    document.addEventListener("visibilitychange", visibilityChanged);
    reduced.addEventListener("change", finish);
    host.addEventListener("close", finish);
    if (inTown) motion.addEventListener("click", finish);
    host.classList.add("is-celebrating");
    if (inTown) world.dispatchEvent(new CustomEvent("skyconcert", {detail: duration * 1000}));
    const start = performance.now();
    function draw(now) {
      const time = (now - start) / 1000;
      if (time > duration || (!inTown && !welcome.open)) { finish(); return; }
      ctx.clearRect(0, 0, width, height);
      for (const bloom of blooms) drawBloom(bloom, time);
      if (inTown) drawMeteors(time);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  function enterTown() { playSky(townCanvas, true); }
  if (!welcome?.open) { enterTown(); return; }
  playSky(document.getElementById("arrival-sky"), false);
  welcome.addEventListener("close", enterTown, {once: true});
  const form = welcome.querySelector("form");
  let landing;
  form.addEventListener("submit", event => {
    const planet = welcome.querySelector(".painted-planet");
    if (reduced.matches || !planet.animate) return;
    event.preventDefault();
    if (landing) return;
    const rect = planet.getBoundingClientRect();
    const globe = planet.cloneNode();
    globe.classList.add("landing-planet");
    Object.assign(globe.style, {
      left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px"
    });
    welcome.classList.add("is-landing");
    welcome.append(globe);
    const scale = 1.15 * Math.hypot(innerWidth, innerHeight) / rect.width;
    const dx = innerWidth / 2 - rect.left - rect.width / 2;
    const dy = innerHeight / 2 - rect.top - rect.height / 2;
    landing = globe.animate([
      {transform: "none", opacity: 1},
      {opacity: 1, offset: .76},
      {transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0}
    ], {duration: 720, easing: "cubic-bezier(.48,.03,.77,.48)", fill: "forwards"});
    landing.onfinish = () => { if (welcome.open) welcome.close(); };
    welcome.addEventListener("close", () => { landing.cancel(); globe.remove(); }, {once: true});
  });
})();
