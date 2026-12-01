// Grow a dry-brush mark from the tail, keeping normal link behavior for new
// tabs, reduced motion, disabled canvas, and browsers without scripting.
(() => {
  const passage = document.querySelector('.whale-passage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let brush, frame, deadline;
  function clearPassage() {
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    brush?.remove();
    brush = null;
  }
  addEventListener('pageshow', clearPassage);

  passage.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || reduced.matches) return;
    if (brush) { event.preventDefault(); return; }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const box = passage.getBoundingClientRect();
    const width = innerWidth, height = innerHeight;
    const startX = box.left + box.width * .50, startY = box.top + box.height * .52;
    const reach = Math.hypot(Math.max(startX,width-startX),Math.max(startY,height-startY));
    const density = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(width*density);
    canvas.height = Math.ceil(height*density);
    canvas.className = 'whale-brush';
    canvas.setAttribute('aria-hidden','true');
    document.body.append(canvas);
    brush = canvas;
    ctx.scale(density,density);
    event.preventDefault();

    const begin = performance.now();
    function enter() {
      clearTimeout(deadline);
      cancelAnimationFrame(frame);
      try { sessionStorage.setItem('elsewhere-crossing', String(Date.now())); } catch {}
      location.assign(passage.href);
    }
    function paint(now) {
      const p = Math.min(1, (now-begin)/500);
      ctx.clearRect(0,0,width,height);
      ctx.save();
      ctx.translate(startX,startY);
      ctx.rotate(-.27);
      const radius = reach * (p*p*(3-2*p));
      // Overlapping, tapered bristles leave fine cuts along the leading edge.
      const shades = ['#719bc3','#497cb7','#315fad','#234b96'];
      for(let layer=0;layer<4;layer++) {
        const r = radius*(1.2-.045*layer);
        ctx.fillStyle = shades[layer];
        ctx.beginPath();
        for(let i=0;i<=180;i++) {
          const a = i/180*Math.PI*2;
          const bristle = 1+.038*Math.sin(a*13+layer*.4)+.015*Math.sin(a*61);
          const x = Math.cos(a)*r*bristle*1.48, y = Math.sin(a)*r*bristle;
          if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      if(p < 1) frame=requestAnimationFrame(paint);
      else enter();
    }
    frame=requestAnimationFrame(paint);
    deadline=setTimeout(enter,720);
  });
})();
