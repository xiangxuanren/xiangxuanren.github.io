let current = null,
  opener = null,
  showTimer = 0;
const txt = (id, s) => ($(id).textContent = s);
function animate(el, frames, ms) {
  if (!paused && el.animate)
    return el.animate(frames, {
      duration: ms,
      easing: "cubic-bezier(.18,.7,.2,1)",
    });
}
function sourceLinks(p) {
  $("sources").replaceChildren();
  function link(url, label) {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    $("sources").append(a);
  }
  if (p.paper?.includes("arxiv.org/abs/")) {
    link(p.paper.replace("/abs/", "/pdf/"), "Read the paper");
    link(p.paper, "Abstract");
  } else {
    link(p.paper, "Publisher edition");
  }
  link(p.project, "Project page");
  link(p.supp, "Supplement");
}
function flip(a, box) {
  const img = $("figure");
  if (paused || !box || !("showPopover" in HTMLElement.prototype)) return;
  const end = img.getBoundingClientRect();
  if (!end.width || !end.height) return;
  const ghost = document.createElement("img");
  ghost.src = art[a.p.key];
  ghost.setAttribute("popover", "manual");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    inset: "auto",
    left: 0,
    top: 0,
    margin: 0,
    padding: 0,
    border: 0,
    background: "transparent",
    objectFit: "contain",
    pointerEvents: "none",
    width: end.width + "px",
    height: end.height + "px",
    maxWidth: "none",
    maxHeight: "none",
  });
  $("profile").append(ghost);
  ghost.showPopover();
  const initial = Math.min(box.width / end.width, box.height / end.height);
  const x = box.x + (box.width - end.width) / 2,
    y = box.y + (box.height - end.height) / 2;
  const tr = (x, y, s) => "translate(" + x + "px," + y + "px) scale(" + s + ")";
  const fx = animate(
    ghost,
    [
      { transform: tr(x, y, initial) },
      {
        transform: tr(
          (x + end.x) / 2,
          (y + end.y) / 2,
          Math.max(1.22, initial * 1.1),
        ),
        offset: 0.48,
      },
      { transform: tr(end.x, end.y, 1) },
    ],
    550,
  );
  img.style.visibility = "hidden";
  fx.finished
    .finally(() => {
      ghost.remove();
      if (current === a) img.style.visibility = "visible";
    })
    .catch(() => {});
}
function meet(a) {
  clearTimeout(showTimer);
  const p = a.p;
  opener = document.activeElement;
  current = a;
  pinned = p.key;
  highlight(p.key);
  if (!$("profile").open) $("profile").showModal();
  $("profile").scrollTop = 0;
  $("paper").hidden = false;
  $("reading").hidden = true;
  txt("borrow","Try the idea");
  $("borrow").setAttribute("aria-expanded","false");
  demoStart=null;
  $("figure").style.visibility = "visible";
  $("figure").src = art[p.key];
  $("portrait").style.setProperty(
    "--portrait-ink",
    ["#809bba", "#75a79d", "#d8a580"][p.world % 3],
  );
  txt("origin", p.method ? p.name + " · " + p.job : p.job);
  txt("name", p.method || p.name);
  txt("quote", "“" + (riverbank.remark(p.key) || p.quote) + "”");
  txt("voice", p.voice);
  txt("paperTitle", p.title);
  txt("detail", p.detail);
  txt(
    "authors",
    p.authors + (p.authors.includes("*") ? " · * Equal contribution" : ""),
  );
  txt("venue", p.venue);
  sourceLinks(p);
  txt("mission", p.action);
  txt("next", "Meet " + byKey[p.successor].name);
  $("result").hidden = true;
  if (solidWorld.ready) solidWorld.inspect(p.key, a.el.getBoundingClientRect());
  else {
    $("painted-portrait").hidden=false;
    $("portrait").classList.remove("has-puppet");
    paintFlatPortrait();
    flip(a, a.el.getBoundingClientRect());
  }
  animate($("paper"),[
    {opacity:0, transform:"perspective(760px) translateY(8px) rotateX(-21deg)"},
    {opacity:1, transform:"none"}
  ],610);
  txt("live", p.name + ". " + p.job);
}
function locate(a, open = true) {
  clearTimeout(showTimer);
  pinned = a.p.key;
  highlight(pinned);
  if (open) showTimer = setTimeout(() => meet(a), paused ? 0 : 400);
}
let demoStart=null, flatActor=null;
function paintFlatPortrait(){
  if(!current||$("painted-portrait").hidden)return;
  const canvas=$("painted-portrait"),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ctx=fit(canvas,w,h),img=current.img;
  if(!img.naturalWidth)return;
  if(!flatActor||flatActor.p!==current.p){
    // Each canvas keeps its own puppet-sheet cache at its display resolution.
    flatActor={p:current.p,img:new Image()};
    flatActor.img.onload=()=>{if($("profile").open&&!solidWorld.ready)paintFlatPortrait();};
    flatActor.img.src=img.src;
  }
  if(!flatActor.img.naturalWidth)return;
  $("portrait").classList.add("has-puppet");
  const ratio=img.naturalWidth/img.naturalHeight;
  flatActor.w=Math.min(w*.83,h*ratio*.90);flatActor.h=flatActor.w/ratio;
  ctx.clearRect(0,0,w,h);
  drawPuppet(ctx,flatActor,(t/7.6+current.phase)%1,w*.5,h*.51);
}
function paintIdea(){
  if(demoStart===null||$("reading").hidden)return;
  const p=Math.min(1,(t-demoStart)/5.3),u=step(p,0,1);
  const value=Math.round(12+u*80);
  if($("lens").value!==String(value)){
    $("lens").value=value;
    stillLife($("still"),current.p,value/100);
  }
  if(p===1)demoStart=null;
}
$("borrow").onclick=()=>{
  const open=$("reading").hidden;
  $("reading").hidden=!open;$("paper").hidden=open;
  $("borrow").setAttribute("aria-expanded",String(open));
  txt("borrow",open?"Back to paper":"Try the idea");
  if(open){
    const p=current.p;txt("question",p.question);txt("note",p.reading);txt("look",p.name+"’s view");
    demoStart=paused?null:t;$("lens").value=paused?70:12;
    stillLife($("still"),p,+$("lens").value/100);
  }else demoStart=null;
  $(open?"reading":"paper").scrollIntoView({block:"nearest",behavior:paused?"instant":"smooth"});
};
for(const event of ["pointerdown","keydown","input"]){
  $("lens").addEventListener(event,()=>{demoStart=null;});
}
$("lens").oninput=()=>stillLife($("still"),current.p,+$("lens").value/100);
$("mission").onclick = () => {
  const a = current,
    p = a.p;
  joined.add(p.key);
  try {
    localStorage.setItem("dreamwrights-garden-v1", JSON.stringify([...joined]));
  } catch {}
  $("profile").close();
  a.start = t;
  riverbank.leave();
  townDay.yieldStage();
  cueMission(p.key);
  if (paused) {
    t += 2;
    render();
  }
  txt("live", p.result);
};
$("next").onclick = () => {
  const a = residents.get(current.p.successor);
  $("profile").close();
  locate(a);
};
for (const id of ["profile", "dream"]) {
  const d = $(id);
  d.querySelector(".close").onclick = () => d.close();
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
  d.addEventListener("close", () => {
    if ($("profile").open || $("dream").open || $("address").open) return;
    if (id === "profile" && current) {
      demoStart=null;
      const target=opener&&opener!==document.body&&opener.offsetWidth&&opener.checkVisibility?.({visibilityProperty:true})?opener:current.el;
      target.focus({preventScroll:true});
    }
    else $("dreamBtn").focus();
  });
}
$("dreamBtn").onclick = () => {
  $("dream").showModal();
  const n = joined.size;
  txt("dreamTitle", n === people.length ? "The garden takes flight" : "The common garden");
  txt(
    "dreamText",
    n === people.length
      ? "Eighteen neighbors built it. One whale lifts it."
      : "Each resident adds one piece. Visit one and try their job.",
  );
  txt("helpNext", "Back to town");
  garden($("garden"), t);
};
$("helpNext").onclick = () => $("dream").close();
function motion() {
  $("replay").textContent = paused ? "›" : "↺";
  $("replay").setAttribute(
    "aria-label",
    paused ? "Next story moment" : "Replay the wish",
  );
  txt("motion", paused ? "▶" : "Ⅱ");
  $("motion").setAttribute(
    "aria-label",
    paused ? "Play animation" : "Pause animation",
  );
  $("motion").title = paused ? "Play animation" : "Pause animation";
}
$("motion").onclick = () => {
  paused = !paused;
  motion();
  render();
};
media.addEventListener("change", (e) => {
  paused = e.matches;
  motion();
  render();
});
function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
for (const [i, p] of people.entries()) {
  const el = element("button", "resident"),
    img = element("img"),
    label = element("span", "label", p.method || p.name);
  img.alt = "";
  img.draggable = false;
  el.setAttribute(
    "aria-label",
    "Meet " + p.name + (p.method ? " — " + p.method : "") + ", " + p.job,
  );
  el.append(img, label);
  $("cast").append(el);
  const row = element("button", "entry");
  row.dataset.key = p.key;
  const thumb = element("img");
  thumb.alt = "";
  thumb.src = art[p.key];
  const words = element("span"),
    name = element("b", "", p.name);
  row.title = p.title;
  row.setAttribute("aria-label", p.name + ", " + p.job + (p.method ? " — " + p.method : ""));
  words.append(name);
  if (p.method) words.append(element("em", "paper-short", p.method));
  words.append(element("small", "", p.job));
  row.append(thumb, words);
  $("entries").append(row);
  const a = {
    p,
    i,
    el,
    img,
    label,
    row,
    w: 1,
    h: 1,
    phase: ((i * 17) % 29) / 29,
    start: null,
  };
  residents.set(p.key, a);
  for (const button of [row, el]) {
    button.onpointerenter = (e) => {
      if (e.pointerType !== "touch") highlight(p.key);
    };
    button.onpointerleave = () => highlight(pinned);
    button.onfocus = () => highlight(p.key);
    button.onblur = () => highlight(pinned);
  }
  row.onclick = () => locate(a);
  el.onclick = () => meet(a);
  if (p.key === "thinkloc") {
    $("entries").prepend(row);
    $("greet-pony").onclick = () => { displayRegister(false); locate(a); };
  }
  img.onload = () => { if (!solidWorld.ready) scheduleCast(); };
  img.src = art[p.key];
}
// List residents whose papers have no short name at the end of the register.
for (const resident of residents.values()) {
  if (!resident.p.method) $("entries").append(resident.row);
}
world.style.setProperty(
  "--wide-art",
  'url("' + new URL(art.skycommons, document.baseURI).href + '")',
);
world.style.setProperty(
  "--tall-art",
  'url("' + new URL(art["skycommons-tall"], document.baseURI).href + '")',
);
$("replay").onclick = () => {
  if (paused) nextMoment();
  else journeyStart = t;
  render();
};
initAddresses();
motion();
let castFrame = 0;
function scheduleCast() {
  if (!castFrame) castFrame = requestAnimationFrame(() => {castFrame=0; sizeCast();});
}
$("resident-count").textContent = people.length;
new ResizeObserver(scheduleCast).observe(world);
sizeCast();
requestAnimationFrame(frame);

// Wait for a painted frame, not a synthetic percentage. Failed WebGL uses the paper edition.
(async function land(){
  const cover=$('passage');
  for(const node of [world,$('register'),$('register-toggle')])node.inert=true;
  await solidWorld.firstFrame;
  if(!solidWorld.ready){
    const visible=[...residents.values()].map(a=>a.img.decode().catch(()=>{}));
    await Promise.race([Promise.all(visible), new Promise(resolve=>setTimeout(resolve,1200))]);
    sizeCast();
  }
  const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  await paint();
  await paint();
  for(const node of [world,$('register'),$('register-toggle')])node.inert=false;
  if(media.matches)cover.remove();
  else {
    // Steer the illustrated whale into Isle's actual projected position.
    const swimmer=cover.querySelector('.swimmer');
    const start=swimmer.getBoundingClientRect();
    const end=residents.get('getok').el.getBoundingClientRect();
    const dx=end.left+end.width/2-start.left-start.width/2;
    const dy=end.top+end.height/2-start.top-start.height/2;
    const ratio=Math.min(1.15,end.width/start.width);
    swimmer.animate([
      {transform:'translate3d(0,0,0) scale(1)'},
      {transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+ratio+')'}
    ],{duration:720,easing:'cubic-bezier(.28,.05,.22,1)',fill:'forwards',composite:'add'});
    cover.classList.add('landed');
    setTimeout(()=>cover.remove(),800);
  }
  const pony=residents.get('thinkloc');
  pony.el.classList.add('new-neighbor');
  const endGreeting=()=>pony.el.classList.remove('new-neighbor');
  world.addEventListener('pointerdown',endGreeting,{once:true});
  $('profile').addEventListener('close',endGreeting,{once:true});
  const banner=document.querySelector('.festival-banner span');
  txt('live','Welcome, Nibble! Meet the ThinkLoc cloud pony on the right.');
  setTimeout(()=>{
    endGreeting();
    animate(banner,[{opacity:0},{opacity:1}],450);
    banner.textContent='Welcome to Elsewhere';
  },7300);
})();

const registerToggle=$('register-toggle');
function displayRegister(open){
  document.body.classList.toggle('register-open',open);
  registerToggle.setAttribute('aria-expanded',String(open));
  registerToggle.textContent=open?'Close register':'Town register';
}
registerToggle.addEventListener('click',()=>displayRegister(registerToggle.getAttribute('aria-expanded')==='false'));
$('register').addEventListener('click',e=>{if(e.target.closest('.entry,#dreamBtn'))displayRegister(false);});
world.addEventListener('pointerdown',()=>displayRegister(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('register-open')){displayRegister(false);registerToggle.focus();}});
matchMedia('(max-width:700px)').addEventListener('change',()=>displayRegister(false));
