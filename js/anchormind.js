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
     3. HERO KINETIC CAPABILITY SLOT & INTERACTIVE 3D ISOMETRIC STACK EXPLORER
     ------------------------------------------------------------------------ */
  function initKineticSlot() {
    const slot = document.getElementById('kineticSlot');
    if (!slot || reducedMotion) return;
    const phrases = Array.from(slot.querySelectorAll('em'));
    if (phrases.length < 2) return;

    let current = 0;
    setInterval(() => {
      const prev = phrases[current];
      current = (current + 1) % phrases.length;
      const next = phrases[current];

      prev.classList.remove('is-active');
      prev.classList.add('is-exit');

      setTimeout(() => {
        prev.classList.remove('is-exit');
        next.classList.add('is-active');
      }, 250);
    }, 3400);
  }

  function initIsometricStack() {
    const explorer = document.getElementById('isoExplorer');
    if (!explorer) return;

    const modeBtns = document.querySelectorAll('[data-stack-mode]');
    const slabs = explorer.querySelectorAll('.iso-slab');
    const stepBtns = explorer.querySelectorAll('.iso-dot-btn');
    const codeEl = document.getElementById('isoLayerCode');
    const groupEl = document.getElementById('isoLayerGroup');
    const titleEl = document.getElementById('isoLayerTitle');
    const descEl = document.getElementById('isoLayerDesc');
    const listEl = document.getElementById('isoLayerList');

    const stacks = {
      ai: [
        {
          code: 'LAYER 01 / 05',
          group: 'STRATEGY & ARCHITECTURE',
          name: 'Agent Strategy & Architecture',
          desc: 'Map where autonomous agents and workflows deliver measurable leverage before writing boilerplate—defining clear human-agent boundaries, data readiness, and evaluation criteria.',
          items: [
            'Workflow & Opportunity Audits',
            'Human-Agent Operating Model Design',
            'Multi-Model Selection & Cost Architecture',
            'Evaluation & Success Benchmarking',
          ],
        },
        {
          code: 'LAYER 02 / 05',
          group: 'AUTONOMOUS SYSTEMS',
          name: 'AI Agents & Multi-Agent Teams',
          desc: 'Build reliable autonomous agents and coordinated subagent systems that plan multi-step work, query live context, self-verify results, and handle ambiguity without breaking.',
          items: [
            'Single & Multi-Agent Orchestration',
            'Private Company AI Assistants',
            'Reasoning Loops with Self-Verification',
            'Scoped Memory & Context Management',
          ],
        },
        {
          code: 'LAYER 03 / 05',
          group: 'REUSABLE CAPABILITIES',
          name: 'Modular Agent Skills & MCP',
          desc: 'Encode your organization\'s playbooks, domain rules, and APIs into portable, version-controlled skill packages and MCP servers that agents invoke with deterministic precision.',
          items: [
            'Custom Domain Skill Libraries & Playbooks',
            'Typed Model Context Protocol (MCP) Servers',
            'Validated Tool Wrappers & Schema Contracts',
            'Portable Skills Across Claude, OpenAI & Gemini',
          ],
        },
        {
          code: 'LAYER 04 / 05',
          group: 'DURABLE EXECUTION',
          name: 'Production Agentic Workflows',
          desc: 'Connect agents and skills into durable, event-driven business workflows—automating intake, research, ERP sync, and operations with human approval gates and zero silent drops.',
          items: [
            'Temporal & Event-Driven Agent Pipelines',
            'Unstructured Document & Ticket Automation',
            'Human-in-the-Loop Approval & Escalation',
            'Two-Way CRM, ERP & Codebase Integration',
          ],
        },
        {
          code: 'LAYER 05 / 05',
          group: 'TRUST & OPERATIONS',
          name: 'RAG, Evals, Security & Ops',
          desc: 'Keep every agent grounded, auditable, and private. Hybrid permission-aware retrieval, automated golden-set evals, prompt-injection defense, and full OpenTelemetry trace replay.',
          items: [
            'Permission-Aware Hybrid RAG (BM25 + Vector)',
            'Automated Golden-Set Regression Evals',
            'Zero-Training Privacy & Prompt-Injection Guards',
            'OpenTelemetry Trace Replay & Ongoing Care',
          ],
        },
      ],
      web: [
        {
          code: 'LAYER 01 / 05',
          group: 'BRAND & POSITIONING',
          name: 'Strategy, Brand & Copy',
          desc: 'Clarify what sets your company apart before pixels or code are touched. Messaging, visual identity, and conversion structure crafted alongside the engineering team.',
          items: [
            'Product & Brand Positioning',
            'Visual Identity & Design Systems',
            'Conversion-Focused Website Copywriting',
            'Information Architecture & User Flows',
          ],
        },
        {
          code: 'LAYER 02 / 05',
          group: 'INTERFACE CRAFT',
          name: 'Custom Web & Product Design',
          desc: 'Distinctive, responsive interfaces designed from scratch around how your customers evaluate and buy—never recycled themes or sluggish templates.',
          items: [
            'Custom Marketing & Corporate Websites',
            'SEO-Safe Website Redesigns',
            'Interactive Product & SaaS UI/UX',
            'Accessible Component Libraries',
          ],
        },
        {
          code: 'LAYER 03 / 05',
          group: 'APPLICATION ENGINEERING',
          name: 'Full-Stack Web & eCommerce',
          desc: 'Fast, maintainable software engineered in modern TypeScript, Python, Rust, headless CMS, or custom eCommerce stacks—owned 100% by your business.',
          items: [
            'Custom Web Applications & Portals',
            'Headless Sites & Custom eCommerce',
            'AI-Integrated Customer Features',
            'Core Web Vitals & Speed Engineering',
          ],
        },
        {
          code: 'LAYER 04 / 05',
          group: 'CONNECTED BACKBONE',
          name: 'APIs, CRM & ERP Integrations',
          desc: 'Make your website and internal software work as one. Clean APIs linking lead capture, inventory, checkout, booking, and internal reporting in real time.',
          items: [
            'CRM, HubSpot & Salesforce Pipelines',
            'Live ERP Inventory & Catalog Sync',
            'Custom Calculators, Directories & APIs',
            'Automated Billing & Auth Flows',
          ],
        },
        {
          code: 'LAYER 05 / 05',
          group: 'VISIBILITY & CARE',
          name: 'SEO, AI Search & Hosting Care',
          desc: 'Stay fast, visible, and secure long after launch. Technical SEO, AI Search Optimization (GEO), and direct post-launch engineering care with zero ticket queues.',
          items: [
            'Technical SEO & Migration Protection',
            'AI Search Optimization (GEO / AEO)',
            'Managed Cloud Hosting, Backups & Security',
            'Direct Ongoing Engineering Support',
          ],
        },
      ],
    };

    let currentMode = 'ai';
    let currentLayer = 0;

    function render() {
      const layers = stacks[currentMode];
      const active = layers[currentLayer];

      // Update slab labels for current mode
      layers.forEach((layer, idx) => {
        const label = explorer.querySelector(`[data-slab-name="${idx}"]`);
        if (label) label.textContent = layer.name;
      });

      slabs.forEach((slab, idx) => {
        slab.classList.toggle('is-active', idx === currentLayer);
      });

      stepBtns.forEach((btn, idx) => {
        btn.classList.toggle('is-active', idx === currentLayer);
      });

      if (codeEl) codeEl.textContent = currentMode === 'ai' ? 'AI STACK' : 'WEB STACK';
      if (groupEl) groupEl.textContent = active.group;
      if (titleEl) titleEl.textContent = active.name;
      if (descEl) descEl.textContent = active.desc;

      if (listEl) {
        listEl.innerHTML = '';
        active.items.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          listEl.appendChild(li);
        });
      }
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.stackMode;
        if (!stacks[mode]) return;
        currentMode = mode;
        currentLayer = 0;
        modeBtns.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('is-active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });
        render();
      });
    });

    slabs.forEach((slab) => {
      const idx = parseInt(slab.dataset.layer || '0', 10);
      slab.addEventListener('click', () => {
        currentLayer = idx;
        render();
      });
      slab.addEventListener('mouseenter', () => {
        currentLayer = idx;
        render();
      });
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentLayer = parseInt(btn.dataset.layer || '0', 10);
        render();
      });
    });

    render();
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
      tagEl.textContent = entry.dataset.tag || 'ARCHITECTURE SPEC';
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
    const transitPanel = document.getElementById('formTransitPanel');
    const transitCanvas = document.getElementById('transitCanvas');
    const transitTitle = document.getElementById('transitTitle');
    const transitSub = document.getElementById('transitSub');
    const transitCode = document.getElementById('transitStageCode');
    const transitNodes = document.querySelectorAll('.transit-node');
    const successPanel = document.getElementById('formSuccessPanel');
    const successDesc = document.getElementById('successDesc');
    const sendAnotherBtn = document.getElementById('sendAnotherBtn');
    if (!form || !feedback || !submitBtn) return;

    /* 3D Dimensional Realms Transit Animator */
    const realms = [
      { code: 'REALM 1 / 4', title: 'Encoding your message', sub: 'SEALING BRIEF · OPENING ORIGIN GATE', sides: 6 },
      { code: 'REALM 2 / 4', title: 'Crossing the Edge Realm', sub: 'TRAVERSING ENCRYPTED RELAY NODES', sides: 8 },
      { code: 'REALM 3 / 4', title: 'Navigating Signal Mesh', sub: 'ROUTING TOWARD SALT LAKE CITY', sides: 5 },
      { code: 'REALM 4 / 4', title: 'Approaching Anchormind', sub: 'DELIVERING TO ENGINEERING DESK', sides: 12 },
    ];

    let transitRaf = null;
    let transitTimer = null;

    function stopTransit() {
      if (transitRaf) {
        cancelAnimationFrame(transitRaf);
        transitRaf = null;
      }
      if (transitTimer) {
        clearInterval(transitTimer);
        transitTimer = null;
      }
      if (transitPanel) transitPanel.hidden = true;
    }

    function startTransit() {
      if (!transitPanel || !transitCanvas) return;
      form.hidden = true;
      if (successPanel) successPanel.hidden = true;
      transitPanel.hidden = false;
      transitPanel.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });

      let realmIdx = 0;
      function updateRealmUI(idx) {
        const r = realms[idx];
        if (transitCode) transitCode.textContent = r.code;
        if (transitTitle) transitTitle.textContent = r.title;
        if (transitSub) transitSub.textContent = r.sub;
        transitNodes.forEach((n, i) => {
          n.classList.toggle('is-active', i === idx);
          n.classList.toggle('is-passed', i < idx);
        });
      }
      updateRealmUI(0);

      transitTimer = setInterval(() => {
        if (realmIdx < realms.length - 1) {
          realmIdx++;
          updateRealmUI(realmIdx);
        }
      }, 1500);

      const ctx = transitCanvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = transitCanvas.getBoundingClientRect();
      const w = rect.width || 560;
      const h = rect.height || 300;
      transitCanvas.width = Math.floor(w * dpr);
      transitCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = w * 0.5;
      const cy = h * 0.42;

      // Starlight / realm dust flying past the message packet
      const stars = Array.from({ length: 76 }, () => ({
        angle: Math.random() * Math.PI * 2,
        dist: 0.14 + Math.random() * 0.95,
        z: Math.random(),
        speed: 0.008 + Math.random() * 0.014,
        accent: Math.random() < 0.22,
      }));

      // Dimensional portal rings rushing toward camera
      const portals = Array.from({ length: 7 }, (_, i) => ({
        z: i / 7,
        rot: i * 0.35,
      }));

      // Shockwaves triggered when packet pierces a portal
      const waves = [];

      function drawPolygon(x, y, radius, sides, rotation) {
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = rotation + (i / sides) * Math.PI * 2;
          const px = x + Math.cos(a) * radius;
          const py = y + Math.sin(a) * radius * 0.82;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }

      let frame = 0;
      function tick() {
        frame++;
        ctx.clearRect(0, 0, w, h);

        const activeSides = realms[realmIdx].sides;
        const speedBoost = 1 + realmIdx * 0.18;

        // Subtle vanishing-point glow
        const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.42);
        coreGlow.addColorStop(0, 'rgba(232, 69, 44, 0.28)');
        coreGlow.addColorStop(0.45, 'rgba(232, 69, 44, 0.06)');
        coreGlow.addColorStop(1, 'rgba(9, 11, 16, 0)');
        ctx.fillStyle = coreGlow;
        ctx.fillRect(0, 0, w, h);

        // Starlight streaks rushing outward from realm tunnel
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          if (!reducedMotion) {
            s.z -= s.speed * speedBoost;
            if (s.z <= 0.04) {
              s.z = 1;
              s.angle = Math.random() * Math.PI * 2;
              s.dist = 0.14 + Math.random() * 0.95;
            }
          }
          const persp1 = 0.18 / s.z;
          const persp2 = 0.18 / Math.min(1, s.z + s.speed * 3.4);
          const x1 = cx + Math.cos(s.angle) * s.dist * w * 0.48 * persp1;
          const y1 = cy + Math.sin(s.angle) * s.dist * h * 0.56 * persp1;
          const x2 = cx + Math.cos(s.angle) * s.dist * w * 0.48 * persp2;
          const y2 = cy + Math.sin(s.angle) * s.dist * h * 0.56 * persp2;

          const alpha = Math.min(0.85, (1 - s.z) * 0.9);
          ctx.strokeStyle = s.accent
            ? `rgba(232, 69, 44, ${alpha.toFixed(2)})`
            : `rgba(245, 243, 236, ${(alpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = s.accent ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Dimensional portal gates rushing forward
        portals.sort((a, b) => b.z - a.z);
        for (let i = 0; i < portals.length; i++) {
          const p = portals[i];
          if (!reducedMotion) {
            p.z -= 0.0085 * speedBoost;
            p.rot += 0.004 * (i % 2 === 0 ? 1 : -1);
            if (p.z <= 0.05) {
              p.z = 1.0;
              waves.push({ r: 16, alpha: 0.72 });
            }
          }
          const radius = (1 / (p.z + 0.14)) * 34;
          const alpha = Math.max(0.05, Math.min(0.85, (1 - p.z) * 0.95 * (p.z < 0.18 ? p.z / 0.18 : 1)));
          const isNear = p.z < 0.34;
          drawPolygon(cx, cy, radius, activeSides, p.rot);
          ctx.strokeStyle = isNear
            ? `rgba(232, 69, 44, ${(alpha * 0.95).toFixed(2)})`
            : `rgba(245, 243, 236, ${(alpha * 0.32).toFixed(2)})`;
          ctx.lineWidth = isNear ? 1.8 : 1;
          ctx.stroke();
        }

        // Portal-pierce shockwaves
        for (let i = waves.length - 1; i >= 0; i--) {
          const wv = waves[i];
          wv.r += 3.6;
          wv.alpha *= 0.93;
          if (wv.alpha < 0.02) {
            waves.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(232, 69, 44, ${wv.alpha.toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cy, wv.r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Luminous Message Comet hovering & pulsing at the focal trajectory
        const bobX = reducedMotion ? 0 : Math.sin(frame * 0.055) * 6;
        const bobY = reducedMotion ? 0 : Math.cos(frame * 0.075) * 4;
        const mx = cx + bobX;
        const my = cy + bobY;

        // Trailing light ribbon behind the message packet
        const tailGrad = ctx.createLinearGradient(mx, my, mx, my + 74);
        tailGrad.addColorStop(0, 'rgba(232, 69, 44, 0.85)');
        tailGrad.addColorStop(0.5, 'rgba(245, 243, 236, 0.25)');
        tailGrad.addColorStop(1, 'rgba(232, 69, 44, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - bobX * 1.4, my + 74);
        ctx.stroke();

        // Outer halo + crisp diamond packet core
        ctx.save();
        ctx.shadowColor = '#e8452c';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#f5f3ec';
        ctx.beginPath();
        ctx.moveTo(mx, my - 9);
        ctx.lineTo(mx + 7, my);
        ctx.lineTo(mx, my + 9);
        ctx.lineTo(mx - 7, my);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (!reducedMotion) {
          transitRaf = requestAnimationFrame(tick);
        }
      }

      tick();
    }

    function showSuccess(senderName, senderEmail) {
      stopTransit();
      if (successPanel) {
        if (successDesc) {
          const first = (senderName || '').trim().split(/\s+/)[0];
          const emailNote = senderEmail ? ` at <strong>${senderEmail.replace(/[<>&"]/g, '')}</strong>` : '';
          successDesc.innerHTML = first
            ? `Thanks, ${first.replace(/[<>&"]/g, '')} — a senior Anchormind engineer will follow up${emailNote} within one business day.`
            : `Thanks for reaching out — a senior Anchormind engineer will follow up${emailNote} within one business day.`;
        }
        form.hidden = true;
        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      } else {
        feedback.className = 'form-feedback is-success';
        feedback.textContent = 'Message received. An Anchormind engineer will follow up within one business day.';
      }
    }

    if (sendAnotherBtn && successPanel) {
      sendAnotherBtn.addEventListener('click', () => {
        stopTransit();
        successPanel.hidden = true;
        form.hidden = false;
        form.reset();
        if (scopeWrap && focusInput) {
          scopeWrap.querySelectorAll('.scope-btn').forEach((b) => b.classList.remove('is-selected'));
          focusInput.value = 'General Inquiry';
        }
        feedback.className = 'form-feedback';
        feedback.textContent = '';
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const label = submitBtn.querySelector('.btn-label');
      const prev = label ? label.textContent : 'Send message';
      if (label) label.textContent = 'Sending...';
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
      feedback.className = 'form-feedback';
      feedback.textContent = '';

      const fd = new FormData(form);
      const senderName = String(fd.get('name') || '');
      const senderEmail = String(fd.get('email') || '');
      const focusAreas = String(fd.get('focus_areas') || '');
      const message = String(fd.get('message') || '');

      const startedAt = performance.now();
      startTransit();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 24000);

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: fd,
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const data = await res.json().catch(() => ({}));
        const msg = String(data.message || '');

        // Let the realm transit glide for at least 1.5s so the animation feels smooth and intentional
        const elapsed = performance.now() - startedAt;
        if (!reducedMotion && elapsed < 1500) {
          await new Promise((r) => setTimeout(r, 1500 - elapsed));
        }

        if (res.ok && (data.success === 'true' || data.success === true || data.ok === true)) {
          form.reset();
          showSuccess(senderName, senderEmail);
          return;
        }

        stopTransit();
        form.hidden = false;

        if (/activat/i.test(msg)) {
          feedback.className = 'form-feedback is-info';
          feedback.innerHTML = '<strong>One-time setup needed:</strong> FormSubmit just emailed an activation link to <strong>info@anchormind.com</strong>. Click <em>Activate Form</em> in that email and all future submissions will deliver automatically.';
          return;
        }

        throw new Error(msg || 'Delivery failed');
      } catch {
        clearTimeout(timeoutId);
        stopTransit();
        form.hidden = false;
        const subj = encodeURIComponent(focusAreas && focusAreas !== 'General Inquiry' ? `Anchormind: ${focusAreas}` : 'Anchormind Project Inquiry');
        const body = encodeURIComponent(
          `Name: ${senderName}\nEmail: ${senderEmail}\nTopic: ${focusAreas}\n\n${message}`
        );
        const mailto = `mailto:info@anchormind.com?subject=${subj}&body=${body}`;
        feedback.className = 'form-feedback is-error';
        feedback.innerHTML = `Form delivery took too long or could not complete. <a href="${mailto}" style="text-decoration:underline;font-weight:600;">Click here to send this pre-filled inquiry via your email app</a> or write directly to <a href="mailto:info@anchormind.com" style="text-decoration:underline;">info@anchormind.com</a>.`;
      } finally {
        if (label) label.textContent = prev;
        submitBtn.classList.remove('is-loading');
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
    initKineticSlot();
    initIsometricStack();
    initFaq();
    initWorkPage();
    initContactPage();
    initCodeCopy();
  });
})();
