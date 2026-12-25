// A gust crosses the painting from the weather hut to the waterfall.
function breeze(x, time = t) {
  const a = time * 0.88 - x * 5.4;
  return Math.sin(a) * 0.7 + Math.sin(a * 1.9 + 0.8) * 0.3;
}

// Animate the pigments in place so the edges of the canvas and its painted
// architecture stay registered with the animals' feet and the HTML hit areas.
function paintedWeather() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return () => {};
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `
    attribute vec2 corner;
    varying vec2 uv;
    void main(){
      uv = vec2(.5+.5*corner.x,.5-.5*corner.y);
      gl_Position = vec4(corner,0.,1.);
    }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D pigment, relief;
    uniform vec2 viewOffset;
    uniform float clock, tall;
    float patch(vec2 at,vec2 radius){
      vec2 d=(uv-at)/radius;
      return 1.-smoothstep(.26,1.,dot(d,d));
    }
    void main(){
      // Close paper stays registered to the actors. Reproject the deeper set
      // through its measured height; the second sample refines steep cut edges.
      float z=texture2D(relief,uv).r;
      vec2 pos=clamp(uv+viewOffset*(0.63-z),0.,1.);
      z=texture2D(relief,pos).r;
      pos=clamp(uv+viewOffset*(0.63-z),0.,1.);
      float x=pos.x, y=pos.y, a=clock*.88-x*5.4;
      float wind=.7*sin(a)+.3*sin(a*1.9+.8);
      float clouds=patch(mix(vec2(.16,.20),vec2(.17,.28),tall),vec2(.21,.105))
                  +patch(mix(vec2(.46,.15),vec2(.39,.16),tall),vec2(.22,.12))
                  +patch(mix(vec2(.84,.23),vec2(.78,.27),tall),vec2(.19,.105));
      float leaves=patch(vec2(.015,mix(.40,.38,tall)),vec2(.075,.085))
                 +patch(vec2(.985,mix(.39,.63,tall)),vec2(.085,.075))
                 +patch(vec2(.72,.79),vec2(.21,.12));
      float fall=patch(vec2(mix(.827,.82,tall),mix(.444,.44,tall)),vec2(.031,.13));
      float pool=patch(vec2(mix(.795,.805,tall),mix(.547,.525,tall)),vec2(.106,.022))
                 +patch(vec2(.17,mix(.84,.854,tall)),vec2(.195,.095));
      vec2 offset=vec2(wind*.0044, sin(a+.8)*.0028)*clouds;
      offset+=vec2(wind*.005,wind*.0018)*leaves;
      offset+=vec2(.0014*sin(y*77.-clock*2.7),.004*sin(y*83.-clock*4.1))*fall;
      offset+=vec2(.0038*sin(y*135.-clock*1.9),.0019*sin(x*49.+clock*1.65))*pool;
      gl_FragColor=texture2D(pigment,clamp(pos-offset,0.,1.));
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const clockLoc = gl.getUniformLocation(program, "clock"),
    tallLoc = gl.getUniformLocation(program, "tall");
  const viewLoc = gl.getUniformLocation(program, "viewOffset");
  const textures = ["pigment", "relief"].map((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    return texture;
  });
  function picture(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
  }
  let request = "",
    ready = false;
  $("scenery").append(canvas);
  canvas.addEventListener("webglcontextlost", () => {
    ready = false;
    canvas.hidden = true;
  });
  return function paint() {
    const name = portrait ? "skycommons-tall" : "skycommons";
    if (request !== name) {
      request = name;
      ready = false;
      canvas.hidden = true;
      Promise.all([picture(art[name]), picture(art[name + "-depth"])]).then(images => {
        if (request !== name || gl.isContextLost()) return;
        images.forEach((image, i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, textures[i]);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        });
        ready = true;
        paint();
      }).catch(() => { /* The full relief painting is already visible in CSS. */ });
    }
    if (!ready) return;
    const scale = Math.min(devicePixelRatio || 1, 1.35, 1800 / width);
    const w = Math.max(1, Math.round(width * scale)),
      h = Math.max(1, Math.round(height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(viewLoc, paperStage.x * Math.min(0.012, 12 / width), paperStage.y * Math.min(0.009, 7 / height));
    gl.uniform1f(clockLoc, t % 600);
    gl.uniform1f(tallLoc, portrait ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.hidden = false;
  };
}
let weather;
function paintWeather(){ (weather ||= paintedWeather())(); }

// A single winged seed briefly rides the gust. Its two papery wings turn in
// opposite directions on the way from Hmm's cloud to the roof of the room.
function mapleSeed(c, x, y, s, spin) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.42 + 0.38 * Math.sin(spin));
  for (let side of [-1, 1]) {
    c.save();
    c.scale(side * (0.75 + 0.18 * Math.cos(spin + side)), 1);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(
      0.4 * s,
      -0.35 * s,
      1.65 * s,
      -0.39 * s,
      1.52 * s,
      -1.18 * s,
    );
    c.bezierCurveTo(0.56 * s, -1.12 * s, 0.18 * s, -0.73 * s, 0, 0);
    c.fillStyle = side > 0 ? "#f6ca60" : "#fae6ac";
    c.fill();
    c.lineWidth = s * 0.095;
    c.strokeStyle = "#a87d40";
    c.stroke();
    c.restore();
  }
  oval(c, 0, 0, s * 0.27, s * 0.44, "#aa692e", -0.24);
  c.restore();
}
function seedFlight(c, p, g, s) {
  if (p >= 0.17) return;
  const u = step(p, 0.008, 0.153);
  const nose = at("cudam", 0.40, -0.34),
    roof = { x: g.porch.x, y: g.porch.y - 0.22 * s };
  const pos = curve(nose, roof, u, height * 0.195);
  pos.x += Math.sin(u * tau) * width * 0.028;
  c.save();
  c.globalAlpha = windowOf(p, 0, 0.011, 0.149, 0.17);
  mapleSeed(c, pos.x, pos.y, Math.max(3.8, s * 0.34), u * 14);
  c.restore();
}
