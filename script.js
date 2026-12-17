(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Page 1 entrance ---------- */
  const page1 = document.querySelector('.page1');
  requestAnimationFrame(() => requestAnimationFrame(() => page1.classList.add('is-ready')));

  /* ---------- Count-up, once, on the Features list and PR count ---------- */
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    if (reduce || !target) return;
    const dur = 900, t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased);
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { countUp(e.target); countIO.unobserve(e.target); }
    });
  }, { threshold: 1 });
  document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Flow diagrams pulse only while on screen ---------- */
  if (!reduce) {
    const flowIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        e.target.classList.add('is-live');
        e.target.classList.toggle('is-paused', !e.isIntersecting);
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('[data-flow]').forEach((f) => flowIO.observe(f));
  }

  /* ---------- Current section in nav ---------- */
  const navLinks = [...document.querySelectorAll('.strip__nav a')];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => secIO.observe(s));

  /* ---------- DIP-24 pin-out ---------- */
  const skills = [
    ['Go', 'lang'], ['Python', 'lang'], ['C++', 'lang'], ['Java', 'lang'], ['SQL', 'lang'],
    ['Pandas', 'lib'], ['NumPy', 'lib'], ['Scikit-learn', 'lib'], ['SciPy', 'lib'], ['Matplotlib', 'lib'],
    ['React', 'lib'], ['Node.js', 'lib'], ['Express.js', 'lib'], ['Next.js', 'lib'],
    ['PostgreSQL', 'tool'], ['MongoDB', 'tool'], ['Redis', 'tool'], ['Git', 'tool'], ['Docker', 'tool'],
    ['FastAPI', 'tool'], ['Firebase', 'tool'], ['Android Studio', 'tool'], ['Prometheus', 'tool'], ['Grafana', 'tool'],
  ];
  const dip = document.querySelector('[data-dip]');
  if (dip) {
    const frag = document.createDocumentFragment();
    const body = document.createElement('div');
    body.className = 'dip__body';
    body.style.gridRow = '1 / span 12';
    body.innerHTML = '<span class="dip__label">SG · IIITJ 28</span>';
    frag.appendChild(body);
    const makePin = (n, side, row) => {
      const [name, group] = skills[n - 1];
      const pin = document.createElement('div');
      pin.className = `pin pin--${side}`;
      pin.dataset.group = group;
      const label = document.createElement('span');
      label.className = 'pin__name';
      label.textContent = name;
      label.style.gridRow = row;
      const leg = document.createElement('span');
      leg.className = 'pin__leg';
      leg.textContent = n;
      leg.style.gridRow = row;
      leg.setAttribute('aria-hidden', 'true');
      pin.append(side === 'l' ? label : leg, side === 'l' ? leg : label);
      return pin;
    };
    for (let r = 1; r <= 12; r++) {
      frag.appendChild(makePin(r, 'l', r));          // pins 1-12 down the left
      frag.appendChild(makePin(25 - r, 'r', r));     // pins 24-13 down the right
    }
    dip.appendChild(frag);
    dip.setAttribute('role', 'img');
    dip.setAttribute('aria-label', 'Skills as a 24-pin package: ' + skills.map(([s], i) => `pin ${i + 1} ${s}`).join(', '));

    const rows = [...document.querySelectorAll('.tbl--pins tbody tr')];
    const pins = [...dip.querySelectorAll('.pin')];
    const light = (group) => {
      dip.classList.toggle('is-hl', !!group);
      pins.forEach((p) => p.classList.toggle('is-on', p.dataset.group === group));
      rows.forEach((r) => r.classList.toggle('is-on', r.dataset.group === group));
    };
    rows.forEach((r) => {
      r.addEventListener('pointerenter', () => light(r.dataset.group));
      r.addEventListener('pointerleave', () => light(null));
    });
    dip.addEventListener('pointerover', (e) => {
      const pin = e.target.closest('.pin__name, .pin__leg');
      if (pin) light(pin.parentElement.dataset.group);
    });
    dip.addEventListener('pointerleave', () => light(null));
  }
})();
