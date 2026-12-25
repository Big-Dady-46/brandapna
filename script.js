/* ==========================================================================
   ALGOFORT — EDITORIAL INDEX EDITION · interactions
   Vanilla JS: no external libraries.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------------------------------------------------------- cursor */
  const ring = $('#cursorRing');
  const cursorLabel = $('#cursorLabel');
  if (finePointer && ring) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let lastT = performance.now();
    let curMode = '';

    const setRing = (mode) => {
      if (mode === curMode) return;
      curMode = mode || '';
      ring.classList.remove('is-hover', 'is-view', 'is-drag');
      if (cursorLabel) cursorLabel.textContent = '';
      if (mode === 'view') {
        ring.classList.add('is-view');
        if (cursorLabel) cursorLabel.textContent = 'VIEW';
      } else if (mode === 'drag') {
        ring.classList.add('is-drag');
        if (cursorLabel) cursorLabel.textContent = 'DRAG';
      } else if (mode === 'hover') {
        ring.classList.add('is-hover');
      }
    };

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      document.body.classList.add('cursor-on');
      document.body.classList.remove('cursor-off');
    }, { passive: true });

    window.addEventListener('mousedown', () => ring.classList.add('is-down'));
    window.addEventListener('mouseup', () => ring.classList.remove('is-down'));

    document.addEventListener('mouseleave', () => {
      document.body.classList.add('cursor-off');
      ring.classList.remove('is-down');
      setRing('');
    });
    document.addEventListener('mouseenter', () => {
      document.body.classList.remove('cursor-off');
    });

    (function loop(now) {
      const dt = Math.min((now - lastT) / 1000, 0.05);
      lastT = now;
      const ease = 1 - Math.exp(-16 * dt);
      rx += (mx - rx) * ease;
      ry += (my - ry) * ease;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })(performance.now());

    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor], a, button, input, textarea, label');
      if (!t) return setRing('');
      const mode = t.getAttribute('data-cursor');
      if (mode === 'view') setRing('view');
      else if (mode === 'drag') setRing('drag');
      else setRing('hover');
    });
  } else {
    document.body.classList.add('no-cursor');
  }

  /* ------------------------------------------------------- scroll progress */
  const bar = $('#scrollProgress');
  const topbar = $('#topbar');
  const scrollFab = $('#scrollFab');
  const sfRing = $('#sfRing');
  const SF_CIRC = 2 * Math.PI * 25; // 157.08
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (bar) bar.style.width = (ratio * 100) + '%';
    if (topbar) topbar.classList.toggle('is-stuck', window.scrollY > 40);
    if (scrollFab) {
      scrollFab.classList.toggle('is-visible', window.scrollY > 160);
      scrollFab.classList.toggle('is-full', ratio >= 0.985);
    }
    if (sfRing) {
      sfRing.style.strokeDashoffset = (SF_CIRC * (1 - ratio)).toFixed(2);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------ mobile menu */
  const burger = $('#burger');
  const menu = $('#mobileMenu');
  if (burger && menu) {
    const toggle = (open) => {
      burger.classList.toggle('is-open', open);
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => toggle(!menu.classList.contains('is-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => toggle(false)));
  }

  /* ---------------------------------------------------------------- reveal */
  const revealEls = $$('[data-reveal]');
  revealEls.forEach((el) => {
    if (el.hasAttribute('data-reveal-delay')) return;
    const p = el.parentElement;
    if (!p) return;
    const sibs = Array.prototype.filter.call(p.children, (c) => c.hasAttribute && c.hasAttribute('data-reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.setAttribute('data-reveal-delay', String(Math.min(i * 70, 420)));
  });
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const d = parseInt(en.target.getAttribute('data-reveal-delay') || '0', 10);
        setTimeout(() => en.target.classList.add('is-in'), reduce ? 0 : d);
        io.unobserve(en.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* bidirectional black <-> white scroll color morphing */
  const themedSecs = $$('[data-theme="light"], [data-theme="dark"], [data-theme="accent"]');
  if (themedSecs.length && 'IntersectionObserver' in window) {
    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      document.body.classList.toggle('is-theme-dark', isDark);
      document.body.classList.toggle('is-theme-light', !isDark);
    };
    applyTheme('light');
    const tio = new IntersectionObserver((entries) => {
      let best = null;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        if (!best || en.intersectionRatio > best.intersectionRatio) best = en;
      });
      if (best) applyTheme(best.target.getAttribute('data-theme'));
    }, { rootMargin: '-40% 0px -40% 0px', threshold: [0, 0.15, 0.4] });
    themedSecs.forEach((s) => tio.observe(s));
  }

  /* scroll-scrubbed white -> black (#shift) & black -> white (#shiftOut) */
  const shiftConfigs = [
    {
      sec: $('#shift'),
      stage: $('#shiftStage'),
      orb: $('#shiftOrb'),
      bar: $('#shiftBarFill'),
      pct: $('#shiftPct'),
      mode: $('#shiftMode'),
      emblem: $('#shiftEmblem'),
      words: $$('#shiftStatement > span:not(.dot)'),
      reverse: false
    },
    {
      sec: $('#shiftOut'),
      stage: $('#shiftOutStage'),
      orb: $('#shiftOutOrb'),
      bar: $('#shiftOutBarFill'),
      pct: $('#shiftOutPct'),
      mode: $('#shiftOutMode'),
      emblem: $('#shiftOutEmblem'),
      words: $$('#shiftOutStatement > span:not(.dot)'),
      reverse: true
    }
  ].filter((c) => c.sec && c.stage);

  if (shiftConfigs.length) {
    let sTick = false;
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    const updateAllShifts = () => {
      shiftConfigs.forEach((cfg) => {
        const rect = cfg.sec.getBoundingClientRect();
        const range = Math.max(1, cfg.sec.offsetHeight - window.innerHeight);
        const p = clamp(-rect.top / range, 0, 1);
        const ep = p * p * (3 - 2 * p);

        // reverse=false: light(240) -> dark(13) with expanding dark orb
        // reverse=true:  dark(13) -> light(240) with closing/shrinking dark orb
        const t = cfg.reverse ? (1 - ep) : ep;
        const bgR = Math.round(lerp(240, 13, t));
        const bgG = Math.round(lerp(240, 13, t));
        const bgB = Math.round(lerp(240, 16, t));
        cfg.stage.style.backgroundColor = 'rgb(' + bgR + ',' + bgG + ',' + bgB + ')';

        const fgR = Math.round(lerp(17, 248, t));
        const fgG = Math.round(lerp(17, 248, t));
        const fgB = Math.round(lerp(19, 250, t));
        cfg.stage.style.color = 'rgb(' + fgR + ',' + fgG + ',' + fgB + ')';

        if (cfg.orb) {
          if (!cfg.reverse) {
            const scale = lerp(0.15, 7.2, Math.pow(p, 0.9));
            const op = p < 0.04 ? 0 : clamp((p - 0.04) * 3.2, 0, 1);
            cfg.orb.style.transform = 'translate(-50%,-50%) scale(' + scale.toFixed(3) + ')';
            cfg.orb.style.opacity = op.toFixed(3);
          } else {
            const scale = lerp(7.2, 0.08, Math.pow(p, 0.92));
            const op = p > 0.94 ? clamp((1 - p) * 16, 0, 1) : 1;
            cfg.orb.style.transform = 'translate(-50%,-50%) scale(' + scale.toFixed(3) + ')';
            cfg.orb.style.opacity = op.toFixed(3);
          }
        }

        if (cfg.bar) cfg.bar.style.width = (p * 100).toFixed(1) + '%';
        if (cfg.pct) {
          const pct = Math.round(p * 100);
          cfg.pct.textContent = (pct < 10 ? '0' : '') + pct + '%';
        }
        if (cfg.mode) cfg.mode.textContent = t >= 0.5 ? 'Dark' : 'Light';
        if (cfg.emblem) {
          const deg = cfg.reverse ? (270 - p * 270) : (p * 270);
          cfg.emblem.style.transform = 'rotate(' + deg.toFixed(1) + 'deg) scale(' + lerp(0.86, 1.12, p).toFixed(3) + ')';
        }

        const litCount = Math.round(clamp(p * 1.18, 0, 1) * cfg.words.length);
        cfg.words.forEach((w, idx) => w.classList.toggle('is-lit', idx < litCount));

        if (rect.top <= window.innerHeight * 0.4 && rect.bottom >= window.innerHeight * 0.4) {
          const isDark = t >= 0.48;
          document.body.classList.toggle('is-theme-dark', isDark);
          document.body.classList.toggle('is-theme-light', !isDark);
        }
      });
      sTick = false;
    };

    window.addEventListener('scroll', () => {
      if (!sTick) { sTick = true; requestAnimationFrame(updateAllShifts); }
    }, { passive: true });
    window.addEventListener('resize', updateAllShifts);
    updateAllShifts();
  }

  /* staggered case card entrances */
  const caseCards = $$('.case');
  if (caseCards.length && 'IntersectionObserver' in window) {
    const caseIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const idx = caseCards.indexOf(en.target);
        setTimeout(() => en.target.classList.add('is-in'), reduce ? 0 : Math.min(idx * 100, 320));
        caseIO.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    caseCards.forEach((c) => caseIO.observe(c));
  } else caseCards.forEach((c) => c.classList.add('is-in'));

  /* subtle 3D tilt on hero signal card & CTA panel */
  if (finePointer && !reduce) {
    $$('.signal-card, .cta-panel').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateY(' + (nx * 7).toFixed(2) + 'deg) rotateX(' + (-ny * 6).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* hero immediate entrance kick (above-the-fold only) */
  window.requestAnimationFrame(() => {
    $$('.hero [data-reveal]').forEach((el) => {
      const d = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);
      setTimeout(() => el.classList.add('is-in'), reduce ? 0 : d + 90);
    });
  });

  /* ------------------------------------- scroll-velocity reactive marquees */
  if (!reduce) {
    const mTracks = $$('.strip-track, .pt-track, .cb-track');
    const anims = [];
    const grab = () => {
      mTracks.forEach((t) => {
        const list = t.getAnimations ? t.getAnimations() : [];
        list.forEach((a) => { if (anims.indexOf(a) < 0) anims.push(a); });
      });
    };
    if (document.readyState === 'complete') grab();
    else window.addEventListener('load', grab);

    let vel = 0, lastY = window.scrollY, ticking = false;
    const tick = () => {
      vel *= 0.9;
      const rate = 1 + Math.min(vel / 12, 3);
      anims.forEach((a) => { try { a.playbackRate += (rate - a.playbackRate) * 0.15; } catch (err) { /* noop */ } });
      if (vel > 0.5 || anims.some((a) => Math.abs(a.playbackRate - 1) > 0.02)) {
        requestAnimationFrame(tick);
      } else {
        anims.forEach((a) => { try { a.playbackRate = 1; } catch (err) { /* noop */ } });
        ticking = false;
      }
    };
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      vel += Math.abs(y - lastY);
      lastY = y;
      if (!ticking) { ticking = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  /* hero wordmark letter reveal (fires on scroll & replays) */
  const wm = $('.hero-wordmark');
  if (wm) {
    if ('IntersectionObserver' in window && !reduce) {
      const wio = new IntersectionObserver((en) => {
        wm.classList.toggle('is-in', en[0].isIntersecting);
      }, { threshold: 0.15 });
      wio.observe(wm);
    } else wm.classList.add('is-in');
  }

  /* Hero stats: Card 1 enters 10px from below immediately; Cards 2,3,4 glide up one by one on scroll */
  const heroStatsStage = $('#heroStatsStage');
  const heroStats = $('#heroStats');
  if (heroStats && heroStatsStage) {
    const firstCard = $('.stat-card.is-first', heroStats);
    const scrollCards = $$('.stat-card:not(.is-first)', heroStats);

    // Card 1 gentle 10px entrance
    if (firstCard) {
      if ('IntersectionObserver' in window && !reduce) {
        const fIO = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) {
            firstCard.classList.add('is-shown');
            fIO.disconnect();
          }
        }, { threshold: 0.1 });
        fIO.observe(firstCard);
      } else firstCard.classList.add('is-shown');
    }

    if (!reduce && scrollCards.length) {
      let hsTick = false;
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      // Sequential non-overlapping windows inside the sticky stage scroll:
      // Card 2: 0.04 -> 0.34, Card 3: 0.30 -> 0.64, Card 4: 0.58 -> 0.94
      const windows = [
        { s: 0.04, e: 0.34 },
        { s: 0.30, e: 0.64 },
        { s: 0.58, e: 0.94 }
      ];
      const updateStageCards = () => {
        if (window.innerWidth <= 900) {
          scrollCards.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; });
          hsTick = false;
          return;
        }
        const rect = heroStatsStage.getBoundingClientRect();
        const range = Math.max(1, heroStatsStage.offsetHeight - window.innerHeight * 0.68);
        const p = clamp(-rect.top / range, 0, 1);

        scrollCards.forEach((card, idx) => {
          const w = windows[idx] || { s: 0.1, e: 0.9 };
          const local = clamp((p - w.s) / (w.e - w.s), 0, 1);
          const eased = 1 - Math.pow(1 - local, 3); // silky power3.out
          const ty = (1 - eased) * 240;
          card.style.transform = 'translate3d(0,' + ty.toFixed(1) + 'px,0)';
          card.style.opacity = eased.toFixed(3);
        });
        hsTick = false;
      };
      window.addEventListener('scroll', () => {
        if (!hsTick) { hsTick = true; requestAnimationFrame(updateStageCards); }
      }, { passive: true });
      window.addEventListener('resize', updateStageCards);
      updateStageCards();
    }
  }

  /* --------------------------------------------------------------- counters */
  const counters = $$('.count');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const pre = el.getAttribute('data-prefix') || '';
    const suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = pre + target + suf; return; }
    const dur = 1500;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(target * eased) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((en) => {
      en.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach(animateCount);

  /* ----------------------------------------------------------------- clocks */
  const fmt = (tz, opts) => {
    try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opts)).format(new Date()); }
    catch (e) { return '--:--'; }
  };
  const tick = () => {
    const hm = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    const short = { hour: '2-digit', minute: '2-digit', hour12: true };
    const hero = $('#heroClock');
    if (hero) hero.textContent = fmt('America/New_York', hm) + ' EST';
    const nyc = $('#clockNYC'); if (nyc) nyc.textContent = fmt('America/New_York', short) + ' EST';
    const ldn = $('#clockLDN'); if (ldn) ldn.textContent = fmt('Europe/London', short) + ' GMT';
    const dxb = $('#clockDXB'); if (dxb) dxb.textContent = fmt('Asia/Dubai', short) + ' GST';
  };
  tick(); setInterval(tick, 1000);

  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------ rail active */
  const railItems = $$('.rail-item');
  const sections = railItems.map((i) => document.getElementById(i.getAttribute('data-target'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        railItems.forEach((i) => i.classList.toggle('is-active', i.getAttribute('data-target') === en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => sio.observe(s));
  }

  /* ------------------------------------------------- services hover preview */
  const preview = $('#ledgerPreview');
  const previewImg = preview ? $('img', preview) : null;
  if (preview && previewImg && finePointer) {
    let px = 0, py = 0, tx = 0, ty = 0, active = false;
    $$('.ledger-row').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const src = row.getAttribute('data-img');
        if (src && previewImg.getAttribute('src') !== src) previewImg.setAttribute('src', src);
        active = true; preview.classList.add('is-on');
      });
      row.addEventListener('mouseleave', () => { active = false; preview.classList.remove('is-on'); });
    });
    window.addEventListener('mousemove', (e) => { tx = e.clientX + 160; ty = e.clientY; }, { passive: true });
    (function follow() {
      px += (tx - px) * 0.14; py += (ty - py) * 0.14;
      const s = active ? 1 : 0.82;
      const r = active ? -3 : -6;
      preview.style.transform = 'translate(' + (px - 135) + 'px,' + (py - 95) + 'px) scale(' + s + ') rotate(' + r + 'deg)';
      requestAnimationFrame(follow);
    })();
    preview.style.left = '0';
    preview.style.top = '0';
  }

  /* --------------------------------------------------------- work drag rail */
  const rail = $('#workRail');
  const workBar = $('#workBar');
  if (rail) {
    const updateBar = () => {
      if (!workBar) return;
      const max = rail.scrollWidth - rail.clientWidth;
      const ratio = rail.clientWidth / rail.scrollWidth;
      workBar.style.width = Math.max(ratio * 100, 8) + '%';
      workBar.style.left = (max > 0 ? (rail.scrollLeft / max) * (100 - Math.max(ratio * 100, 8)) : 0) + '%';
    };
    rail.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar);
    setTimeout(updateBar, 200);

    const step = () => Math.min(rail.clientWidth * 0.8, 900);
    const prev = $('#workPrev'), next = $('#workNext');
    if (prev) prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    if (next) next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));

    let down = false, startX = 0, startLeft = 0, moved = 0;
    rail.addEventListener('mousedown', (e) => {
      down = true; moved = 0; startX = e.pageX; startLeft = rail.scrollLeft;
      rail.classList.add('is-drag');
    });
    window.addEventListener('mouseup', () => {
      if (!down) return;
      down = false; rail.classList.remove('is-drag');
    });
    window.addEventListener('mousemove', (e) => {
      if (!down) return;
      e.preventDefault();
      const dx = e.pageX - startX;
      moved = Math.abs(dx);
      rail.scrollLeft = startLeft - dx;
    });
    rail.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
  }

  /* --------------------------------------------------------------- process */
  const steps = $$('.step');
  const processList = $('.process-list');
  const processBar = $('#processBar');
  const processVal = $('#processVal');
  if (steps.length && 'IntersectionObserver' in window) {
    const setActive = (i) => {
      steps.forEach((s, k) => s.classList.toggle('is-in', k <= i));
      const pct = ((i + 1) / steps.length) * 100;
      if (processBar) processBar.style.width = pct + '%';
      if (processVal) processVal.textContent = '0' + (i + 1) + ' / 0' + steps.length;
      if (processList) processList.style.setProperty('--fill', pct + '%');
    };
    const pio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) setActive(steps.indexOf(en.target));
      });
    }, { rootMargin: '-30% 0px -45% 0px' });
    steps.forEach((s) => pio.observe(s));
    setActive(0);

    // Scroll-scrubbed wide & slow alternating fly-in (left/right + bottom + tilt -> settle)
    if (!reduce) {
      let stTick = false;
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      const updateStepsFly = () => {
        if (window.innerWidth <= 900) {
          steps.forEach((s) => { s.style.transform = ''; s.style.opacity = ''; });
          stTick = false;
          return;
        }
        const vh = window.innerHeight || 1;
        const startY = vh * 1.18; // enters from well below bottom edge
        const endY = vh * 0.34;   // wider travel window = slower, smoother feel
        steps.forEach((s, idx) => {
          const r = s.getBoundingClientRect();
          const raw = (startY - r.top) / (startY - endY);
          const p = clamp(raw, 0, 1);
          const e = 1 - Math.pow(1 - p, 2.4); // silky long deceleration
          const dir = idx % 2 === 0 ? 1 : -1; // odd: right, even: left
          const tx = dir * (1 - e) * 260;
          const ty = (1 - e) * 210;
          const rot = dir * (1 - e) * 10.5;
          const sc = 0.84 + e * 0.16;
          s.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          s.style.opacity = (0.08 + e * 0.92).toFixed(3);
        });
        stTick = false;
      };
      window.addEventListener('scroll', () => {
        if (!stTick) { stTick = true; requestAnimationFrame(updateStepsFly); }
      }, { passive: true });
      window.addEventListener('resize', updateStepsFly);
      updateStepsFly();
    }
  }

  /* ---------------------------------------------------------- testimonials */
  const clients = $$('.client');
  const qText = $('#quoteText');
  const qFoot = $('.quote-foot');
  const qName = $('#quoteName');
  const qRole = $('#quoteRole');
  const qMetric = $('#quoteMetric');
  let qIndex = 0, qTimer = null;

  const showQuote = (i) => {
    if (!clients.length || !qText) return;
    qIndex = (i + clients.length) % clients.length;
    const c = clients[qIndex];
    clients.forEach((x, k) => {
      x.classList.toggle('is-active', k === qIndex);
      const b = $('.c-bar', x);
      if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
    });
    qText.classList.add('is-swap');
    if (qFoot) qFoot.classList.add('is-swap');
    setTimeout(() => {
      qText.innerHTML = c.getAttribute('data-quote');
      if (qName) qName.textContent = c.getAttribute('data-name');
      if (qRole) qRole.innerHTML = c.getAttribute('data-role');
      if (qMetric) qMetric.textContent = c.getAttribute('data-metric');
      qText.classList.remove('is-swap');
      if (qFoot) qFoot.classList.remove('is-swap');
    }, 380);
  };
  const startQuotes = () => {
    clearInterval(qTimer);
    qTimer = setInterval(() => showQuote(qIndex + 1), 6500);
  };
  clients.forEach((c, i) => c.addEventListener('click', () => { showQuote(i); startQuotes(); }));
  if (clients.length) startQuotes();

  /* ------------------------------------- sticky horizontal testimonials */
  const phzSec = $('#testimonials');
  const phzTrack = $('#phzTrack');
  if (phzSec && phzTrack) {
    const phzBar = $('#phzBar');
    const phzCounter = $('#phzCounter');
    const phzTotal = $$('.th-card:not(.th-cta-card)', phzTrack).length || 4;
    let phzMax = 0;
    let phzTick = false;

    const measurePhz = () => {
      if (window.innerWidth <= 768) {
        phzSec.style.height = '';
        phzTrack.style.transform = '';
        return;
      }
      const vw = phzTrack.parentElement ? phzTrack.parentElement.clientWidth : window.innerWidth;
      phzMax = Math.max(0, phzTrack.scrollWidth - vw);
      phzSec.style.height = Math.round(window.innerHeight + phzMax) + 'px';
      updatePhz();
    };

    const phzCards = $$('.th-card', phzTrack);
    const updatePhz = () => {
      if (window.innerWidth <= 768 || phzMax <= 0) {
        phzCards.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; });
        phzTick = false;
        return;
      }
      const rect = phzSec.getBoundingClientRect();
      const scrolled = Math.min(phzMax, Math.max(0, -rect.top));
      const p = scrolled / phzMax;
      phzTrack.style.transform = 'translate3d(' + (-scrolled).toFixed(2) + 'px,0,0)';

      // Dramatic 3D curved arc carousel + auto-active hover state on center card
      if (!reduce && phzCards.length) {
        const vp = phzTrack.parentElement;
        const vpRect = vp ? vp.getBoundingClientRect() : { left: 0, width: window.innerWidth };
        const vpCenter = vpRect.left + vpRect.width / 2;
        const half = Math.max(1, vpRect.width * 0.46);
        let bestCard = null;
        let bestDist = Infinity;

        phzCards.forEach((card) => {
          const cr = card.getBoundingClientRect();
          const cCenter = cr.left + cr.width / 2;
          const norm = Math.max(-1.45, Math.min(1.45, (cCenter - vpCenter) / half));
          const dist = Math.abs(norm);
          if (dist < bestDist) {
            bestDist = dist;
            bestCard = card;
          }
          const ty = Math.pow(dist, 1.8) * 110;  // dramatic curved parabolic arc
          const rotY = -norm * 30;               // strong 3D inward perspective turn
          const rotZ = norm * 9.5;               // unmistakable fanned curve tilt
          const sc = Math.max(0.76, 1 - dist * 0.14);
          const op = Math.max(0.32, 1 - dist * 0.36);
          card.style.transform =
            'translate3d(0,' + ty.toFixed(1) + 'px,0) ' +
            'rotateY(' + rotY.toFixed(2) + 'deg) ' +
            'rotateZ(' + rotZ.toFixed(2) + 'deg) ' +
            'scale(' + sc.toFixed(3) + ')';
          card.style.opacity = op.toFixed(3);
        });

        phzCards.forEach((card) => {
          card.classList.remove('is-lead');
          card.classList.toggle('is-active', card === bestCard);
        });
      }

      if (phzBar) phzBar.style.width = (p * 100).toFixed(1) + '%';
      if (phzCounter) {
        const idx = Math.min(phzTotal, Math.max(1, Math.round(p * (phzTotal - 1)) + 1));
        phzCounter.textContent = '0' + idx + ' / 0' + phzTotal;
      }
      phzTick = false;
    };

    window.addEventListener('scroll', () => {
      if (!phzTick) { phzTick = true; requestAnimationFrame(updatePhz); }
    }, { passive: true });
    window.addEventListener('resize', measurePhz);
    window.addEventListener('load', measurePhz);
    setTimeout(measurePhz, 120);

    // Mobile horizontal arrow buttons
    const phzVp = phzTrack.parentElement;
    const phzPrev = $('#phzPrev');
    const phzNext = $('#phzNext');
    const phzStep = () => Math.round(window.innerWidth * 0.88);
    if (phzPrev && phzVp) {
      phzPrev.addEventListener('click', () => phzVp.scrollBy({ left: -phzStep(), behavior: 'smooth' }));
    }
    if (phzNext && phzVp) {
      phzNext.addEventListener('click', () => phzVp.scrollBy({ left: phzStep(), behavior: 'smooth' }));
    }
    if (phzVp) {
      phzVp.addEventListener('scroll', () => {
        if (window.innerWidth > 768 || !phzCounter) return;
        const max = Math.max(1, phzVp.scrollWidth - phzVp.clientWidth);
        const ratio = Math.min(1, Math.max(0, phzVp.scrollLeft / max));
        const idx = Math.min(phzTotal, Math.max(1, Math.round(ratio * (phzTotal - 1)) + 1));
        phzCounter.textContent = '0' + idx + ' / 0' + phzTotal;
      }, { passive: true });
    }
  }

  /* ------------------------------------------------ CTA dispatch card */
  $$('#cdPills .cd-pill').forEach((pill) => {
    pill.addEventListener('click', () => pill.classList.toggle('is-on'));
  });
  const copyMailBtn = $('#copyMailBtn');
  const copyMailState = $('#copyMailState');
  if (copyMailBtn && copyMailState) {
    let cpTimer = null;
    copyMailBtn.addEventListener('click', () => {
      const addr = copyMailBtn.getAttribute('data-mail') || 'hello@algofort.com';
      const done = () => {
        copyMailBtn.classList.add('is-copied');
        copyMailState.textContent = 'Copied ✓';
        clearTimeout(cpTimer);
        cpTimer = setTimeout(() => {
          copyMailBtn.classList.remove('is-copied');
          copyMailState.textContent = 'Copy';
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  /* --------------------------------------------------------------- magnetic */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.22 + 'px,' + y * 0.3 + 'px)';
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------ modal */
  const modal = $('#modal');
  const openModal = () => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.open-modal')) {
      e.preventDefault();
      openModal();
    }
  });
  const mClose = $('#modalClose');
  if (mClose) mClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  const form = $('#briefForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = $('#formOk');
      if (ok) ok.classList.add('is-on');
      form.reset();
      setTimeout(closeModal, 2600);
      setTimeout(() => { if (ok) ok.classList.remove('is-on'); }, 3400);
    });
  }

  /* ---------------------------------------------------------------- to top */
  let lenisInstance = null;
  const scrollToTop = () => {
    if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.5 });
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  const toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', scrollToTop);
  if (scrollFab) scrollFab.addEventListener('click', scrollToTop);

  /* -------------------------------------------- Lenis smooth scroll */
  (() => {
    if (reduce) return;
    document.documentElement.style.scrollBehavior = 'auto';

    if (typeof window.Lenis === 'function') {
      lenisInstance = new window.Lenis({
        duration: 1.35,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
        infinite: false
      });

      const rafLenis = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(rafLenis);
      };
      requestAnimationFrame(rafLenis);

      document.addEventListener('click', (e) => {
        if (e.defaultPrevented) return;
        const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!a) return;
        const id = a.getAttribute('href');
        if (!id || id === '#' || id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenisInstance.scrollTo(el, { offset: -20, duration: 1.35 });
      });

      // Pause/resume smooth scroll when modal toggles
      const mEl = $('#modal');
      if (mEl && 'MutationObserver' in window) {
        new MutationObserver(() => {
          if (mEl.classList.contains('is-open')) lenisInstance.stop();
          else lenisInstance.start();
        }).observe(mEl, { attributes: true, attributeFilter: ['class'] });
      }
      return;
    }

    // Fallback dt-independent inertia loop if CDN is unavailable
    if (window.matchMedia('(hover:none)').matches) return;
    let target = window.scrollY;
    let current = target;
    let raf = 0;
    let lastSet = window.scrollY;
    let lastTime = performance.now();
    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const ease = 1 - Math.exp(-8.2 * dt);
      current += (target - current) * ease;
      if (Math.abs(target - current) < 0.45) current = target;
      lastSet = current;
      window.scrollTo(0, current);
      if (current !== target) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    const stepTo = (y) => {
      target = Math.min(maxScroll(), Math.max(0, y));
      kick();
    };
    const inScroller = (el) => {
      let n = el;
      while (n && n !== document.body) {
        if (n.scrollHeight > n.clientHeight + 4) {
          const oy = getComputedStyle(n).overflowY;
          if (oy === 'auto' || oy === 'scroll' || oy === 'hidden') return true;
        }
        n = n.parentElement;
      }
      return false;
    };
    document.documentElement.style.scrollBehavior = 'auto';
    window.addEventListener('wheel', (e) => {
      if (e.ctrlKey || document.body.style.overflow === 'hidden') return;
      if (e.target && inScroller(e.target)) return;
      e.preventDefault();
      const mult = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? window.innerHeight : 1;
      stepTo(target + e.deltaY * mult);
    }, { passive: false });
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const d = y - lastSet;
      if (Math.abs(d) < 2) return;
      if (raf) {
        target = Math.min(maxScroll(), Math.max(0, target + d));
        current = y;
        lastSet = y;
        return;
      }
      target = current = y;
      lastSet = y;
    }, { passive: true });
    window.addEventListener('resize', () => {
      target = Math.min(target, maxScroll());
    });

    window.addEventListener('keydown', (e) => {
      if (document.body.style.overflow === 'hidden') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const vh = window.innerHeight;
      let y = null;
      if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) y = target + vh * 0.9;
      else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) y = target - vh * 0.9;
      else if (e.key === 'ArrowDown') y = target + 90;
      else if (e.key === 'ArrowUp') y = target - 90;
      else if (e.key === 'Home') y = 0;
      else if (e.key === 'End') y = maxScroll();
      if (y === null) return;
      e.preventDefault();
      stepTo(y);
    });
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      const id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      stepTo(el.getBoundingClientRect().top + window.scrollY - 8);
    });
  })();

  /* -------------------------------------------- word mask text reveal */
  if (!reduce) {
    $$('.hero-title, .display-title, .cta-title').forEach((root) => {
      const wrapEl = (node) => {
        const w = document.createElement('span');
        w.className = 'split-w';
        const i = document.createElement('i');
        node.parentNode.insertBefore(w, node);
        i.appendChild(node);
        w.appendChild(i);
      };
      const walk = (parent) => {
        Array.prototype.slice.call(parent.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const parts = n.textContent.split(/(\s+)/);
            if (parts.length < 2) return;
            const frag = document.createDocumentFragment();
            parts.forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
              const w = document.createElement('span'); w.className = 'split-w';
              const i = document.createElement('i'); i.textContent = p;
              w.appendChild(i); frag.appendChild(w);
            });
            parent.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') {
            const cl = n.classList;
            if (cl && (cl.contains('dot') || cl.contains('inline-star') || cl.contains('title-end'))) wrapEl(n);
            else walk(n);
          }
        });
      };
      try {
        walk(root);
        Array.prototype.slice.call(root.querySelectorAll('.split-w > i')).forEach((it, idx) => {
          it.style.transitionDelay = (Math.min(idx, 26) * 0.045) + 's';
        });
      } catch (err) { /* noop */ }
    });
  }

  /* ------------------------------------------------ image entrance zoom */
  const zoomEls = $$('.case-media, .about-figure');
  if (zoomEls.length) {
    const showAll = () => zoomEls.forEach((el) => el.classList.add('is-in'));
    if ('IntersectionObserver' in window) {
      const zio = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          zio.unobserve(en.target);
        });
      }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });
      zoomEls.forEach((el) => zio.observe(el));
      window.addEventListener('load', () => {
        const vh = window.innerHeight || 1;
        zoomEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < vh && r.bottom > 0) el.classList.add('is-in');
        });
      });
      setTimeout(() => {
        const vh = (window.innerHeight || 1) * 2;
        zoomEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < vh) el.classList.add('is-in');
        });
      }, 2600);
    } else showAll();
  }

  /* ---------------------------------------- scroll parallax & rotation */
  const pxA = $('.hero-aside');
  const pxGhost = $('.ghost-mark');
  if (!reduce && (pxA || pxGhost)) {
    let pTick = false;
    const run = () => {
      const y = window.scrollY;
      if (pxA && y < window.innerHeight * 1.5) {
        pxA.style.transform = 'translate3d(0,' + (y * 0.08).toFixed(2) + 'px,0)';
      }
      if (pxGhost) {
        pxGhost.style.transform = 'translate3d(0,' + (y * -0.04).toFixed(2) + 'px,0) rotate(' + (y * 0.04).toFixed(2) + 'deg)';
      }
      pTick = false;
    };
    window.addEventListener('scroll', () => {
      if (!pTick) { pTick = true; requestAnimationFrame(run); }
    }, { passive: true });
    run();
  }

})();
