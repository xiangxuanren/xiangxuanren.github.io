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
  $("paper").hidden = $("reading").hidden = true;
  $("offer").hidden = false;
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
  txt("method", p.method || "");
  $("method").hidden = !p.method;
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
  flip(a, a.img.getBoundingClientRect());
  txt("live", p.name + ". " + p.job);
}
function locate(a, open = true) {
  clearTimeout(showTimer);
  pinned = a.p.key;
  highlight(pinned);
  if (open) showTimer = setTimeout(() => meet(a), paused ? 0 : 400);
}
$("offer").onclick = () => {
  const p = current.p;
  $("paper").hidden = false;
  $("reading").hidden = true;
  $("offer").hidden = true;
  animate(
    $("letter"),
    [
      { opacity: 0, transform: "translate(-12px,12px)" },
      { opacity: 1, offset: 0.35 },
      { opacity: 0, transform: "translate(85px,28px) scale(1.4)" },
    ],
    520,
  );
  animate(
    $("paper"),
    [
      {
        opacity: 0,
        transform: "perspective(750px) rotateX(-64deg) scale(.88)",
      },
      { opacity: 1, transform: "none" },
    ],
    540,
  );
  $("paper").scrollIntoView({
    block: "nearest",
    behavior: paused ? "instant" : "smooth",
  });
  txt("live", "Paper from " + p.name);
};
$("borrow").onclick = () => {
  $("reading").hidden = !$("reading").hidden;
  if ($("reading").hidden) return;
  $("paper").hidden = true;
  $("offer").hidden = false;
  const p = current.p;
  txt("question", p.question);
  txt("note", p.reading);
  txt("look", p.name + "’s view");
  $("lens").value = 70;
  stillLife($("still"), p, 0.7);
  $("reading").scrollIntoView({
    block: "nearest",
    behavior: paused ? "instant" : "smooth",
  });
};
$("lens").oninput = () =>
  stillLife($("still"), current.p, +$("lens").value / 100);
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
    if (id === "profile" && current) current.el.focus({ preventScroll: true });
    else $("dreamBtn").focus();
  });
}
$("dreamBtn").onclick = () => {
  $("dream").showModal();
  const n = joined.size;
  txt("dreamTitle", n === 17 ? "The garden takes flight" : "The common garden");
  txt(
    "dreamText",
    n === 17
      ? "Seventeen neighbors built it. One whale lifts it."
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
  img.onload = sizeCast;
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
new ResizeObserver(sizeCast).observe(world);
sizeCast();
requestAnimationFrame(frame);
