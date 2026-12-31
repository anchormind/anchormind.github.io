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
     2. HERO LIVE INTERACTIVE AGENT → SKILLS → WORKFLOW EXECUTION GRAPH
     ------------------------------------------------------------------------ */
  function initAgentGraph() {
    const canvas = document.getElementById('agentGraphCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tabs = document.querySelectorAll('[data-graph-mode]');
    const tagEl = document.getElementById('graphCaptionTag');
    const textEl = document.getElementById('graphCaptionText');

    const scenarios = {
      skills: {
        defaultNode: 1,
        nodes: [
          { id: 0, rx: 0.11, ry: 0.50, tag: 'TRIGGER', title: 'Task / Event', sub: 'API · Webhook', desc: 'Incoming request from a user, webhook, or scheduled job triggers the orchestrator with scoped auth context.' },
          { id: 1, rx: 0.34, ry: 0.50, tag: 'AGENT', title: 'Orchestrator', sub: 'Plans & Routes', accent: true, desc: 'Reads the available skill catalog, loads only the matching SKILL.md playbook, and plans tool calls.' },
          { id: 2, rx: 0.60, ry: 0.22, tag: 'SKILL', title: 'Domain Skill', sub: 'SKILL.md + Rules', desc: 'Version-controlled company playbook encoding decision criteria, tone, and escalation policies.' },
          { id: 3, rx: 0.60, ry: 0.50, tag: 'MCP TOOL', title: 'Typed MCP API', sub: 'Schema + RBAC', desc: 'Deterministic MCP tool server enforcing JSON schema validation, RBAC permissions, and idempotency keys.' },
          { id: 4, rx: 0.60, ry: 0.78, tag: 'KNOWLEDGE', title: 'Private RAG', sub: 'BM25 + Vector', desc: 'Permission-aware hybrid retrieval grounding every agent claim in live internal docs with source citations.' },
          { id: 5, rx: 0.87, ry: 0.50, tag: 'VERIFIED', title: 'Eval & Action', sub: 'Trace + Output', desc: 'Structured output passes deterministic guardrails and emits an audited production action with full trace replay.' },
        ],
        edges: [
          [0, 1],
          [1, 2], [1, 3], [1, 4],
          [2, 5], [3, 5], [4, 5],
        ],
      },
      workflow: {
        defaultNode: 3,
        nodes: [
          { id: 0, rx: 0.11, ry: 0.50, tag: 'INGEST', title: 'PDF / Ticket', sub: 'Unstructured', desc: 'Messy emails, PDFs, or CRM events enter a durable Temporal queue so zero items are ever silently dropped.' },
          { id: 1, rx: 0.34, ry: 0.34, tag: 'AGENT', title: 'Extractor Agent', sub: 'Typed JSON', accent: true, desc: 'Extracts structured fields with confidence scores and links every value back to the original document span.' },
          { id: 2, rx: 0.34, ry: 0.70, tag: 'POLICY', title: 'Schema Guard', sub: 'Deterministic', desc: 'Code-level validator checks totals, account IDs, and business policies before any write action is allowed.' },
          { id: 3, rx: 0.61, ry: 0.50, tag: 'CHECKPOINT', title: 'Human Gate', sub: 'Approve / Flag', accent: true, desc: 'High-value or low-confidence items pause cleanly for a one-click human approval, then resume automatically.' },
          { id: 4, rx: 0.87, ry: 0.50, tag: 'SYNC', title: 'CRM & ERP Sync', sub: 'Idempotent', desc: 'Updates billing, ERP, and CRM systems safely with retry protection and full OpenTelemetry audit traces.' },
        ],
        edges: [
          [0, 1], [0, 2],
          [1, 3], [2, 3],
          [3, 4],
        ],
      },
      web: {
        defaultNode: 2,
        nodes: [
          { id: 0, rx: 0.11, ry: 0.50, tag: 'VISITOR', title: 'Web & Mobile', sub: 'Custom UI', desc: 'Fast, custom-designed frontend engineered for Core Web Vitals, technical SEO, and AI search discoverability.' },
          { id: 1, rx: 0.35, ry: 0.30, tag: 'EDGE API', title: 'Cloud Worker', sub: 'Sub-100ms', desc: 'Edge routing handles auth, rate limiting, caching, and clean API orchestration under your own domain.' },
          { id: 2, rx: 0.35, ry: 0.72, tag: 'AI FEATURE', title: 'Semantic Advisor', sub: 'Streaming UX', accent: true, desc: 'Embedded intelligent product finder or private assistant streaming grounded answers directly in the interface.' },
          { id: 3, rx: 0.63, ry: 0.50, tag: 'DATA LAYER', title: 'Catalog & RAG', sub: 'SQL + Vector', desc: 'Live inventory, CMS content, and hybrid semantic indexes kept synchronized in real time.' },
          { id: 4, rx: 0.87, ry: 0.50, tag: 'OUTCOME', title: 'CRM & Growth', sub: 'Lead + Analytics', desc: 'Qualified inquiries and orders flow straight into your sales pipeline with zero manual re-entry.' },
        ],
        edges: [
          [0, 1], [0, 2],
          [1, 3], [2, 3],
          [3, 4],
        ],
      },
    };

    let mode = 'skills';
    let selectedNode = scenarios[mode].defaultNode;
    let hoveredNode = -1;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = true;
    let rafId = null;
    let pulses = [];
    let rings = [];
    let lastSpawn = 0;

    function updateCaption(nodeIdx) {
      const sc = scenarios[mode];
      const n = sc.nodes[nodeIdx] || sc.nodes[sc.defaultNode];
      if (tagEl) tagEl.textContent = n.tag;
      if (textEl) textEl.textContent = n.desc;
    }

    function isVertical() {
      return width < 640;
    }

    function getNodeBox(n) {
      if (isVertical()) {
        // Flip horizontal flow (rx -> y, ry -> x) with guaranteed 8px horizontal gap across 3-column rows
        const bw = Math.min(132, Math.floor((width - 40) / 3));
        const bh = 46;
        const padX = bw * 0.5 + 12;
        const padY = bh * 0.5 + 16;
        const colNorm = n.ry < 0.35 ? 0 : n.ry > 0.65 ? 1 : 0.5;
        const x = padX + colNorm * (width - padX * 2);
        const y = padY + n.rx * (height - padY * 2);
        return { x, y, w: bw, h: bh, left: x - bw / 2, top: y - bh / 2 };
      }
      const bw = Math.min(150, Math.max(122, width * 0.125));
      const bh = 52;
      const padX = bw * 0.5 + 26;
      const x = padX + n.rx * (width - padX * 2);
      const y = 24 + n.ry * (height - 48);
      return { x, y, w: bw, h: bh, left: x - bw / 2, top: y - bh / 2 };
    }

    function spawnBurst(fromIdx) {
      const sc = scenarios[mode];
      sc.edges.forEach(([a, b], edgeIdx) => {
        if (fromIdx === undefined || a === fromIdx) {
          pulses.push({
            edgeIdx,
            t: 0,
            speed: 0.012 + Math.random() * 0.005,
          });
        }
      });
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function bezierPoint(p0, p1, p2, p3, t) {
      const mt = 1 - t;
      return {
        x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
        y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
      };
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function draw(now) {
      if (!visible) return;
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural dot grid
      ctx.fillStyle = 'rgba(245, 243, 236, 0.06)';
      const step = 28;
      for (let gx = step; gx < width; gx += step) {
        for (let gy = step; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }

      const sc = scenarios[mode];
      const boxes = sc.nodes.map(getNodeBox);
      const focusIdx = hoveredNode >= 0 ? hoveredNode : selectedNode;

      // Spawn steady signal waves
      if (!reducedMotion && now - lastSpawn > 950) {
        lastSpawn = now;
        const edgeIdx = Math.floor(Math.random() * sc.edges.length);
        pulses.push({ edgeIdx, t: 0, speed: 0.0115 });
        if (pulses.length < 4) {
          pulses.push({ edgeIdx: 0, t: 0, speed: 0.012 });
        }
      }

      // Compute edge curves & draw tracks (horizontal on desktop, vertical on mobile)
      const vertical = isVertical();
      const curves = sc.edges.map(([a, b]) => {
        const ba = boxes[a];
        const bb = boxes[b];
        let p0, p1, p2, p3;
        if (vertical) {
          p0 = { x: ba.x, y: ba.y + ba.h / 2 };
          p3 = { x: bb.x, y: bb.y - bb.h / 2 };
          const dy = Math.max(18, (p3.y - p0.y) * 0.5);
          p1 = { x: p0.x, y: p0.y + dy };
          p2 = { x: p3.x, y: p3.y - dy };
        } else {
          p0 = { x: ba.x + ba.w / 2, y: ba.y };
          p3 = { x: bb.x - bb.w / 2, y: bb.y };
          const dx = Math.max(24, (p3.x - p0.x) * 0.5);
          p1 = { x: p0.x + dx, y: p0.y };
          p2 = { x: p3.x - dx, y: p3.y };
        }
        const isConnected = a === focusIdx || b === focusIdx;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        ctx.strokeStyle = isConnected ? 'rgba(232, 69, 44, 0.52)' : 'rgba(245, 243, 236, 0.16)';
        ctx.lineWidth = isConnected ? 1.6 : 1.1;
        ctx.stroke();

        return { a, b, p0, p1, p2, p3 };
      });

      // Animate signal pulses along Bezier paths
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        const curve = curves[p.edgeIdx];
        if (!curve) {
          pulses.splice(i, 1);
          continue;
        }
        p.t += p.speed;
        if (p.t >= 1) {
          const destBox = boxes[curve.b];
          rings.push({ x: destBox.x, y: destBox.y, r: destBox.h * 0.45, alpha: 0.55 });
          // Cascade pulse onward from destination node
          sc.edges.forEach(([na], nextIdx) => {
            if (na === curve.b && pulses.length < 14 && Math.random() < 0.72) {
              pulses.push({ edgeIdx: nextIdx, t: 0, speed: 0.012 });
            }
          });
          pulses.splice(i, 1);
          continue;
        }

        const pos = bezierPoint(curve.p0, curve.p1, curve.p2, curve.p3, p.t);
        const tail = bezierPoint(curve.p0, curve.p1, curve.p2, curve.p3, Math.max(0, p.t - 0.1));

        const grad = ctx.createLinearGradient(tail.x, tail.y, pos.x, pos.y);
        grad.addColorStop(0, 'rgba(232, 69, 44, 0)');
        grad.addColorStop(1, 'rgba(232, 69, 44, 0.95)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        ctx.save();
        ctx.fillStyle = '#f5f3ec';
        ctx.shadowColor = '#e8452c';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw subtle arrival pulse rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += 1.4;
        rg.alpha *= 0.92;
        if (rg.alpha < 0.02) {
          rings.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(232, 69, 44, ${rg.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw architectural node cards
      const compact = isVertical();
      sc.nodes.forEach((n, idx) => {
        const b = boxes[idx];
        const isFocus = idx === focusIdx;
        const isHot = isFocus || n.accent;

        roundRect(b.left, b.top, b.w, b.h, 11);
        ctx.fillStyle = isFocus ? '#181c27' : '#11141c';
        ctx.fill();
        ctx.strokeStyle = isFocus
          ? '#e8452c'
          : isHot
            ? 'rgba(232, 69, 44, 0.5)'
            : 'rgba(245, 243, 236, 0.2)';
        ctx.lineWidth = isFocus ? 1.7 : 1.1;
        ctx.stroke();

        // Status dot
        ctx.fillStyle = isFocus || n.accent ? '#e8452c' : 'rgba(245, 243, 236, 0.45)';
        ctx.beginPath();
        ctx.arc(b.left + 11, b.top + 15, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Title (clamped cleanly inside box)
        ctx.fillStyle = '#f5f3ec';
        ctx.font = `600 ${compact ? 10.5 : 12.5}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.title, b.left + 19, b.top + (compact ? 16 : 19), b.w - 26);

        // Subtitle
        ctx.fillStyle = '#969ba9';
        ctx.font = `400 ${compact ? 8.5 : 10}px "IBM Plex Mono", monospace`;
        ctx.fillText(n.sub, b.left + 11, b.top + b.h - (compact ? 12 : 14), b.w - 20);
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const boxes = scenarios[mode].nodes.map(getNodeBox);
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (mx >= b.left && mx <= b.left + b.w && my >= b.top && my <= b.top + b.h) {
          return i;
        }
      }
      return -1;
    }

    canvas.addEventListener('pointermove', (e) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit !== hoveredNode) {
        hoveredNode = hit;
        canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
        updateCaption(hit >= 0 ? hit : selectedNode);
        if (reducedMotion) draw(performance.now());
      }
    });

    canvas.addEventListener('pointerleave', () => {
      hoveredNode = -1;
      updateCaption(selectedNode);
      if (reducedMotion) draw(performance.now());
    });

    canvas.addEventListener('click', (e) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit >= 0) {
        selectedNode = hit;
        updateCaption(hit);
        spawnBurst(hit);
      } else {
        spawnBurst(0);
      }
      if (reducedMotion) draw(performance.now());
    });

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.graphMode;
        if (!scenarios[nextMode]) return;
        mode = nextMode;
        selectedNode = scenarios[mode].defaultNode;
        hoveredNode = -1;
        pulses = [];
        rings = [];
        tabs.forEach((t) => {
          const act = t === btn;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        updateCaption(selectedNode);
        spawnBurst(0);
        if (reducedMotion) draw(performance.now());
      });
    });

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

    window.addEventListener('resize', () => {
      resize();
      if (reducedMotion) draw(performance.now());
    });

    resize();
    updateCaption(selectedNode);
    spawnBurst(0);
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
    const offerBanner = document.getElementById('offerBanner');
    const offerBannerLabel = document.getElementById('offerBannerLabel');
    const offerBannerText = document.getElementById('offerBannerText');
    const messageInput = document.getElementById('messageInput');

    function syncFocusInput() {
      if (!scopeWrap || !focusInput) return;
      const vals = Array.from(scopeWrap.querySelectorAll('.scope-btn.is-selected'))
        .map((b) => b.dataset.value);
      focusInput.value = vals.join(', ') || 'General Inquiry';
    }

    if (scopeWrap && focusInput) {
      scopeWrap.querySelectorAll('.scope-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          btn.classList.toggle('is-selected');
          syncFocusInput();
        });
      });

      const params = new URLSearchParams(window.location.search);
      const offer = params.get('offer');
      const offerPresets = {
        'agent-sprint': {
          chip: '2-Week AI Agent Sprint',
          label: 'Sprint 01: 2-week AI agent setup',
          text: 'Share the workflow or tools you want your first agent connected to (Slack, Jira, HubSpot, email, or your database).',
          placeholder: 'Example: We want an agent that triages incoming support or ops emails and posts structured updates in Jira and Slack.',
        },
        'aws-sprint': {
          chip: 'AWS & Private AI',
          label: 'Sprint 02: AWS and private AI foundation',
          text: 'Tell us about your AWS setup and whether you need a private Bedrock agent stack, a custom cloud app MVP, or both.',
          placeholder: 'Example: We run on AWS and want a private Bedrock and RAG agent inside our VPC (or a new AWS app MVP).',
        },
      };

      if (offer && offerPresets[offer]) {
        const preset = offerPresets[offer];
        const matchBtn = scopeWrap.querySelector(`.scope-btn[data-value="${preset.chip}"]`);
        if (matchBtn) {
          matchBtn.classList.add('is-selected');
          syncFocusInput();
        }
        if (offerBanner && offerBannerLabel && offerBannerText) {
          offerBannerLabel.textContent = preset.label;
          offerBannerText.textContent = preset.text;
          offerBanner.hidden = false;
        }
        if (messageInput) {
          messageInput.placeholder = preset.placeholder;
        }
      }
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
    const successPanel = document.getElementById('formSuccessPanel');
    const successDesc = document.getElementById('successDesc');
    const sendAnotherBtn = document.getElementById('sendAnotherBtn');
    if (!form || !feedback || !submitBtn) return;

    /* 3D Dimensional Realms Transit Animator */
    const realms = [
      { title: 'Encoding your message', sub: 'SEALING BRIEF · OPENING ORIGIN GATE', sides: 6 },
      { title: 'Crossing the Edge Realm', sub: 'TRAVERSING ENCRYPTED RELAY NODES', sides: 8 },
      { title: 'Navigating Signal Mesh', sub: 'ROUTING TOWARD SALT LAKE CITY', sides: 5 },
      { title: 'Approaching Anchormind', sub: 'DELIVERING TO ENGINEERING DESK', sides: 12 },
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
        if (transitTitle) transitTitle.textContent = r.title;
        if (transitSub) transitSub.textContent = r.sub;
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

        if (res.ok && (data.ok === true || data.success === 'true' || data.success === true)) {
          form.reset();
          showSuccess(senderName, senderEmail);
          return;
        }

        throw new Error(data.error || msg || 'Delivery failed');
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
    function syncIcons() {
      items.forEach((el) => {
        const icon = el.querySelector('.faq-state');
        if (icon) icon.textContent = el.classList.contains('is-open') ? '-' : '+';
      });
    }
    syncIcons();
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
        syncIcons();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollChrome();
    initReveals();
    initMobileNav();
    initAgentGraph();
    initKineticSlot();
    initIsometricStack();
    initFaq();
    initWorkPage();
    initContactPage();
    initCodeCopy();
  });
})();
