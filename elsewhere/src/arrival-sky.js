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
  // Cue times are seconds into this particular Goldstein/Eide recording.
  // Single stems answer the opening violin; outer pairs join on the accented attacks.
  const score = [
    [1.46,.20,.28,"honey","bud"], [3.86,.79,.26,"rose","bud"],
    [5.94,.32,.19,"blue","bud"],
    [8.00,.22,.22,"rose","flower"], [8.00,.78,.23,"blue","flower"],
    [10.23,.51,.19,"honey","ring"], [12.57,.65,.27,"lilac","flower"],
    [16.56,.18,.23,"honey","palm"], [16.56,.82,.23,"honey","palm"],
    [18.59,.48,.18,"lilac","ring"],
    [20.60,.29,.24,"rose","crown"], [20.60,.71,.24,"blue","crown"],
    [21.61,.50,.21,"honey","flower"], [24.62,.78,.19,"lilac","willow"],
    [26.68,.22,.24,"rose","willow"],
    [29.01,.15,.18,"blue","ring"], [29.01,.85,.18,"lilac","ring"],
    [30.47,.34,.25,"honey","palm"], [31.49,.66,.25,"honey","palm"],
    [32.53,.50,.19,"rose","crown"], [34.09,.21,.22,"lilac","flower"],
    [36.15,.72,.24,"blue","flower"],
    [38.68,.13,.26,"honey","palm"], [38.68,.87,.26,"honey","palm"],
    [39.82,.32,.22,"rose","crown"], [39.82,.68,.22,"blue","crown"],
    [40.33,.16,.25,"honey","willow"], [40.33,.50,.20,"honey","brocade"],
    [40.33,.84,.25,"honey","willow"]
  ];
  const meteorColors = ["#b1ffff", "#ffe5a4", "#e6d9ff"];
  const meteors = Array.from({length: 18}, (_, i) => ({
    time: 44.26 + i * .14 + .05 * Math.sin(i * 7),
    x: .28 + ((i * .618) % 1) * 1.1,
    y: ((i * .373) % 1) * .26 - .08,
    speed: .70 + (i % 4) * .09,
    color: meteorColors[i % 3],
    size: i % 6 === 0 ? 1.8 : .8 + (i % 3) * .13
  }));
  const reflected=window.elsewhereSkyLight={amount:0,color:"#ffecd0",x:.5};
  let stopPerformance = null;
  let previewStart = performance.now() / 1000;
  function playSky(canvas, inTown, requested = false) {
    if ((!requested && reduced.matches) || document.hidden) return;
    if (stopPerformance) stopPerformance();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = inTown ? world : welcome;
    const concert = window.elsewhereConcert;
    const trackLength = () => concert?.duration || 48.45;
    const entry = concert?.time ?? 0;
    const cycle = Math.floor(entry / trackLength());
    // Visitors arriving during the last falling stars may stay for the next phrase.
    const lastCycle = cycle + (inTown && entry % trackLength() > 44 ? 1 : 0);
    canvas.hidden = false;
    const blooms = score.map(([time, x, y, palette, shape]) => {
      const palm = shape === "palm", brocade = shape === "brocade", crown = shape === "crown";
      const count = shape === "bud" ? 34 : brocade ? 214 : crown ? 146 : palm ? 48 : 82;
      const sparks = Array.from({length: count}, (_, i) => {
        // Group the palm into fronds. Crowns have a warm inner sphere and a colored outer shell.
        const angle = palm ? -Math.PI * (.1 + .8 * (Math.floor(i / 6) / 7)) + .08 * Math.random()
          : 2 * Math.PI * (i + .6 * Math.random()) / count;
        const inner = (crown || brocade) && i % 3 === 0;
        const speed = inner ? .40 + .18 * Math.random() : .77 + .26 * Math.random();
        // Spherical flower heads expand towards and away from the lens. The
        // oblique rings rotate through the sphere while willow fronds trail down.
        const ring=shape==="ring", shell=crown||brocade||shape==="flower";
        const z=1-2*(i+.5)/count, longitude=i*2.39996323+.1*Math.sin(i+time);
        const cross=Math.sqrt(1-z*z), tilt=.53+time*.02;
        const vx=shell?cross*Math.cos(longitude):Math.cos(angle);
        const vy=shell?z:ring?Math.sin(angle)*Math.cos(tilt):Math.sin(angle);
        const vz=shell?cross*Math.sin(longitude):ring?Math.sin(angle)*Math.sin(tilt):.12*Math.sin(i*.71);
        const lens=1/(1-.20*vz);
        return {
          dx:vx*speed*lens, dy:vy*speed*lens, depth:vz,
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
        planetY = planet.top + planet.height * (width < 600 ? -.54 : -.24);
        scale = Math.min(width * .19, height * .19, 150);
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
      const radius = scale * (bloom.shape === "bud" ? .46 : brocade ? 1.75 : bloom.shape === "crown" ? 1.30 : curtain ? 1.15 : .91);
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
        const size = (i % 7 === 0 ? 10.5 : 5.8) * (.6 + .4 * fade) * (1+.25*spark.depth);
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
      if (stopPerformance === finish) stopPerformance=null;
      reflected.amount=0;
      host.classList.remove("is-celebrating");
      host.style.removeProperty("--concert-flash");
      host.style.removeProperty("--concert-dusk");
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
    stopPerformance=finish;
    host.classList.add("is-celebrating");
    let nextFrame = 0;
    function draw(now) {
      const heard = concert?.time;
      // If the device has no playable audio, the muted show can still be enjoyed.
      const elapsed = heard ?? now / 1000 - previewStart;
      const duration = trackLength();
      if (elapsed >= (lastCycle + 1) * duration || (!inTown && !welcome.open)) { finish(); return; }
      const time = elapsed % duration;
      if (now < nextFrame) { frame = requestAnimationFrame(draw); return; }
      nextFrame = now + 1000 / 32;
      const light = Math.min(1, time / 5, (duration - time) / 3.5);
      host.style.setProperty("--concert-dusk", String(Math.max(0, light)));
      // A brief reflected light answers each attack on the harbor water.
      let flash=0;
      for(const b of blooms){
        const strength=time>=b.time?Math.exp(-2.7*(time-b.time)):0;
        if(strength>flash){flash=strength;reflected.x=b.x;reflected.color=b.sparks[1].color;}
      }
      reflected.amount=flash;
      host.style.setProperty("--concert-flash",flash.toFixed(3));
      ctx.clearRect(0, 0, width, height);
      for (const bloom of blooms) drawBloom(bloom, time);
      if (time >= 44.26) drawMeteors(time);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  function enterTown() { playSky(townCanvas, true); }
  document.getElementById("sky-concert").onclick=()=>{
    if(stopPerformance)stopPerformance();
    previewStart=performance.now()/1000;
    window.elsewhereConcert?.replay();
    playSky(townCanvas,true,true);
  };
  if (!welcome?.open) { enterTown(); return; }
  playSky(document.getElementById("arrival-sky"), false);
  welcome.addEventListener("close", enterTown, {once: true});
})();
