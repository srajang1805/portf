(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ink registration on headings ---------- */
  const inks = document.querySelectorAll('.ink');
  const inkIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); inkIO.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  inks.forEach((el) => inkIO.observe(el));

  /* ---------- Header progress: pac eats the pellet line ---------- */
  const track = document.querySelector('.track');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    track.style.setProperty('--p', p.toFixed(4));
    track.classList.toggle('is-back', scrollY < lastY - 1);
    lastY = scrollY;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* current section in nav */
  const navLinks = [...document.querySelectorAll('.bar__nav a')];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => secIO.observe(s));

  /* ---------- Hero chomp ---------- */
  const chomp = document.querySelector('[data-chomp]');
  const row = chomp.querySelector('.chomp__row');
  const pelletBox = chomp.querySelector('.chomp__pellets');
  const pac = chomp.querySelector('.pac--hero');
  let pellets = [];
  const buildPellets = () => {
    const w = row.clientWidth - 48;
    const n = Math.max(6, Math.floor(w / 28));
    pelletBox.innerHTML = '<i></i>'.repeat(n);
    pellets = [...pelletBox.children];
  };
  const pauseSvg = (svg) => svg.pauseAnimations && svg.pauseAnimations();
  const playSvg = (svg) => svg.unpauseAnimations && svg.unpauseAnimations();

  let running = false;
  const run = () => {
    if (running) return;
    running = true;
    pellets.forEach((p) => p.classList.remove('is-eaten'));
    const end = row.clientWidth - 40;
    const centres = pellets.map((p) => p.offsetLeft + 4);
    const dur = Math.max(1100, end * 2.4);
    const t0 = performance.now();
    playSvg(pac);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const x = end * k;
      pac.style.setProperty('--x', x + 'px');
      const mouth = x + 30;
      pellets.forEach((p, i) => { if (centres[i] < mouth) p.classList.add('is-eaten'); });
      if (k < 1) requestAnimationFrame(step);
      else { pauseSvg(pac); running = false; }
    };
    requestAnimationFrame(step);
  };
  buildPellets();
  if (reduce) {
    pauseSvg(pac);
  } else {
    pac.style.setProperty('--x', '0px');
    setTimeout(run, 500);
  }
  row.addEventListener('click', () => { if (!reduce) run(); });
  let rw = row.clientWidth;
  addEventListener('resize', () => {
    if (row.clientWidth === rw) return;
    rw = row.clientWidth;
    buildPellets();
    if (!running) pac.style.setProperty('--x', reduce ? '0px' : (row.clientWidth - 40) + 'px');
    if (!running) pellets.forEach((p) => p.classList.add('is-eaten'));
    if (reduce) pellets.forEach((p) => p.classList.remove('is-eaten'));
  });

  /* ---------- Ghost eyes follow the pointer ---------- */
  const ghosts = [...document.querySelectorAll('svg.ghost')];
  let mx = innerWidth / 2, my = innerHeight / 2, eyeQueued = false;
  const aimEyes = () => {
    eyeQueued = false;
    ghosts.forEach((g) => {
      const r = g.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = mx - (r.left + r.width / 2);
      const dy = my - (r.top + r.height * 0.43);
      const d = Math.hypot(dx, dy) || 1;
      g.style.setProperty('--lx', (dx / d * 1.4).toFixed(2) + 'px');
      g.style.setProperty('--ly', (dy / d * 1.6).toFixed(2) + 'px');
    });
  };
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!eyeQueued) { eyeQueued = true; requestAnimationFrame(aimEyes); }
    }, { passive: true });
  }

  /* ---------- Roster: frightened morph on hover / focus ---------- */
  document.querySelectorAll('.cast').forEach((cast) => {
    let flashTimer, flashLoop;
    const scare = () => {
      clearTimeout(flashTimer); clearInterval(flashLoop);
      cast.classList.add('is-scared');
      if (reduce) return;
      flashTimer = setTimeout(() => {
        flashLoop = setInterval(() => cast.classList.toggle('is-flash'), 180);
      }, 1100);
    };
    const calm = () => {
      clearTimeout(flashTimer); clearInterval(flashLoop);
      cast.classList.remove('is-scared', 'is-flash');
    };
    cast.addEventListener('pointerenter', scare);
    cast.addEventListener('pointerleave', calm);
    cast.addEventListener('focus', scare);
    cast.addEventListener('blur', calm);
  });

  /* ---------- Pause looping SVG animations offscreen ---------- */
  const loopSvgs = [...document.querySelectorAll('.cast .ghost, .pac--track')];
  if (reduce) {
    loopSvgs.forEach(pauseSvg);
  } else {
    const loopIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? playSvg : pauseSvg)(e.target));
    });
    loopSvgs.forEach((s) => loopIO.observe(s));
  }
  document.addEventListener('visibilitychange', () => {
    if (reduce) return;
    loopSvgs.forEach(document.hidden ? pauseSvg : playSvg);
  });

  /* ---------- Open-source PR pellets ---------- */
  const prBox = document.querySelector('.oss__pellets');
  if (prBox) {
    prBox.innerHTML = '<i></i>'.repeat(20);
    [...prBox.children].forEach((p, i) => { p.style.transitionDelay = reduce ? '0ms' : (i * 40) + 'ms'; });
    const prIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { prBox.classList.add('is-in'); prIO.disconnect(); }
    }, { threshold: 0.5 });
    prIO.observe(prBox);
  }
})();
