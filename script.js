(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = { sig: '#d4ff3a', ice: '#8fe3ff', ink: '#eef1f4', dim: '#4a5260', bg: '13,15,19' };
  const raf2 = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

  /* ======================================================================
     Text decode: characters resolve out of noise, left to right
     ====================================================================== */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]=+*#';
  const rnd = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  const esc = (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c);
  const decode = (el, to, { step = 30, spin = 5, tick = 32, mark = false } = {}) => {
    if (reduce) { el.textContent = to; return () => {}; }
    const chars = [...to];
    let frame = 0, last = 0, id, done = false;
    const total = chars.length * (step / tick) + spin;
    const draw = (now) => {
      if (now - last >= tick) {
        last = now; frame++;
        let html = '';
        chars.forEach((c, i) => {
          if (c === ' ' || frame >= i * (step / tick) + spin) html += esc(c);
          else html += mark ? `<span class="ch-n">${esc(rnd())}</span>` : esc(rnd());
        });
        el.innerHTML = html;
      }
      if (frame < total) id = requestAnimationFrame(draw);
      else { el.textContent = to; done = true; }
    };
    id = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(id); if (!done) el.textContent = to; };
  };

  // Hero name: the lead of the entrance
  const hero = document.querySelector('.hero');
  const nameEl = document.querySelector('[data-decode]');
  if (nameEl) {
    const txt = nameEl.textContent;
    nameEl.setAttribute('aria-label', txt);
    const inner = document.createElement('span');
    inner.setAttribute('aria-hidden', 'true');
    inner.textContent = txt;
    nameEl.textContent = '';
    nameEl.appendChild(inner);
    decode(inner, txt, { step: 46, spin: 7, tick: 34, mark: true });
  }
  raf2(() => hero.classList.add('is-ready'));

  // Section headings decode once as they arrive
  const headIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      headIO.unobserve(e.target);
      const txt = e.target.textContent;
      e.target.setAttribute('aria-label', txt);
      const span = document.createElement('span');
      span.setAttribute('aria-hidden', 'true');
      e.target.textContent = '';
      e.target.appendChild(span);
      decode(span, txt, { step: 22, spin: 4, tick: 30, mark: true });
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-decode-in]').forEach((h) => headIO.observe(h));

  /* ======================================================================
     Count-up once
     ====================================================================== */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, target = Number(el.dataset.count);
      if (reduce) return;
      const t0 = performance.now(), dur = 1100;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }, { threshold: 1 });
  document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

  /* ======================================================================
     Nav: current section
     ====================================================================== */
  const navLinks = [...document.querySelectorAll('.nav__links a')];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => secIO.observe(s));

  // project trace steps
  document.querySelectorAll('.trace').forEach((t) => [...t.children].forEach((c, i) => c.style.setProperty('--k', i)));

  /* ======================================================================
     Particle field: one cloud morphing between four engineered shapes
     ====================================================================== */
  const field = document.querySelector('.field');
  if (field) {
    const canvas = field.querySelector('.field__canvas');
    const ctx = canvas.getContext('2d');
    const stage = field.querySelector('.field__stage');
    const tabs = [...field.querySelectorAll('.tab')];
    const pauseBtn = field.querySelector('.field__pause');
    const kEl = field.querySelector('[data-field-k]');
    const vEl = field.querySelector('[data-field-v]');
    const capEl = field.querySelector('[data-field-cap]');
    const ORDER = ['backend', 'ml', 'oss', 'algo'];
    const LABEL = {
      backend: ['Go service mesh', '−30% cloud resource use', 'a Go service mesh'],
      ml: ['Neural network', '96.07% recall on 4.7M+ records', 'a neural network'],
      oss: ['Git branch graph', '20+ PRs merged upstream', 'a git branch graph'],
      algo: ['Search tree', '1800+ LeetCode, top 5%', 'a binary search tree'],
    };

    // seeded random so shapes are stable
    let seed = 7;
    const sr = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // ---- shape builders: nodes [{x,y,r,hot}] and edges [[a,b,hot]] in a -1..1 box
    const SHAPES = {
      backend() {
        const n = [{ x: 0, y: 0, r: 0.11, hot: 1 }];
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; n.push({ x: Math.cos(a) * 0.5, y: Math.sin(a) * 0.5, r: 0.07 }); }
        for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2 - Math.PI / 2; n.push({ x: Math.cos(a) * 0.92, y: Math.sin(a) * 0.92, r: 0.05 }); }
        const e = [];
        for (let i = 1; i <= 6; i++) { e.push([0, i, 1]); e.push([i, (i % 6) + 1]); e.push([i, i + 6]); e.push([(i % 6) + 1, i + 6]); }
        return { n, e };
      },
      ml() {
        const layers = [3, 5, 5, 2], n = [], e = [], idx = [];
        layers.forEach((count, L) => {
          const x = -0.85 + (L / (layers.length - 1)) * 1.7; idx[L] = [];
          for (let j = 0; j < count; j++) { idx[L].push(n.length); n.push({ x, y: (j - (count - 1) / 2) * 0.36, r: 0.06 }); }
        });
        const path = [idx[0][1], idx[1][3], idx[2][1], idx[3][0]];
        path.forEach((p) => (n[p].hot = 1));
        for (let L = 0; L < layers.length - 1; L++) idx[L].forEach((a) => idx[L + 1].forEach((b) => {
          const hot = path.includes(a) && path.includes(b) && path.indexOf(b) === path.indexOf(a) + 1;
          e.push([a, b, hot ? 1 : 0]);
        }));
        return { n, e };
      },
      oss() {
        const n = [], e = [];
        const main = [-0.95, -0.6, -0.3, 0.05, 0.35, 0.7, 0.95].map((x) => n.push({ x, y: 0.12, r: 0.05 }) - 1);
        for (let i = 0; i < main.length - 1; i++) e.push([main[i], main[i + 1]]);
        const b1 = [[-0.45, -0.45], [-0.12, -0.45], [0.2, -0.45]].map(([x, y]) => n.push({ x, y, r: 0.045, hot: 1 }) - 1);
        e.push([main[1], b1[0], 1, 'curve']); e.push([b1[0], b1[1], 1]); e.push([b1[1], b1[2], 1]); e.push([b1[2], main[4], 1, 'curve']);
        const b2 = [[0.2, 0.62], [0.5, 0.62]].map(([x, y]) => n.push({ x, y, r: 0.045 }) - 1);
        e.push([main[3], b2[0], 0, 'curve']); e.push([b2[0], b2[1]]); e.push([b2[1], main[5], 0, 'curve']);
        n[main[4]].hot = 1; n[main[4]].r = 0.075;
        return { n, e };
      },
      algo() {
        const n = [], e = [];
        const build = (x, y, spread, depth, onPath, dirs) => {
          const id = n.push({ x, y, r: 0.058, hot: onPath ? 1 : 0 }) - 1;
          if (depth < 4) {
            const go = dirs[depth];
            [-1, 1].forEach((s) => {
              const child = build(x + s * spread, y + 0.46, spread / 2, depth + 1, onPath && s === go, dirs);
              e.push([id, child, onPath && s === go ? 1 : 0]);
            });
          }
          return id;
        };
        build(0, -0.86, 0.48, 0, true, [1, -1, 1, 1]);
        return { n, e };
      },
    };

    // ---- sample a shape into exactly N target points
    const sample = (shape, N) => {
      seed = 11;
      const pts = [];
      const edgeLen = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
      const along = (a, b, t, curve) => {
        if (!curve) return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
        const cx = a.x + (b.x - a.x) * 0.15, cy = b.y; // gentle elbow like a git graph
        const u = 1 - t;
        return [u * u * a.x + 2 * u * t * cx + t * t * b.x, u * u * a.y + 2 * u * t * cy + t * t * b.y];
      };
      const nodeShare = 0.42;
      const nNodes = Math.floor(N * nodeShare), nEdges = N - nNodes;
      const rTotal = shape.n.reduce((s, d) => s + d.r, 0);
      shape.n.forEach((d) => {
        const k = Math.round((d.r / rTotal) * nNodes);
        for (let i = 0; i < k; i++) {
          const ring = i < k * 0.6;
          const a = sr() * Math.PI * 2, rr = ring ? d.r : d.r * Math.sqrt(sr()) * 0.85;
          pts.push({ x: d.x + Math.cos(a) * rr, y: d.y + Math.sin(a) * rr, hot: d.hot ? 1 : 0 });
        }
      });
      const lTotal = shape.e.reduce((s, [a, b]) => s + edgeLen(shape.n[a], shape.n[b]), 0);
      shape.e.forEach(([a, b, hot, curve]) => {
        const A = shape.n[a], B = shape.n[b];
        const k = Math.round((edgeLen(A, B) / lTotal) * nEdges);
        for (let i = 0; i < k; i++) {
          const t = (i + sr()) / k;
          const [x, y] = along(A, B, t, curve);
          pts.push({ x: x + (sr() - 0.5) * 0.012, y: y + (sr() - 0.5) * 0.012, hot: hot ? 1 : 0 });
        }
      });
      while (pts.length < N) pts.push({ ...pts[(sr() * pts.length) | 0] });
      pts.length = N;
      return pts;
    };

    // ---- state
    let W = 0, H = 0, dpr = 1, S = 1, CX = 0, CY = 0;
    const small = matchMedia('(max-width: 600px)').matches;
    const N = small ? 900 : 1700;
    const P = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, hot: 0, k: 0.03 + Math.random() * 0.05, start: 0, ph: Math.random() * 6.28 }));
    const cache = {};
    ORDER.forEach((k) => { const s = SHAPES[k](); cache[k] = { shape: s, pts: sample(s, N) }; });
    let current = 'backend';
    let settleAt = 0;
    const runners = [];
    const pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.min(W, H) * 0.4; CX = W / 2; CY = H * 0.47;
    };

    const toScreen = (p) => [CX + p.x * S, CY + p.y * S];

    // assign targets by angle so the cloud swirls into the new shape
    const morphTo = (key, now = performance.now()) => {
      current = key;
      const pts = cache[key].pts.map((p) => ({ ...p, a: Math.atan2(p.y, p.x) }));
      pts.sort((a, b) => a.a - b.a);
      const order = P.map((p, i) => ({ i, a: Math.atan2(p.y - CY, p.x - CX) })).sort((a, b) => a.a - b.a);
      order.forEach((o, j) => {
        const p = P[o.i], t = pts[j];
        const [x, y] = toScreen(t);
        p.tx = x; p.ty = y; p.hot = t.hot;
        const d = Math.hypot(x - CX, y - CY) / (S || 1);
        p.start = now + d * 260;               // wave from the centre outwards
        if (!reduce) { p.vx += (Math.random() - 0.5) * 6; p.vy += (Math.random() - 0.5) * 6; } // burst
      });
      settleAt = now + 1500;
      runners.length = 0;
      // labels
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.shape === key)));
      const [k, v, cap] = LABEL[key];
      decode(kEl, k, { step: 24, spin: 4 });
      decode(vEl, v, { step: 14, spin: 4 });
      capEl.textContent = `Particle field shaped as ${cap}.`;
    };

    const spawnRunners = () => {
      const { shape } = cache[current];
      for (let i = 0; i < (small ? 10 : 18); i++) {
        const e = shape.e[(Math.random() * shape.e.length) | 0];
        runners.push({ e, t: Math.random(), sp: 0.006 + Math.random() * 0.01 });
      }
    };
    const nextEdge = (from) => {
      const { shape } = cache[current];
      const opts = shape.e.filter(([a]) => a === from);
      return opts.length ? opts[(Math.random() * opts.length) | 0] : shape.e[(Math.random() * shape.e.length) | 0];
    };

    const draw = (now) => {
      ctx.fillStyle = `rgba(${COL.bg},${reduce ? 1 : 0.34})`;
      ctx.fillRect(0, 0, W, H);
      const t = now * 0.001;
      for (let i = 0; i < N; i++) {
        const p = P[i];
        if (!reduce && now >= p.start) {
          let ax = (p.tx - p.x) * p.k, ay = (p.ty - p.y) * p.k;
          const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
          if (d2 < 6400) { const f = (1 - d2 / 6400) * 2.4; const d = Math.sqrt(d2) || 1; ax += (dx / d) * f; ay += (dy / d) * f; }
          p.vx = (p.vx + ax) * 0.84; p.vy = (p.vy + ay) * 0.84;
          p.x += p.vx + Math.sin(t * 1.3 + p.ph) * 0.12;
          p.y += p.vy + Math.cos(t * 1.1 + p.ph) * 0.12;
        } else if (reduce) { p.x = p.tx; p.y = p.ty; }
        ctx.fillStyle = p.hot ? COL.sig : (i % 7 === 0 ? COL.ice : COL.ink);
        ctx.globalAlpha = p.hot ? 0.95 : 0.55;
        const s = p.hot ? 1.9 : 1.3;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      // data runners travel the edges once the shape has settled
      if (!reduce && now > settleAt) {
        if (!runners.length) spawnRunners();
        const { shape } = cache[current];
        runners.forEach((r) => {
          r.t += r.sp;
          if (r.t >= 1) { r.e = nextEdge(r.e[1]); r.t = 0; }
          const A = shape.n[r.e[0]], B = shape.n[r.e[1]];
          const [ax, ay] = toScreen(A), [bx, by] = toScreen(B);
          const x = ax + (bx - ax) * r.t, y = ay + (by - ay) * r.t;
          ctx.fillStyle = COL.sig;
          ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill();
          ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.283); ctx.fill();
        });
      }
    };

    // ---- loop control
    let running = false, visible = true, paused = false, id = 0, cycleTimer = 0;
    const loop = (now) => { draw(now); if (running) id = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce || paused || !visible || document.hidden) return; running = true; id = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(id); };
    const scheduleCycle = () => {
      clearTimeout(cycleTimer);
      if (reduce || paused) return;
      cycleTimer = setTimeout(() => {
        if (visible && !document.hidden) morphTo(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
        scheduleCycle();
      }, 5200);
    };

    resize();
    // initial: scatter, then assemble
    P.forEach((p) => { const a = Math.random() * 6.283, r = Math.max(W, H) * (0.5 + Math.random() * 0.5); p.x = CX + Math.cos(a) * r; p.y = CY + Math.sin(a) * r; });
    morphTo('backend', performance.now() + 250);
    if (reduce) { draw(performance.now()); } else { start(); scheduleCycle(); }

    tabs.forEach((tb) => tb.addEventListener('click', () => {
      morphTo(tb.dataset.shape);
      if (reduce) draw(performance.now());
      scheduleCycle();                         // a manual pick restarts the timer
    }));
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.setAttribute('aria-label', paused ? 'Resume the morph cycle' : 'Pause the morph cycle');
      if (paused) { stop(); clearTimeout(cycleTimer); } else { start(); scheduleCycle(); }
    });
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; });
    stage.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(field);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    let rw = W;
    addEventListener('resize', () => {
      resize();
      if (Math.abs(W - rw) < 2) return;
      rw = W; morphTo(current); if (reduce) draw(performance.now());
    });
  }

  /* ======================================================================
     Agent terminal: streamed, cited answers built from page facts
     ====================================================================== */
  const ANSWERS = {
    go: { a: 'At Atomity GmbH (Jun – Aug 2026) Srajan built Go microservices for cloud infrastructure that cut system resource use by **30%** across automated workflows, and engineered **10+** high-performance REST APIs. His analytics platform also runs a Go extraction pipeline over **10,000+** sources.',
      src: [['#work', 'Atomity GmbH'], ['#p-analytics', 'Web analytics platform']] },
    ml: { a: 'His wildfire model, XGBoost over **4.7M+** NASA FIRMS records, reaches **90.14%** accuracy and **96.07%** recall. For traffic police he built a congestion forecaster on **8,173** incidents and a FAISS RAG system that answers in under **30 ms**.',
      src: [['#p-wildfire', 'Wildfire risk'], ['#p-traffic', 'Event intelligence']] },
    oss: { a: '**20+** merged pull requests. In CNCF Headlamp, the official Kubernetes UI, he executed an authentication refactor, added automated CI tests and built new UI features. At Sugar Labs he refactored core JavaScript logic to correct musical consistency.',
      src: [['#oss', 'Open source']] },
    cp: { a: '**1000+** DSA problems solved, a **1800+** LeetCode rating with the Knight badge (top **5%**), and Pupil on Codeforces. National finalist at the Flipkart Gridlock 2.0 ML hackathon, and top **126** of **25,000+** for the Algo Technical University fellowship.',
      src: [['#cp', 'Problem solving']] },
    stack: { a: 'Go and Python first, with C++, Java and SQL. Pandas, NumPy, Scikit-learn and SciPy for ML; React, Node.js, Express and Next.js for the web; PostgreSQL, MongoDB and Redis for data; Docker, FastAPI, Prometheus and Grafana to ship and watch it.',
      src: [['#stack', 'Stack']] },
  };
  const term = document.querySelector('.term');
  if (term) {
    const qText = term.querySelector('[data-q-text]');
    const aText = term.querySelector('[data-a-text]');
    const srcBox = term.querySelector('[data-src]');
    const prompts = [...document.querySelectorAll('.prompt')];
    const md = (w) => w.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    let run = 0;
    const ask = async (key, btn) => {
      const my = ++run;
      const { a, src } = ANSWERS[key];
      prompts.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      qText.textContent = btn.textContent;
      srcBox.innerHTML = src.map(([h, l]) => `<a class="src" href="${h}">${l}</a>`).join('');
      const words = a.split(' ');
      if (reduce) { aText.innerHTML = words.map(md).join(' '); return; }
      term.classList.add('is-thinking'); term.classList.remove('is-streaming');
      aText.innerHTML = '';
      await new Promise((r) => setTimeout(r, 520));
      if (my !== run) return;
      term.classList.replace('is-thinking', 'is-streaming');
      const gap = Math.max(14, Math.min(32, 1200 / words.length));
      for (const w of words) {
        if (my !== run) return;
        const s = document.createElement('span');
        s.className = 'tok'; s.innerHTML = md(w);
        aText.append(s, ' ');
        await new Promise((r) => setTimeout(r, gap * (/[.,;]$/.test(w) ? 3 : 1)));
      }
      if (my === run) term.classList.remove('is-streaming');
    };
    const stacked = matchMedia('(max-width: 1040px)');
    prompts.forEach((b) => b.addEventListener('click', () => {
      if (stacked.matches) term.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      ask(b.dataset.q, b);
    }));
    const tIO = new IntersectionObserver(([en]) => { if (en.isIntersecting) { tIO.disconnect(); if (run === 0) ask('go', prompts[0]); } }, { threshold: 0.5 });
    tIO.observe(term);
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

  /* ======================================================================
     Stack constellation: skills regroup when filtered
     ====================================================================== */
  const cons = document.querySelector('[data-constellation]');
  if (cons) {
    const SK = [
      ['Go', 'lang'], ['Python', 'lang'], ['C++', 'lang'], ['Java', 'lang'], ['SQL', 'lang'],
      ['Pandas', 'lib'], ['NumPy', 'lib'], ['Scikit-learn', 'lib'], ['SciPy', 'lib'], ['Matplotlib', 'lib'],
      ['React', 'lib'], ['Node.js', 'lib'], ['Express.js', 'lib'], ['Next.js', 'lib'],
      ['PostgreSQL', 'tool'], ['MongoDB', 'tool'], ['Redis', 'tool'], ['Git', 'tool'], ['Docker', 'tool'],
      ['FastAPI', 'tool'], ['Firebase', 'tool'], ['Android Studio', 'tool'], ['Prometheus', 'tool'], ['Grafana', 'tool'],
    ];
    const list = cons.querySelector('.constellation__nodes');
    const lc = cons.querySelector('.constellation__lines');
    const lctx = lc.getContext('2d');
    const nodes = SK.map(([name, g]) => {
      const li = document.createElement('li');
      li.className = 'star'; li.dataset.g = g; li.textContent = name;
      list.appendChild(li);
      return { el: li, g, x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, w: 0, h: 0, ph: Math.random() * 6.28 };
    });
    let CW = 0, CH = 0, ldpr = 1, group = 'all', tween0 = 0, filterBtns = [...document.querySelectorAll('.filters .tab')];
    const measure = () => {
      const r = cons.getBoundingClientRect();
      CW = r.width; CH = r.height;
      ldpr = Math.min(devicePixelRatio || 1, 1.75);
      lc.width = CW * ldpr; lc.height = CH * ldpr; lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      nodes.forEach((n) => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
    };
    const layout = (g) => {
      const groups = { lang: [], lib: [], tool: [] };
      nodes.forEach((n) => groups[n.g].push(n));
      const narrow = CW < 640;
      const centres = narrow
        ? { lang: [0.5, 0.16], lib: [0.5, 0.48], tool: [0.5, 0.82] }
        : { lang: [0.2, 0.32], lib: [0.62, 0.3], tool: [0.42, 0.74] };
      Object.entries(groups).forEach(([k, arr]) => {
        const lead = g === k, all = g === 'all';
        let [cx, cy] = all || lead ? centres[k] : [0, 0];
        let rx, ry;
        if (lead) { cx = 0.5; cy = 0.5; rx = CW * (narrow ? 0.3 : 0.3); ry = CH * 0.32; }
        else if (all) { rx = CW * (narrow ? 0.3 : 0.15); ry = CH * (narrow ? 0.1 : 0.17); }
        arr.forEach((n, i) => {
          n.el.classList.toggle('is-dim', !all && !lead);
          n.el.classList.toggle('is-lead', lead);
          let x, y;
          if (all || lead) {
            const a = (i / arr.length) * Math.PI * 2 + (lead ? -Math.PI / 2 : k.length);
            const rr = i === 0 ? 0 : 1;      // first of each group sits at its centre
            x = cx * CW + Math.cos(a) * rx * rr; y = cy * CH + Math.sin(a) * ry * rr;
          } else {                            // others orbit the rim
            const idx = nodes.indexOf(n);
            const a = (idx / nodes.length) * Math.PI * 2;
            x = CW / 2 + Math.cos(a) * CW * 0.46; y = CH / 2 + Math.sin(a) * CH * 0.44;
          }
          n.tx = x - n.w / 2; n.ty = y - n.h / 2;
        });
      });
      // relax overlaps
      for (let it = 0; it < 60; it++) {
        for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
          const A = nodes[a], B = nodes[b];
          const ox = Math.min(A.tx + A.w, B.tx + B.w) - Math.max(A.tx, B.tx) + 8;
          const oy = Math.min(A.ty + A.h, B.ty + B.h) - Math.max(A.ty, B.ty) + 8;
          if (ox > 0 && oy > 0) {
            if (ox < oy) { const s = (A.tx < B.tx ? -1 : 1) * ox / 2; A.tx += s; B.tx -= s; }
            else { const s = (A.ty < B.ty ? -1 : 1) * oy / 2; A.ty += s; B.ty -= s; }
          }
        }
        nodes.forEach((n) => { n.tx = Math.max(8, Math.min(CW - n.w - 8, n.tx)); n.ty = Math.max(8, Math.min(CH - n.h - 8, n.ty)); });
      }
      nodes.forEach((n) => { n.fx = n.x; n.fy = n.y; });
      tween0 = performance.now();
    };
    const ease = (k) => 1 - Math.pow(1 - k, 4);
    let on = false, cid = 0;
    const frame = (now) => {
      const k = reduce ? 1 : Math.min(1, (now - tween0) / 900);
      const t = now * 0.001;
      lctx.clearRect(0, 0, CW, CH);
      nodes.forEach((n, i) => {
        const e = ease(Math.min(1, Math.max(0, k * 1.15 - (i % 6) * 0.03)));   // slight ripple between nodes
        n.x = n.fx + (n.tx - n.fx) * e; n.y = n.fy + (n.ty - n.fy) * e;
        const bob = reduce ? 0 : Math.sin(t * 0.8 + n.ph) * 3;
        n.dx = n.x; n.dy = n.y + bob;
        n.el.style.transform = `translate(${n.dx.toFixed(1)}px, ${n.dy.toFixed(1)}px)`;
      });
      // lines: each node to its two nearest in the same visible group
      const COLR = { lang: '212,255,58', lib: '143,227,255', tool: '255,157,107' };
      nodes.forEach((a) => {
        if (group !== 'all' && a.g !== group) return;
        const near = nodes.filter((b) => b !== a && b.g === a.g)
          .map((b) => ({ b, d: Math.hypot(b.dx - a.dx, b.dy - a.dy) })).sort((p, q) => p.d - q.d).slice(0, 2);
        near.forEach(({ b }) => {
          lctx.strokeStyle = `rgba(${COLR[a.g]},${group === 'all' ? 0.22 : 0.4})`;
          lctx.lineWidth = 1;
          lctx.beginPath(); lctx.moveTo(a.dx + a.w / 2, a.dy + a.h / 2); lctx.lineTo(b.dx + b.w / 2, b.dy + b.h / 2); lctx.stroke();
        });
      });
      if (on) cid = requestAnimationFrame(frame);
    };
    const go = () => { if (on || document.hidden) return; on = true; cid = requestAnimationFrame(frame); };
    const halt = () => { on = false; cancelAnimationFrame(cid); };

    measure();
    // start collapsed at the centre so the first view assembles outward
    nodes.forEach((n) => { n.x = CW / 2 - n.w / 2; n.y = CH / 2 - n.h / 2; });
    let first = true;
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        if (first) { first = false; layout(group); }
        reduce ? frame(performance.now()) : go();
      } else halt();
    }, { threshold: 0.25 }).observe(cons);
    document.addEventListener('visibilitychange', () => (document.hidden ? halt() : null));

    filterBtns.forEach((b) => b.addEventListener('click', () => {
      group = b.dataset.group;
      filterBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      layout(group);
      if (reduce) frame(performance.now());
    }));
    let cw0 = CW;
    addEventListener('resize', () => {
      measure();
      if (Math.abs(CW - cw0) < 2) return;
      cw0 = CW; layout(group); if (reduce) frame(performance.now());
    });
  }

  /* ======================================================================
     Portrait: the photo recompiles into Go source on hover
     ====================================================================== */
  const portrait = document.querySelector('.portrait');
  if (portrait) {
    const img = portrait.querySelector('.portrait__img');
    const cv = portrait.querySelector('.portrait__code');
    const pc = cv.getContext('2d');
    const tag = portrait.querySelector('[data-portrait-tag]');
    const SRC = `package main

import ("context"; "net/http"; "time")

// Service handles one request in under 30ms.
type Service struct { cache *Cache; store Store }

func (s *Service) Handle(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 30*time.Millisecond)
	defer cancel()
	if v, ok := s.cache.Get(r.URL.Path); ok { writeJSON(w, v); return }
	v, err := s.store.Query(ctx, r.URL.Query())
	if err != nil { http.Error(w, err.Error(), 503); return }
	s.cache.Set(r.URL.Path, v); writeJSON(w, v)
}

func main() {
	srv := &Service{cache: NewCache(10_000), store: Open("postgres://")}
	http.HandleFunc("/v1/query", srv.Handle)
	log.Fatal(http.ListenAndServe(":8080", nil))
}
`.replace(/\s+/g, ' ');
    const RAMP = ' .:-=+*#%@';
    const NOISE = '01<>{}[]/=+*#&';
    let cells = [], cols = 0, rows = 0, cw = 0, ch = 0, PW = 0, PH = 0, pdpr = 1, ready = false;
    let t = 0, target = 0, from = 0, t0 = 0, ox = 0, oy = 0, pid = 0, animating = false, locked = false;
    const lens = { x: -999, y: -999 };
    const FONT = '600 10px "IBM Plex Mono", monospace';

    const build = () => {
      const r = portrait.getBoundingClientRect();
      PW = r.width; PH = r.height;
      if (!PW || !img.naturalWidth) return;
      pdpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(PW * pdpr); cv.height = Math.round(PH * pdpr);
      pc.setTransform(pdpr, 0, 0, pdpr, 0, 0);
      pc.font = FONT; pc.textBaseline = 'top';
      cw = Math.ceil(pc.measureText('M').width) + 1; ch = 12;
      cols = Math.ceil(PW / cw); rows = Math.ceil(PH / ch);
      // sample the photo at grid resolution (object-fit: cover)
      const off = document.createElement('canvas'); off.width = cols; off.height = rows;
      const oc = off.getContext('2d', { willReadFrequently: true });
      const s = Math.max(cols * cw / img.naturalWidth, rows * ch / img.naturalHeight);
      const sw = (cols * cw) / s, sh = (rows * ch) / s;
      oc.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
      const d = oc.getImageData(0, 0, cols, rows).data;
      cells = [];
      let k = 0;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, R = d[i], G = d[i + 1], B = d[i + 2];
        const lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
        const ink = d[i + 3] > 110;                    // the keyed backdrop stays empty
        let c = ' ';
        if (ink) {
          c = SRC[k++ % SRC.length];
          if (c === ' ') c = RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(lum * (RAMP.length - 1)))];
        }
        // brighten the sampled colour so dark cloth still reads as text
        // skin keeps its own colour; hair and cloth (too dark to read) turn ice blue
        const lift = Math.min(2.2, 0.8 / Math.max(lum, 0.15));
        const dark = lum < 0.16;
        cells.push({ x: x * cw, y: y * ch, c, ink, lum: dark ? 0.25 + lum : lum,
          col: dark ? 'rgb(96,150,176)' : `rgb(${Math.min(255, R * lift) | 0},${Math.min(255, G * lift) | 0},${Math.min(255, B * lift) | 0})`,
          j: Math.random() * 0.22, g: NOISE[(Math.random() * NOISE.length) | 0] });
      }
      ready = true;
    };

    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const draw = (now) => {
      pc.clearRect(0, 0, PW, PH);
      if (t <= 0.001) return;
      const maxD = Math.hypot(Math.max(ox, PW - ox), Math.max(oy, PH - oy));
      const BAND = 0.16;
      pc.font = FONT;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const dist = Math.hypot(c.x - ox, c.y - oy) / maxD;
        const thr = dist * (1 - BAND - 0.22) + c.j;     // wave from the pointer, with grain
        const s = reduce ? (t > 0.5 ? 1 : 0) : Math.min(1, Math.max(0, (t * 1 - thr) / BAND));
        if (s <= 0) continue;
        pc.globalAlpha = Math.min(1, s * 1.4);
        pc.fillStyle = '#090b0e';
        pc.fillRect(c.x, c.y, cw, ch);
        if (!c.ink && s >= 1) continue;
        if (s < 1) {                                   // the decoding front
          pc.fillStyle = '#d4ff3a';
          pc.globalAlpha = 0.35 + 0.65 * (1 - s);
          pc.fillText(NOISE[(Math.random() * NOISE.length) | 0], c.x, c.y);
          continue;
        }
        const ld = Math.hypot(c.x - lens.x, c.y - lens.y);
        if (ld < 54) {                                 // pointer lens: live, highlighted code
          pc.globalAlpha = 1;
          pc.fillStyle = ld < 30 ? '#d4ff3a' : '#8fe3ff';
          pc.fillText(Math.random() < 0.08 ? c.g : c.c, c.x, c.y);
        } else {
          pc.globalAlpha = 0.55 + c.lum * 0.45;
          pc.fillStyle = c.col;
          pc.fillText(c.c, c.x, c.y);
        }
      }
      pc.globalAlpha = 1;
    };

    const loop = (now) => {
      if (animating) {
        const k = Math.min(1, (now - t0) / (target ? 1100 : 750));
        t = from + (target - from) * ease(k);
        if (k >= 1) animating = false;
      }
      draw(now);
      const hovering = target === 1 && lens.x > -999;
      if (animating || hovering) pid = requestAnimationFrame(loop);
      else pid = 0;
    };
    const kick = () => { if (!pid) pid = requestAnimationFrame(loop); };
    let cancelTag = () => {};
    const go = (to, x, y) => {
      if (!ready) build();
      if (!ready || to === target) return;
      if (x != null) { ox = x; oy = y; }
      from = t; target = to; t0 = performance.now(); animating = true;
      portrait.classList.toggle('is-code', to === 1);
      cancelTag(); cancelTag = decode(tag, to ? 'srajan.go' : 'portrait.webp', { step: 26, spin: 4 });
      if (reduce) { t = to; animating = false; draw(); return; }
      kick();
    };
    const local = (e) => { const r = portrait.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    portrait.addEventListener('pointerenter', (e) => { if (fine.matches && !locked) go(1, ...local(e)); });
    portrait.addEventListener('pointermove', (e) => { [lens.x, lens.y] = local(e); if (target === 1) kick(); });
    portrait.addEventListener('pointerleave', (e) => {
      lens.x = lens.y = -999;
      if (fine.matches && !locked) go(0, ...local(e)); else kick();
    });
    portrait.addEventListener('click', (e) => {          // touch and keyboard: toggle and hold
      const on = target !== 1 || !locked;
      locked = on;
      const [x, y] = e.detail ? local(e) : [PW / 2, PH / 2];
      go(on ? 1 : 0, x, y);
      portrait.setAttribute('aria-pressed', String(on));
      if (!on && target === 0) portrait.setAttribute('aria-pressed', 'false');
    });
    const prep = () => document.fonts.load(FONT).then(build, build);
    if (img.complete) prep(); else img.addEventListener('load', prep, { once: true });
    let pw0 = 0;
    addEventListener('resize', () => {
      const w = portrait.getBoundingClientRect().width;
      if (Math.abs(w - pw0) < 2) return;
      pw0 = w; build(); draw();
    });
  }
})();
