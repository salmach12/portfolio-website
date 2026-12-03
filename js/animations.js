/* =====================================================================
   js/animations.js  —  gentle animations for EVERY page.
   Load it on each page, after main.js:
     <script src="js/main.js"></script>
     <script src="js/animations.js"></script>
   - things fade / drop in as you scroll (in a small stagger)
   - the underline under "Salma" draws itself
   - the lily + polaroids on the home page follow the mouse a little
   - cards tilt toward the mouse
   - soft fade between pages
   Nothing runs for visitors who turned on "reduce motion".
   ===================================================================== */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  if (reduce) return;
  root.classList.add('anim-ready');

  /* ---- 1. Scroll reveal ----------------------------------------------------
     [selector, style]  ·  style = up | drop | pop | write | bloom          */
  const groups = [
    ['.section-tag', 'up'], ['.section-title', 'up'], ['.section-intro', 'up'],
    ['.contact-note', 'up'], ['.closing', 'write'],
    ['.hero-loc', 'up'], ['.hero-title', 'up'], ['.hero-sub', 'up'], ['.hero-aim', 'up'],
    ['.hero-actions .btn', 'pop'], ['.lily-bg', 'bloom'], ['.collage-item', 'drop'],
    ['.polaroid', 'drop'], ['.label-chip', 'pop'], ['.about-text p', 'up'],
    ['.lang-card', 'up'], ['.book', 'up'], ['.pframe', 'drop'],
    ['.film', 'drop'], ['.vinyl', 'pop'], ['.contact-item', 'pop'],
  ];

  const targets = [];
  groups.forEach(([sel, style]) => {
    const counters = new Map();             // stagger counts per parent
    document.querySelectorAll(sel).forEach((el) => {
      if (el.closest('.retro-window')) return;   // code page has its own
      const n = counters.get(el.parentElement) || 0;
      counters.set(el.parentElement, n + 1);
      el.dataset.reveal = style;
      el.style.setProperty('--d', Math.min(n, 10) * 90 + 'ms');
      targets.push(el);
    });
  });

  // home page: things arrive in a nice order, not all at once
  const order = { '.hero-loc': 0, '.hero-title': 120, '.hero-sub': 320, '.hero-aim': 420,
                  '.lily-bg': 150, '.collage-item': 500, '.hero-actions .btn': 600 };
  Object.entries(order).forEach(([sel, base]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      const step = sel === '.collage-item' ? 130 : 110;
      el.style.setProperty('--d', base + i * step + 'ms');
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach((el) => io.observe(el));

  /* ---- 2. The hand-drawn underline under "Salma" draws itself ------------- */
  document.querySelectorAll('.hero-title .underline path').forEach((path) => {
    try {
      const len = path.getTotalLength();
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      path.getBoundingClientRect();     // make the browser notice the start state
      path.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.65,0,.35,1) .9s';
      path.style.strokeDashoffset = '0';
    } catch (e) { /* not a stroke path, skip */ }
  });

  /* ---- 3. Home page: lily + polaroids follow the mouse (desktop) --------- */
  const home = document.getElementById('home');
  if (home && finePointer) {
    const depth = [
      ['.lily-bg', -14], ['.c1', 10], ['.c2', 18], ['.c3', 8], ['.c4', 22], ['.c5', 14], ['.lily-decor', 26],
    ];
    depth.forEach(([sel, d]) => document.querySelectorAll(sel).forEach((el) => {
      el.style.setProperty('--depth', d);
      el.classList.add('parallax');
    }));
    let raf = 0;
    home.addEventListener('mousemove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = home.getBoundingClientRect();
        root.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        root.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        raf = 0;
      });
    });
    home.addEventListener('mouseleave', () => {
      root.style.setProperty('--mx', 0);
      root.style.setProperty('--my', 0);
    });
  }

  /* ---- 4. Cards tilt toward the mouse (desktop) --------------------------- */
  if (finePointer) {
    document.querySelectorAll('.film-poster').forEach((card) => {
      card.classList.add('tilt');
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const angle = Math.min(10, Math.hypot(x, y) * 16);
        card.style.rotate = `${-y} ${x} 0 ${angle.toFixed(1)}deg`;
      });
      card.addEventListener('mouseleave', () => { card.style.rotate = ''; });
    });
  }

  /* ---- 5. Soft fade between pages ---------------------------------------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || !/(\.html|\/)$|\/[^.]*$/.test(url.pathname)) return;
    e.preventDefault();
    root.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, 220);
  });
  // coming back with the browser's back button
  window.addEventListener('pageshow', () => root.classList.remove('leaving'));
  /* ---- 6. Thin reading-progress line at the top ------------------------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const setBar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = (max > 0 ? scrollY / max : 0) + ' 1';
  };
  addEventListener('scroll', setBar, { passive: true });
  setBar();

  /* ---- 7. Magnetic buttons: they lean toward the mouse (desktop) --------- */
  if (finePointer) {
    document.querySelectorAll('.hero-actions .btn, .contact-item, .speak, .term-chips button')
      .forEach((el) => {
        el.classList.add('magnetic');
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.25;
          const y = (e.clientY - r.top - r.height / 2) * 0.35;
          el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        });
        el.addEventListener('mouseleave', () => { el.style.translate = ''; });
      });
  }

  /* ---- 8. Drag the polaroids around (home collage + About photo) -------- */
  const draggables = finePointer ? document.querySelectorAll('.collage-item, #about .polaroid') : [];
  draggables.forEach((el) => {
    let sx = 0, sy = 0, dx = 0, dy = 0, dragging = false, moved = false;
    el.classList.add('draggable');
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = false;
      sx = e.clientX - dx; sy = e.clientY - dy;
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      el.style.setProperty('--dx', dx + 'px');
      el.style.setProperty('--dy', dy + 'px');
      el.style.setProperty('--tilt', Math.max(-8, Math.min(8, e.movementX)) + 'deg');
    });
    const stop = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('dragging');
      el.style.setProperty('--tilt', '0deg');
      if (moved) document.querySelector('.drag-hint')?.classList.add('gone');
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    // double-click puts it back
    el.addEventListener('dblclick', () => {
      dx = dy = 0;
      el.style.setProperty('--dx', '0px');
      el.style.setProperty('--dy', '0px');
    });
  });
  const collage = document.querySelector('.collage');
  if (collage && finePointer) {
    const hint = document.createElement('span');
    hint.className = 'drag-hint';
    hint.textContent = 'psst… you can drag these ✦';
    collage.appendChild(hint);
  }

  /* ---- 9. Butterflies on About fly away from the mouse ------------------ */
  const flies = [...document.querySelectorAll('.about-sticker')];
  if (flies.length && finePointer) {
    let raf2 = 0;
    addEventListener('mousemove', (e) => {
      if (raf2) return;
      raf2 = requestAnimationFrame(() => {
        raf2 = 0;
        flies.forEach((f) => {
          const r = f.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const ddx = cx - e.clientX, ddy = cy - e.clientY;
          const dist = Math.hypot(ddx, ddy);
          if (dist < 140) {
            const push = (140 - dist) / 140 * 70;
            f.style.translate = `${(ddx / dist * push).toFixed(0)}px ${(ddy / dist * push - 20).toFixed(0)}px`;
            f.classList.add('flap');
          } else if (f.classList.contains('flap')) {
            f.classList.remove('flap');
            f.style.translate = '';
          }
        });
      });
    });
  }
})();


/* =====================================================================
   Features that work for everyone (also with "reduce motion" on)
   ===================================================================== */
(function () {
  'use strict';

  /* ---- Photos page: click a photo to open it big ----------------------- */
  const frames = [...document.querySelectorAll('#photos .pframe')];
  if (frames.length) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Photo viewer');
    box.innerHTML = `
      <button class="lb-close" type="button" aria-label="Close">✕</button>
      <button class="lb-prev" type="button" aria-label="Previous photo">‹</button>
      <figure class="lb-frame"><img alt=""><figcaption></figcaption></figure>
      <button class="lb-next" type="button" aria-label="Next photo">›</button>`;
    document.body.appendChild(box);
    const img = box.querySelector('img'), cap = box.querySelector('figcaption');
    let idx = 0, lastFocus = null;

    const show = (i) => {
      idx = (i + frames.length) % frames.length;
      const src = frames[idx].querySelector('img');
      img.src = src.src;
      img.alt = src.alt;
      cap.textContent = `${frames[idx].querySelector('.cap')?.textContent || ''}  ·  ${idx + 1} / ${frames.length}`;
      box.querySelector('.lb-frame').classList.remove('swap');
      void box.offsetWidth;
      box.querySelector('.lb-frame').classList.add('swap');
    };
    const open = (i) => {
      lastFocus = document.activeElement;
      show(i);
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    };
    const close = () => {
      box.classList.remove('open');
      document.body.style.overflow = '';
      lastFocus?.focus();
    };

    frames.forEach((f, i) => {
      f.tabIndex = 0;
      f.setAttribute('role', 'button');
      f.setAttribute('aria-label', `Open photo ${i + 1}`);
      f.addEventListener('click', () => open(i));
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    box.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    // swipe on phones
    let tx = 0;
    box.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const d = e.changedTouches[0].clientX - tx;
      if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1));
    });
    const intro = document.querySelector('#photos .section-intro');
    if (intro) intro.textContent = 'A few moments I didn’t want to forget. Click a photo to see it bigger.';
  }

  /* ---- About page: hear each language ---------------------------------- */
  const speakBtns = document.querySelectorAll('.speak');
  if (speakBtns.length) {
    if (!('speechSynthesis' in window)) {
      speakBtns.forEach((b) => b.remove());
    } else {
      const pickVoice = (lang) => {
        const voices = speechSynthesis.getVoices();
        const base = lang.split('-')[0];
        return voices.find((v) => v.lang.replace('_', '-') === lang)
            || voices.find((v) => v.lang.toLowerCase().startsWith(base));
      };
      speakBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          speechSynthesis.cancel();
          document.querySelectorAll('.speak.playing').forEach((b) => b.classList.remove('playing'));
          const voice = pickVoice(btn.dataset.lang);
          if (!voice) {
            btn.classList.add('no-voice');
            btn.lastChild.textContent = ' no voice on this device';
            return;
          }
          const u = new SpeechSynthesisUtterance(btn.dataset.say);
          u.voice = voice;
          u.lang = voice.lang;
          u.rate = 0.85;
          u.onend = u.onerror = () => btn.classList.remove('playing');
          btn.classList.add('playing');
          speechSynthesis.speak(u);
        });
      });
      speechSynthesis.getVoices();   // starts loading the voice list
    }
  }
})();
