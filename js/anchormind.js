/* ==========================================================================
   ANCHORMIND — Generative 3D Canvas & Interaction Engine
   1. Hero 3D Perspective Topographic Wave Field
   2. Capabilities Interactive 3D Morphing Geometric Topology
   3. Precision UI Interactions & Mechanical Text Decode
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. SCROLL CHROME & REVEALS
     ------------------------------------------------------------------------ */
  function initScrollChrome() {
    const header = document.getElementById('siteHeader');
    const rule = document.getElementById('scrollProgress');

    let ticking = false;
    function update() {
      const y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (rule) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
        rule.style.width = pct.toFixed(2) + '%';
      }
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  function initReveals() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );
    els.forEach((el) => obs.observe(el));
  }

  function initMobileNav() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.classList.toggle('is-open', open);
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     2. HERO 3D PERSPECTIVE TOPOGRAPHIC WAVE FIELD CANVAS
     ------------------------------------------------------------------------ */
  function initWaveField() {
    const canvas = document.getElementById('waveFieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coordsEl = document.getElementById('cursorCoords');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;
    let rafId = null;

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
    const ripples = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      if (!visible) return;
      const t = reducedMotion ? 1.2 : now * 0.00065;

      // Smooth pointer inertia
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cols = width < 700 ? 28 : 48;
      const rows = width < 700 ? 18 : 26;
      const fov = Math.max(width, height) * 0.72;
      const camY = 95;
      const camZ = 500;

      // Clean up expired ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += 0.025;
        if (ripples[i].age > 1.8) ripples.splice(i, 1);
      }

      const grid = new Array(rows);

      for (let r = 0; r < rows; r++) {
        const rowPts = new Array(cols);
        const nz = r / (rows - 1); // 0 (far) -> 1 (near)
        const worldZ = -320 + nz * 620;

        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1) - 0.5;
          const worldX = nx * 1340;

          // Multi-harmonic organic wave height
          let h =
            Math.sin(nx * 5.2 + t * 1.4) * Math.cos(nz * 4.4 - t * 0.9) * 52 +
            Math.sin(nx * 10.5 - nz * 6.2 + t * 1.9) * 18 +
            Math.cos((nx + nz) * 7.0 + t) * 14;

          // Interactive cursor elevation well/crest
          if (pointer.active) {
            const dx = (c / (cols - 1)) - pointer.x;
            const dy = nz - pointer.y;
            const d2 = dx * dx + dy * dy;
            h += Math.exp(-d2 * 18) * 68;
          }

          // Click ripples
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k];
            const dx = (c / (cols - 1)) - rp.x;
            const dy = nz - rp.y;
            const dist = Math.hypot(dx, dy);
            const wave = Math.sin((dist - rp.age * 0.75) * 24) * Math.exp(-Math.abs(dist - rp.age * 0.75) * 8);
            h += wave * 46 * Math.max(0, 1 - rp.age / 1.8);
          }

          const worldY = h + 12;
          const depth = camZ - worldZ;
          const scale = fov / Math.max(120, depth);
          const sx = width * 0.5 + worldX * scale;
          const sy = height * 0.44 - (worldY - camY) * scale;

          rowPts[c] = { sx, sy, h, nz, scale };
        }
        grid[r] = rowPts;
      }

      // Draw crisp topographic contour lines along rows
      for (let r = 0; r < rows; r++) {
        const rowPts = grid[r];
        const depthFade = 0.12 + (r / rows) * 0.36;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = rowPts[c];
          if (c === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = `rgba(245, 243, 236, ${depthFade.toFixed(3)})`;
        ctx.lineWidth = r % 4 === 0 ? 1.25 : 0.8;
        ctx.stroke();
      }

      // Subtle cross-meridians every 4th column for architectural precision
      for (let c = 0; c < cols; c += 4) {
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = grid[r][c];
          if (r === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = 'rgba(245, 243, 236, 0.11)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Crisp vertex nodes with surgical vermilion crest highlights
      for (let r = 0; r < rows; r += 2) {
        const rowPts = grid[r];
        for (let c = 0; c < cols; c += 2) {
          const p = rowPts[c];
          const isCrest = p.h > 30;
          const radius = isCrest ? Math.min(3.0, p.scale * 1.4) : Math.min(1.8, p.scale * 0.85);
          ctx.fillStyle = isCrest
            ? `rgba(232, 69, 44, ${(0.65 + p.nz * 0.35).toFixed(2)})`
            : `rgba(245, 243, 236, ${(0.22 + p.nz * 0.42).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle edge vignette inside the obsidian stage
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, 'rgba(11, 13, 17, 0.55)');
      grad.addColorStop(0.22, 'rgba(11, 13, 17, 0.05)');
      grad.addColorStop(0.82, 'rgba(11, 13, 17, 0.08)');
      grad.addColorStop(1, 'rgba(11, 13, 17, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    const hero = canvas.closest('.hero-stage') || canvas.closest('.hero');
    if (hero) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        pointer.active = true;
        if (coordsEl) {
          const cx = String(Math.round(e.clientX - rect.left)).padStart(4, '0');
          const cy = String(Math.round(e.clientY - rect.top)).padStart(4, '0');
          coordsEl.textContent = `X ${cx} · Y ${cy}`;
        }
      });

      hero.addEventListener('pointerleave', () => {
        pointer.active = false;
      });

      hero.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        const rect = hero.getBoundingClientRect();
        ripples.push({
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
          age: 0,
        });
      });
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !reducedMotion && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
      obs.observe(canvas);
    }

    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     3. CAPABILITIES INTERACTIVE 3D MORPHING GEOMETRY CANVAS
     ------------------------------------------------------------------------ */
  function decodeText(el, finalText) {
    if (!el) return;
    if (reducedMotion) {
      el.textContent = finalText;
      return;
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-';
    let frame = 0;
    const total = 14;
    const interval = setInterval(() => {
      const progress = frame / total;
      const revealCount = Math.floor(progress * finalText.length);
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ') {
          out += ' ';
        } else if (i < revealCount) {
          out += finalText[i];
        } else {
          out += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = out;
      frame++;
      if (frame > total) {
        clearInterval(interval);
        el.textContent = finalText;
      }
    }, 24);
  }

  function initCapabilitiesMorph() {
    const canvas = document.getElementById('morphCanvas');
    const items = document.querySelectorAll('.cap-item');
    if (!canvas || !items.length) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const indexEl = document.getElementById('morphIndex');
    const nameEl = document.getElementById('morphName');

    const meta = [
      { idx: 'SYSTEM // 01', name: 'PRIVATE AGENT TOPOLOGY' },
      { idx: 'SYSTEM // 02', name: 'WORKFLOW ORCHESTRATION' },
      { idx: 'SYSTEM // 03', name: 'SEMANTIC WEB MATRIX' },
      { idx: 'SYSTEM // 04', name: 'SECURITY & EVAL LATTICE' },
    ];

    const COUNT = 216; // 6^3 clean for lattice + sphere + torus + layers
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;
    let rafId = null;

    // Generate 4 deterministic 3D target shapes
    const shapes = [0, 1, 2, 3].map(() => new Array(COUNT));

    // Shape 0: Multi-Orbital Torus Swarm
    for (let i = 0; i < COUNT; i++) {
      const u = (i / COUNT) * Math.PI * 2 * 6;
      const v = (i / COUNT) * Math.PI * 2;
      const R = 1.05;
      const r = 0.42;
      shapes[0][i] = {
        x: (R + r * Math.cos(u)) * Math.cos(v),
        y: r * Math.sin(u) * 1.15,
        z: (R + r * Math.cos(u)) * Math.sin(v),
        accent: i % 19 === 0,
      };
    }

    // Shape 1: 4-Layer Architectural Plane Stack (6x9 per 4 layers = 216)
    for (let i = 0; i < COUNT; i++) {
      const layer = Math.floor(i / 54); // 0..3
      const rem = i % 54;
      const gx = rem % 9;
      const gz = Math.floor(rem / 9);
      shapes[1][i] = {
        x: (gx / 8 - 0.5) * 2.2,
        y: (layer / 3 - 0.5) * 1.45,
        z: (gz / 5 - 0.5) * 1.65,
        accent: layer === 1 && gx % 4 === 0,
      };
    }

    // Shape 2: Fibonacci Vector Hypersphere
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const r = 1.25;
      shapes[2][i] = {
        x: Math.cos(theta) * rad * r,
        y: y * r,
        z: Math.sin(theta) * rad * r,
        accent: i % 17 === 0,
      };
    }

    // Shape 3: Precision 6x6x6 Distributed Cubic Lattice
    for (let i = 0; i < COUNT; i++) {
      const ix = i % 6;
      const iy = Math.floor(i / 6) % 6;
      const iz = Math.floor(i / 36);
      shapes[3][i] = {
        x: (ix / 5 - 0.5) * 1.85,
        y: (iy / 5 - 0.5) * 1.85,
        z: (iz / 5 - 0.5) * 1.85,
        accent: (ix === 0 || ix === 5) && (iy === 0 || iy === 5) && (iz === 0 || iz === 5),
      };
    }

    let mode = 0;
    const pts = shapes[0].map((p) => ({ x: p.x, y: p.y, z: p.z, accent: p.accent }));

    // Interactive orbit rotation
    let rotY = 0.4;
    let rotX = 0.34;
    let velY = 0.0032;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function selectMode(idx) {
      mode = idx;
      items.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-expanded', String(active));
      });
      if (indexEl) indexEl.textContent = meta[idx].idx;
      decodeText(nameEl, meta[idx].name);
    }

    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.morph || '0', 10);
        selectMode(idx);
      });
    });

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.008;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    });

    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    function draw() {
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);

      const target = shapes[mode];
      const lerp = reducedMotion ? 1 : 0.075;
      if (!dragging && !reducedMotion) {
        rotY += velY;
      }

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const scaleBase = Math.min(width, height) * 0.34;
      const projected = new Array(COUNT);

      for (let i = 0; i < COUNT; i++) {
        const p = pts[i];
        const tp = target[i];
        p.x += (tp.x - p.x) * lerp;
        p.y += (tp.y - p.y) * lerp;
        p.z += (tp.z - p.z) * lerp;
        p.accent = tp.accent;

        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const persp = 4.2 / (4.2 - z2);
        projected[i] = {
          sx: width * 0.5 + x1 * scaleBase * persp,
          sy: height * 0.5 + y2 * scaleBase * persp,
          z: z2,
          persp,
          accent: p.accent,
        };
      }

      // Draw crisp structural edges between nearby topological neighbors
      ctx.lineWidth = 0.7;
      for (let i = 0; i < COUNT; i++) {
        const a = projected[i];
        // Sample local sequence neighbors + stride neighbors for clean mathematical wireframes
        const checks = [i + 1, i + 6, i + 9, i + 36];
        for (let k = 0; k < checks.length; k++) {
          const j = checks[k];
          if (j >= COUNT) continue;
          const b = projected[j];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < scaleBase * 0.48) {
            const alpha = Math.max(0.03, (1 - d / (scaleBase * 0.48)) * 0.22);
            ctx.strokeStyle = `rgba(244, 243, 238, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Depth-sorted nodes
      projected.sort((a, b) => a.z - b.z);
      for (let i = 0; i < COUNT; i++) {
        const p = projected[i];
        const depthNorm = Math.max(0, Math.min(1, (p.z + 1.6) / 3.2));
        const r = (p.accent ? 2.5 : 1.45) * p.persp;
        ctx.fillStyle = p.accent
          ? `rgba(255, 77, 46, ${(0.55 + depthNorm * 0.45).toFixed(2)})`
          : `rgba(244, 243, 238, ${(0.18 + depthNorm * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !reducedMotion && !rafId) {
          rafId = requestAnimationFrame(draw);
        } else if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
      obs.observe(canvas);
    }

    window.addEventListener('resize', resize);
    resize();
    rafId = requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     4. WORK PAGE — FILTER & SLIDE-OVER SPEC DRAWER
     ------------------------------------------------------------------------ */
  function initWorkPage() {
    const tabs = document.querySelectorAll('.filter-tab');
    const entries = document.querySelectorAll('.case-entry');
    const modal = document.getElementById('caseModal');

    if (tabs.length && entries.length) {
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const filter = tab.dataset.filter;
          tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
          entries.forEach((entry) => {
            const show = filter === 'all' || entry.dataset.category === filter;
            entry.classList.toggle('is-hidden', !show);
          });
        });
      });
    }

    if (!modal || !entries.length) return;

    const titleEl = document.getElementById('modalTitle');
    const tagEl = document.getElementById('modalTag');
    const chalEl = document.getElementById('modalChallenge');
    const archEl = document.getElementById('modalArchitecture');
    const listEl = document.getElementById('modalMetrics');
    const stackEl = document.getElementById('modalStack');
    const closeBtn = document.getElementById('modalClose');

    function openSpec(entry) {
      titleEl.textContent = entry.dataset.title || '';
      tagEl.textContent = `${entry.dataset.num || ''} // ${entry.dataset.tag || ''}`;
      chalEl.textContent = entry.dataset.challenge || '';
      archEl.textContent = entry.dataset.architecture || '';

      listEl.innerHTML = '';
      (entry.dataset.outcomes || '').split('|').filter(Boolean).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        listEl.appendChild(li);
      });

      stackEl.innerHTML = '';
      (entry.dataset.stack || '').split(',').filter(Boolean).forEach((s) => {
        const span = document.createElement('span');
        span.textContent = s.trim();
        stackEl.appendChild(span);
      });

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeSpec() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    entries.forEach((entry) => {
      const btn = entry.querySelector('.btn-inspect');
      if (btn) btn.addEventListener('click', () => openSpec(entry));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeSpec);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSpec();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeSpec();
    });
  }

  /* ------------------------------------------------------------------------
     5. CONTACT PAGE & CODE COPY
     ------------------------------------------------------------------------ */
  function initContactPage() {
    const scopeWrap = document.getElementById('scopeChips');
    const focusInput = document.getElementById('focusAreasInput');
    if (scopeWrap && focusInput) {
      scopeWrap.querySelectorAll('.scope-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          btn.classList.toggle('is-selected');
          const vals = Array.from(scopeWrap.querySelectorAll('.scope-btn.is-selected'))
            .map((b) => b.dataset.value);
          focusInput.value = vals.join(', ') || 'General Inquiry';
        });
      });
    }

    document.querySelectorAll('.copy-tag').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          const prev = btn.textContent;
          btn.textContent = 'COPIED';
          setTimeout(() => { btn.textContent = prev; }, 1600);
        } catch {
          window.location.href = `mailto:${text}`;
        }
      });
    });

    const form = document.getElementById('contactForm');
    const feedback = document.getElementById('formFeedback');
    const submitBtn = document.getElementById('contactSubmitBtn');
    if (!form || !feedback || !submitBtn) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const label = submitBtn.querySelector('.btn-label');
      const prev = label ? label.textContent : 'Send inquiry';
      if (label) label.textContent = 'Sending...';
      submitBtn.disabled = true;
      feedback.className = 'form-feedback';
      feedback.textContent = '';

      const fd = new FormData(form);
      const payload = {};
      fd.forEach((value, key) => { payload[key] = value; });

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: JSON.stringify(payload),
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === 'false' || data.success === false) {
          throw new Error(data.message || 'Delivery failed');
        }
        form.reset();
        feedback.className = 'form-feedback is-success';
        feedback.textContent = 'Inquiry received. An Anchormind engineer will follow up within one business day.';
      } catch {
        const subj = encodeURIComponent(payload.subject ? `Anchormind Inquiry: ${payload.subject}` : 'Anchormind Project Inquiry');
        const body = encodeURIComponent(
          `Name: ${payload.name || ''}\nEmail: ${payload.email || ''}\nScope: ${payload.focus_areas || ''}\n\n${payload.message || ''}`
        );
        const mailto = `mailto:info@anchormind.com?subject=${subj}&body=${body}`;
        feedback.className = 'form-feedback is-error';
        feedback.innerHTML = `Form delivery could not complete right now. <a href="${mailto}" style="text-decoration:underline;font-weight:600;">Click here to send this pre-filled inquiry via your email app</a> or write directly to <a href="mailto:info@anchormind.com" style="text-decoration:underline;">info@anchormind.com</a>.`;
      } finally {
        if (label) label.textContent = prev;
        submitBtn.disabled = false;
      }
    });
  }

  function initCodeCopy() {
    document.querySelectorAll('.prose pre').forEach((pre) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = 'Copy';
      btn.addEventListener('click', async () => {
        const txt = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
        try {
          await navigator.clipboard.writeText(txt);
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
        } catch {
          btn.textContent = 'Error';
        }
      });
      pre.appendChild(btn);
    });
  }

  function initFaq() {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;
    items.forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((el) => {
          el.classList.remove('is-open');
          const t = el.querySelector('.faq-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollChrome();
    initReveals();
    initMobileNav();
    initWaveField();
    initCapabilitiesMorph();
    initFaq();
    initWorkPage();
    initContactPage();
    initCodeCopy();
  });
})();
