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
  // Overlapping volleys leave room for a single, slower central finale.
  welcomeScore.push(
    [2.7,.12,.03,"lilac","palm"], [2.85,.89,.13,"blue","palm"],
    [4.46,.26,-.40,"rose","crown"], [4.72,.81,-.32,"lilac","crown"]
  );
  townScore.push(
    [3.82,.32,.36,"honey","palm"], [3.94,.68,.36,"honey","palm"],
    [7.02,.13,.28,"rose","palm"], [7.15,.87,.28,"blue","palm"],
    [10.6,.33,.26,"lilac","crown"], [10.87,.67,.28,"blue","crown"],
    [12.4,.10,.33,"honey","palm"], [12.52,.90,.33,"honey","palm"],
    [13.05,.23,.22,"rose","flower"], [13.25,.77,.22,"lilac","flower"],
    [14.4,.45,.18,"blue","ring"], [14.61,.56,.19,"rose","ring"],
    [15.4,.19,.25,"honey","willow"], [15.6,.81,.25,"honey","willow"],
    [16.15,.35,.27,"rose","crown"], [16.32,.66,.27,"blue","crown"],
    [17.25,.50,.24,"honey","brocade"]
  );
  const meteorColors = ["#b1ffff", "#ffe5a4", "#e6d9ff"];
  const meteors = Array.from({length: 40}, (_, i) => ({
    time: 8 + i * .31 + .17 * Math.sin(i * 7),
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
    const duration = inTown ? 23 : 8.4;
    canvas.hidden = false;
    const blooms = score.map(([time, x, y, palette, shape]) => {
      const palm = shape === "palm", brocade = shape === "brocade", crown = shape === "crown";
      const count = brocade ? 188 : crown ? 126 : palm ? 48 : 82;
      const sparks = Array.from({length: count}, (_, i) => {
        // Group the palm into fronds. Crowns have a warm inner sphere and a colored outer shell.
        const angle = palm ? -Math.PI * (.1 + .8 * (Math.floor(i / 6) / 7)) + .08 * Math.random()
          : 2 * Math.PI * (i + .6 * Math.random()) / count;
        const inner = (crown || brocade) && i % 3 === 0;
        const speed = inner ? .40 + .18 * Math.random() : .77 + .26 * Math.random();
        const depth = shape === "ring" ? .55 : .70 + .32 * Math.random();
        return {
          dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed * depth,
          life: (brocade ? 3.85 : palm || shape === "willow" ? 2.9 : 1.9) + Math.random() * .65,
          color: inner ? colors.honey[i % 3] : colors[palette][i % 3],
          phase: Math.random() * 6.28, bend: (Math.random() - .5) * .20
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
        scale = Math.min(width * .31, height * .24, 260);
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
    // Paint each soft-edged ember once, then stamp it along the trails.
    const embers = new Map();
    function ember(color) {
      if (embers.has(color)) return embers.get(color);
      const tile = document.createElement("canvas");
      tile.width = tile.height = 32;
      const paint = tile.getContext("2d");
      const glow = paint.createRadialGradient(16, 16, 0, 16, 16, 16);
      glow.addColorStop(0, "#fffbe8");
      glow.addColorStop(.12, "#fff4d4");
      glow.addColorStop(.25, color);
      glow.addColorStop(.54, color + "5c");
      glow.addColorStop(1, color + "00");
      paint.fillStyle = glow;
      paint.fillRect(0, 0, 32, 32);
      embers.set(color, tile);
      return tile;
    }
    function drawBloom(bloom, time) {
      const age = time - bloom.time;
      if (age < -.8 || age > 4.55) return;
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
      const brocade = bloom.shape === "brocade", palm = bloom.shape === "palm";
      const curtain = brocade || palm || bloom.shape === "willow";
      const radius = scale * (brocade ? 1.75 : bloom.shape === "crown" ? 1.30 : curtain ? 1.15 : .91);
      const spread = t => radius * (1 - Math.exp(-(curtain ? 1.55 : 2.4) * t));
      const fall = t => radius * (curtain ? .088 : .068) * t * t;
      const reach = spread(age), drop = fall(age);
      const tailTime = Math.max(0, age - (curtain ? 1.35 : .72));
      const midTime = (tailTime + age) / 2;
      const tailReach = spread(tailTime), midReach = spread(midTime);
      const tailDrop = fall(tailTime), midDrop = fall(midTime);
      const halo = (1.05 + age * .7) * radius;
      ctx.globalAlpha = Math.max(0, .26 - age * .09);
      ctx.drawImage(ember(bloom.sparks[1].color), x - halo / 2, y - halo / 2, halo, halo);
      for (let i = 0; i < bloom.sparks.length; i++) {
        const spark = bloom.sparks[i];
        if (age >= spark.life) continue;
        const curl = spark.bend + .06 * Math.sin(spark.phase);
        const tipX = x + spark.dx * reach + curl * drop, tipY = y + spark.dy * reach + drop;
        const midX = x + spark.dx * midReach + curl * midDrop, midY = y + spark.dy * midReach + midDrop;
        const tailX = x + spark.dx * tailReach + curl * tailDrop, tailY = y + spark.dy * tailReach + tailDrop;
        const fade = Math.min(1, (spark.life - age) / .95);
        // A translucent outer stroke and a fine, hot center give each strand depth.
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.quadraticCurveTo(2 * midX - (tailX + tipX) / 2, 2 * midY - (tailY + tipY) / 2, tipX, tipY);
        ctx.globalAlpha = .14 * fade;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = palm ? 4.8 : 3.6;
        ctx.stroke();
        ctx.globalAlpha = fade * (.58 + .14 * Math.sin(spark.phase + age * 4));
        ctx.lineWidth = palm ? 1.85 : 1.15;
        ctx.stroke();
        const size = (i % 7 === 0 ? 10.5 : 5.8) * (.6 + .4 * fade);
        ctx.globalAlpha = fade;
        ctx.drawImage(ember(spark.color), tipX - size / 2, tipY - size / 2, size, size);
        if (i % 6 === 0) {
          ctx.fillStyle = "#fff4bf";
          star(tipX, tipY, size * .39);
        }
        if (curtain && i % 2 === 0) {
          // Sparks shed by the descending branches keep falling behind them.
          ctx.globalAlpha = .8 * fade;
          const dust = ember("#ffd383");
          for (let j = 1; j <= 4; j++) {
            const f = j / 5;
            const px = tipX + (midX - tipX) * f + 2 * Math.sin(j + spark.phase);
            const py = tipY + (midY - tipY) * f + f * f * Math.min(age, 2) * 14;
            ctx.drawImage(dust, px - 2, py - 2, 4, 4);
          }
        }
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
