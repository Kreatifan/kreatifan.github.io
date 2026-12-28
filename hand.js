/* The geometry, lights and articulated hands are rendered in Blender.
   Small WebP sheets give the same poses during scrubbing and playback,
   including in file:// previews and browsers without GPU acceleration. */
(() => {
  'use strict';
  const section = document.querySelector('#rescue');
  if (!section) return;
  const $ = s => section.querySelector(s);
  const header = document.querySelector('.header');
  const stage = $('.rescue-stage');
  const layout = $('.rescue-layout');
  const heading = [...$('.story-title').children];
  const copy = [...$('.story-script').children];
  const steps = [...section.querySelectorAll('[data-rescue]')];
  const replay = $('#replay');
  const poster = $('.reel-poster');
  const canvas = $('#hand');
  const ctx = canvas.getContext('2d');
  const floor = $('.floor');
  const sparkle = $('.shine');
  const marks = $('.gone');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:760px)').matches || navigator.connection?.saveData;
  const frameWidth = small ? 480 : 704;
  const folder = 'assets/handoff/';
  const frames = 288;
  const perImage = 8;
  const lastSheet = frames/perImage - 1;
  const stops = [.058, .211, .52, .975];
  const duration = 12000;
  const clamp = x => Math.min(1, Math.max(0,x));
  const ease = x => x*x*(3-2*x);
  const mix = (a,b,p) => a+(b-a)*p;
  canvas.width = frameWidth;
  canvas.height = frameWidth*7/8;
  ctx.imageSmoothingQuality = 'low';

  // Keep only the visible group and its immediate neighbours decoded.
  // The small overview provides a frame even when scrolling beyond the cache.
  const cache = new Map();
  const failed = new Set();
  let overview, painted = '', currentFrame = 0;
  function requestImage(key, name) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = async () => {
      try { await im.decode(); } catch { /* onload succeeded */ }
      if (key === 'overview') overview = im;
      else if (cache.get(key)?.im === im) cache.get(key).ready = true;
      else return;
      paint();
    };
    im.onerror = () => {
      failed.add(key);
      if (key !== 'overview') cache.delete(key);
      paint();
    };
    im.src = folder + name + '.webp?v=motopedia';
    return im;
  }
  function prepare(key) {
    if (key<0 || key>lastSheet || cache.has(key) || failed.has(key)) return;
    const name = (small?'small-':'wide-') + String(key).padStart(2,'0');
    cache.set(key, {im:requestImage(key, name), ready:false});
  }
  function paint() {
    const page = Math.floor(currentFrame/perImage);
    const sheet = cache.get(page);
    const ready = sheet?.ready;
    const image = ready ? sheet.im : overview;
    if (!image) return;
    const w = image.naturalWidth / 4, h = w*7/8;
    const slots = 4 * image.naturalHeight / h;
    const slot = ready ? currentFrame%perImage : Math.round(currentFrame*(slots-1)/(frames-1));
    const tag = ready ? String(currentFrame) : 'preview-'+slot;
    if (tag === painted) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,(slot%4)*w,Math.floor(slot/4)*h,w,h,0,0,canvas.width,canvas.height);
    poster.hidden = true;
    canvas.dataset.frame = painted = tag;
  }
  let settle;
  function seekFrame(frame) {
    const skipping = Math.abs(frame-currentFrame)>2;
    const dir = frame>=currentFrame ? 1 : -1;
    currentFrame = frame;
    const page = Math.floor(frame/perImage);
    for (const key of cache.keys()) {
      if (Math.abs(key-page)>1) cache.delete(key);
    }
    clearTimeout(settle);
    if (skipping && overview) {
      // Scrub from the overview instead of decoding every skipped sheet.
      settle = setTimeout(()=>prepare(page), 80);
    } else {
      prepare(page);
    }
    if (!skipping && (!reduced.matches || section.hasAttribute('data-motion'))) {
      prepare(page+dir);
    }
    paint();
  }

  let chapter = -1;
  let lastFrame = -1;
  let position = 0;
  function render(p) {
    position = clamp(p);
    const next = p < .136 ? 0 : p < .31 ? 1 : p < .70 ? 2 : 3;
    if (chapter !== next) {
      section.dataset.chapter = chapter = next;
      steps.forEach((b,i) => {
        heading[i].hidden = copy[i].hidden = i !== chapter;
        b.setAttribute('aria-pressed', String(i === chapter));
      });
    }
    const frame = Math.round(position*(frames-1));
    if (frame === lastFrame) return;
    lastFrame = frame;
    const phase = (a,b) => ease(clamp((p-a)/(b-a)));
    const lift = phase(.385,.55);
    const low = phase(.23,.395)-lift;
    const color = 1-phase(.08,.15)+phase(.82,.94);
    sparkle.style.opacity = color;
    sparkle.style.transform = 'scale(' + (.87 + .14*color + .05*Math.sin(p*30)) + ')';
    marks.style.opacity = phase(.14,.19)-phase(.25,.32);
    floor.style.transform = 'translateX('+(6*low+9*phase(.79,.91))+'%) scale('+(1+.32*low)+')';
    floor.style.opacity = .46+.42*low;
    seekFrame(frame);
  }

  let start = 0, travel = 0, play = null, lastTick = 0, tickId = 0;
  let auto = !reduced.matches && !navigator.connection?.saveData && (!location.hash || location.hash==='#rescue');
  let scrollTarget = 0;
  let observedTop = scrollY;
  const atScroll = () => travel ? clamp((scrollY-start)/travel) : position;
  function measure() {
    if (header.querySelector('nav.open')) return;
    const bar = header.offsetHeight;
    section.style.setProperty('--bar-height',bar+'px');
    section.removeAttribute('data-inline');
    const inline = reduced.matches || layout.offsetHeight>stage.clientHeight+1;
    section.toggleAttribute('data-inline',inline);
    start = section.getBoundingClientRect().top+scrollY-bar;
    travel = inline ? 0 : Math.max(0,section.offsetHeight-stage.offsetHeight);
    if (!play) {
      if (travel) render(atScroll());
      scrollTarget = position;
      control();
    }
    observedTop = scrollY;
  }
  function control() {
    const end = position>=.995;
    const mode = play ? 'pause' : end ? 'restart' : 'play';
    if (replay.dataset.mode === mode) return;
    replay.dataset.mode = mode;
    replay.querySelector('span').textContent = play ? 'Jeda' : end ? 'Putar ulang' : 'Putar animasi';
  }
  function requestTick() {
    if (!tickId && !document.hidden) tickId = requestAnimationFrame(tick);
  }
  function interrupt() {
    auto = false;
    if (!play) return;
    play = null;
    scrollTarget = position;
    control();
  }
  function move(to, ms, smooth) {
    auto = false;
    section.setAttribute('data-motion','');
    play = { from:position, to, elapsed:0, duration:Math.max(ms,1), smooth };
    lastTick = performance.now();
    control();
    requestTick();
  }
  function tick(now) {
    tickId = 0;
    const elapsed = Math.max(1,Math.min(64,now-lastTick));
    lastTick = now;
    if (play) {
      play.elapsed += elapsed;
      const t = clamp(play.elapsed/play.duration);
      render(mix(play.from,play.to,play.smooth ? ease(t) : t));
      // During a playback, keep the scroll position on this same frame.
      // Wheel, pointer and keyboard input return control immediately.
      if (travel && (t===1 || Math.abs(start+position*travel-observedTop)>=travel/frames)) {
        observedTop = start + position*travel;
        window.scrollTo({top:observedTop,behavior:'instant'});
      }
      if (t===1) interrupt();
      else requestTick();
      return;
    }
    const change = scrollTarget - position;
    if (Math.abs(change)<.0005) {
      render(scrollTarget);
      control();
      return;
    }
    const follow = 1-Math.exp(-elapsed/32);
    render(position + change*follow);
    control();
    requestTick();
  }
  function handleScroll() {
    if (!travel || Math.abs(scrollY-observedTop)<1.5) return;
    observedTop = scrollY;
    if (play) interrupt();
    auto = false;
    scrollTarget = atScroll();
    if (scrollY>start+travel+stage.offsetHeight) {
      render(1);
      control();
    } else requestTick();
  }
  replay.addEventListener('click',()=>{
    if (play) { interrupt(); return; }
    if (position>=.995) render(0);
    move(1,(1-position)*duration,false);
  });
  steps.forEach((button,i)=>button.addEventListener('click',()=>{
    interrupt();
    if (reduced.matches) {
      render(stops[i]);
      scrollTarget=position;
      control();
    } else {
      move(stops[i], Math.abs(stops[i]-position)*600+160, true);
    }
  }));

  window.addEventListener('scroll',handleScroll,{passive:true});
  window.addEventListener('wheel',interrupt,{passive:true});
  window.addEventListener('touchstart',e=>{
    if (!e.target.closest('.story-actions')) interrupt();
  },{passive:true});
  window.addEventListener('keydown',e=>{
    if (e.target.closest('button') && ['Enter',' '].includes(e.key)) return;
    if (['ArrowDown','ArrowUp','PageUp','PageDown','Home','End',' ','Escape','Tab'].includes(e.key)) interrupt();
  });
  document.addEventListener('pointerdown',e=>{
    if (!e.target.closest('.story-actions')) interrupt();
  });
  $('.playback a').addEventListener('click',interrupt);
  window.addEventListener('resize',measure);
  reduced.addEventListener('change',()=>{
    interrupt();
    section.removeAttribute('data-motion');
    measure();
  });
  function startOnce() {
    if (!auto || document.hidden) return;
    if (document.querySelector('.logo-reveal') || poster.hidden===false && !failed.size) {
      setTimeout(startOnce,120);
      return;
    }
    if (Math.abs(scrollY-start)<3 && position<.01) move(1,duration,false);
    auto=false;
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) {
      lastTick=performance.now();
      if (play || position !== scrollTarget) requestTick();
      else startOnce();
    }
  });
  requestImage('overview','skim');
  measure();
  if (!travel) render(position);
  document.fonts.ready.then(measure);
  setTimeout(startOnce,400);
})();
