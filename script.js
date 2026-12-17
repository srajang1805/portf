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


  /* ---------- Shared: decode text from noise ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&<>/+=';
  const rand = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  // Resolves `to` left to right inside `el`; returns a cancel function.
  const decode = (el, to, { step = 28, spin = 4, tick = 32, mark = false } = {}) => {
    if (reduce) { el.textContent = to; return () => {}; }
    const chars = [...to];
    let frame = 0, raf, last = 0, done = false;
    const total = chars.length * (step / tick) + spin;
    const draw = (now) => {
      if (now - last < tick) { raf = requestAnimationFrame(draw); return; }
      last = now; frame++;
      let html = '';
      chars.forEach((c, i) => {
        const settleAt = i * (step / tick) + spin;
        if (c === ' ' || frame >= settleAt) html += c === ' ' ? ' ' : escapeHtml(c);
        else html += mark ? `<span class="ch is-noise">${rand()}</span>` : rand();
      });
      el.innerHTML = html;
      if (frame < total) raf = requestAnimationFrame(draw);
      else { el.textContent = to; done = true; }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); if (!done) el.textContent = to; };
  };
  function escapeHtml(c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c; }

  /* ---------- Name decode on load (lead of the entrance) ---------- */
  const nameEl = document.querySelector('[data-decode]');
  if (nameEl) {
    const finalName = nameEl.textContent;
    nameEl.setAttribute('aria-label', finalName);
    const inner = document.createElement('span');
    inner.setAttribute('aria-hidden', 'true');
    inner.textContent = finalName;
    nameEl.textContent = '';
    nameEl.appendChild(inner);
    decode(inner, finalName, { step: 40, spin: 6, tick: 34, mark: true });
  }

  /* ---------- Figure 1: morph between pipelines ---------- */
  const PIPES = {
    analytics: { name: 'distributed web analytics pipeline', core: 1, nodes: [
      ['10,000+', 'web sources'], ['Go', 'extraction pipeline'], ['JSONL', '60%+ smaller files'], ['Graph', 'from web metadata'], ['Grafana', 'real-time evaluation']] },
    traffic: { name: 'event intelligence platform', core: 2, nodes: [
      ['8,173', 'incident records'], ['Forecast', 'congestion model'], ['FAISS', 'vector index'], ['RAG + sim', '<30 ms'], ['Report', 'resource allocation']] },
    wildfire: { name: 'wildfire risk prediction system', core: 2, nodes: [
      ['4.7M+', 'NASA FIRMS records'], ['Features', 'engineering'], ['XGBoost', '96.07% recall'], ['FastAPI', 'serving'], ['Android', 'osmdroid heatmaps']] },
  };
  const morphFlow = document.querySelector('[data-morph]');
  if (morphFlow) {
    const core = morphFlow.querySelector('.flow__core');
    const nodes = [...morphFlow.querySelectorAll('.node')];
    const figName = document.querySelector('[data-fig-name]');
    const btns = [...document.querySelectorAll('.switch__b')];
    let cancels = [];
    const placeCore = (idx) => {
      const n = nodes[idx];
      core.style.setProperty('--cy', n.offsetTop + 'px');
      core.style.setProperty('--ch', n.offsetHeight + 'px');
      nodes.forEach((x, i) => x.classList.toggle('is-core', i === idx));
    };
    let current = 'analytics';
    placeCore(PIPES[current].core);
    addEventListener('resize', () => placeCore(PIPES[current].core));
    document.fonts && document.fonts.ready.then(() => placeCore(PIPES[current].core));

    const show = (key) => {
      if (key === current) return;
      current = key;
      cancels.forEach((c) => c()); cancels = [];          // interruption: finish in-flight text at once
      const p = PIPES[key];
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pipe === key)));
      placeCore(p.core);                                   // block slides together with the text decode
      nodes.forEach((n, i) => {
        const [big, small] = p.nodes[i];
        cancels.push(decode(n.querySelector('b'), big, { step: 18, spin: 3, tick: 30 }));
        cancels.push(decode(n.querySelector('span'), small, { step: 10, spin: 3, tick: 30 }));
      });
      figName.textContent = p.name;
      morphFlow.classList.remove('is-live'); void morphFlow.offsetWidth; // restart the pulse from the source
      if (!reduce) morphFlow.classList.add('is-live');
    };
    btns.forEach((b) => b.addEventListener('click', () => show(b.dataset.pipe)));
  }

  /* ---------- Query console: streamed, cited answers ---------- */
  const ANSWERS = {
    go: { a: 'At Atomity GmbH (Jun – Aug 2026) Srajan built Go microservices for cloud infrastructure that cut system resource use by **30%** across automated workflows, and engineered **10+** high-performance REST APIs. His analytics platform also runs a Go extraction pipeline over **10,000+** sources.',
          src: [['#s-atomity', '§3.1 Atomity GmbH'], ['#s-analytics', '§4.1 Web analytics platform']] },
    ml: { a: 'His wildfire model, XGBoost over **4.7M+** NASA FIRMS records, reaches **90.14%** accuracy and **96.07%** recall. For traffic police he built a congestion forecaster on **8,173** incidents and a FAISS RAG system that answers in under **30\u00a0ms**.',
          src: [['#s-wildfire', '§4.3 Wildfire risk'], ['#s-traffic', '§4.2 Event intelligence']] },
    oss: { a: '**20+** merged pull requests. In CNCF Headlamp, the official Kubernetes UI, he executed an authentication refactor, added automated CI tests and built new UI features; at Sugar Labs he refactored core JavaScript logic to correct musical consistency.',
          src: [['#s-oss', '§5 Ecosystem']] },
    cp: { a: '**1000+** DSA problems solved, a **1800+** LeetCode rating with the Knight badge (top **5%**), and Pupil on Codeforces. National finalist at Flipkart Gridlock 2.0, and top **126** of **25,000+** for the Algo Technical University fellowship.',
          src: [['#s-ratings', '§6 Ratings']] },
    lead: { a: 'Selected from **300** CSE students as Fusion ERP Domain Lead, he leads a **100**-member domain, supervises **25** cross-functional teams, and integrated **25** core modules into the mobile app on a short deadline.',
          src: [['#s-fusion', '§3.2 Fusion ERP']] },
  };
  const consoleEl = document.querySelector('.console');
  if (consoleEl) {
    const qText = consoleEl.querySelector('[data-q-text]');
    const aText = consoleEl.querySelector('[data-a-text]');
    const srcBox = consoleEl.querySelector('[data-src]');
    const asks = [...document.querySelectorAll('.ask')];
    let run = 0;
    const renderSrc = (src) => { srcBox.innerHTML = src.map(([h, l]) => `<a class="src" href="${h}">${l}</a>`).join(''); };
    const ask = async (key, btn) => {
      const my = ++run;                                    // interruption: newer question wins
      const { a, src } = ANSWERS[key];
      asks.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      qText.textContent = btn.textContent;
      renderSrc(src);
      const words = a.split(' ');
      if (reduce) { aText.innerHTML = words.map((w) => w.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')).join(' '); return; }
      consoleEl.classList.add('is-thinking'); consoleEl.classList.remove('is-streaming');
      aText.innerHTML = '';
      await new Promise((r) => setTimeout(r, 380));
      if (my !== run) return;
      consoleEl.classList.replace('is-thinking', 'is-streaming');
      const gap = Math.max(14, Math.min(34, 1100 / words.length));
      for (const w of words) {
        if (my !== run) return;
        const span = document.createElement('span');
        span.className = 'tok';
        span.innerHTML = w.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        aText.append(span, ' ');
        await new Promise((r) => setTimeout(r, gap * (/[.,;]$/.test(w) ? 3 : 1)));
      }
      if (my === run) consoleEl.classList.remove('is-streaming');
    };
    const stacked = matchMedia('(max-width: 1000px)');
    asks.forEach((b) => b.addEventListener('click', () => {
      // on stacked layouts the answer sits below the questions: bring it into view
      if (stacked.matches) consoleEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      ask(b.dataset.q, b);
    }));
    // replay the default answer once, when the console first comes into view
    const qIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { qIO.disconnect(); if (run === 0) ask('go', asks[0]); }
    }, { threshold: 0.5 });
    qIO.observe(consoleEl);
    // citations: jump to the source and flash it
    srcBox.addEventListener('click', (e) => {
      const link = e.target.closest('.src');
      if (!link) return;
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      target.classList.remove('is-cited'); void target.offsetWidth;
      setTimeout(() => target.classList.add('is-cited'), reduce ? 0 : 450);
      history.replaceState(null, '', link.getAttribute('href'));
    });
  }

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
      const k = (n - 1) / 23; const d = Math.round(640 * (1 - Math.pow(1 - k, 1.6)));
      leg.style.setProperty('--d', d + 'ms'); label.style.setProperty('--d', d + 'ms');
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

    const dipIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { dip.classList.add('is-in'); dipIO.disconnect(); }
    }, { threshold: 0.35 });
    dipIO.observe(dip);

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
