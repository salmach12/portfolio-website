/* =====================================================================
   js/code-page.js  —  animations + terminal for code.html only.
   Load it AFTER main.js:
     <script src="js/main.js"></script>
     <script src="js/code-page.js"></script>
   Everything respects "reduce motion" in the visitor's system settings.
   ===================================================================== */
(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  document.documentElement.classList.add('js');

  /* ---- 1. Windows drop onto the desk one by one, as you scroll ---------- */
  const windows = document.querySelectorAll('.retro-window');
  windows.forEach((w, i) => w.style.setProperty('--delay', (i % 2) * 120 + 'ms'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  windows.forEach((w) => io.observe(w));
  document.querySelectorAll('.achievement-list li, .pixel-skill-list li, .project-item')
    .forEach((el, i) => { el.style.setProperty('--i', i % 6); });

  /* ---- 2. Window buttons actually do something ----------------------------
     pink = wiggle (it won't close!), yellow = minimise, green = zoom.     */
  windows.forEach((w) => {
    const dots = w.querySelectorAll('.window-controls span');
    if (dots.length < 3) return;
    const [close, mini, zoom] = dots;
    const label = (el, text) => {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', text);
      el.title = text;
    };
    label(close, 'Close');
    label(mini, 'Minimise');
    label(zoom, 'Zoom');

    const onPress = (el, fn) => {
      el.addEventListener('click', fn);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
      });
    };

    onPress(close, () => {
      w.classList.remove('wiggle');
      void w.offsetWidth;            // restart the animation
      w.classList.add('wiggle');
      toast(w, "can't close this one ✦");
    });
    onPress(mini, () => {
      const min = w.classList.toggle('minimised');
      mini.setAttribute('aria-label', min ? 'Restore' : 'Minimise');
      mini.title = min ? 'Restore' : 'Minimise';
    });
    onPress(zoom, () => {
      const row = w.parentElement;
      const zoomed = w.classList.toggle('zoomed');
      row.classList.toggle('has-zoom', zoomed);
      row.querySelectorAll('.retro-window').forEach((o) => { if (o !== w) o.classList.remove('zoomed'); });
      if (zoomed) w.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    });
    // double-click the title bar = zoom, like a real OS
    const bar = w.querySelector('.window-titlebar');
    if (bar) bar.addEventListener('dblclick', () => zoom.click());
  });

  function toast(win, text) {
    const bar = win.querySelector('.window-titlebar');
    if (!bar) return;
    const old = bar.querySelector('.win-toast');
    if (old) old.remove();
    const t = document.createElement('span');
    t.className = 'win-toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    bar.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }

  /* ---- 3. The terminal ---------------------------------------------------- */
  const body  = document.getElementById('termBody');
  const input = document.getElementById('termInput');
  if (!body || !input) return;

  const commands = {
    help:     'commands: about, projects, research, awards, skills, contact, books, coffee, clear',
    about:    'third-year software engineering student at Sichuan University · from Morocco, based in Chengdu.',
    projects: 'open projects.exe below ↓ · currently building: A Perfect Evening, a cozy web game.',
    research: 'undergraduate researcher @ Medical AI Lab, SCU · pose estimation for unseen surgical instruments.',
    awards:   '3rd place @ TRAE AI Coding Hackathon (2026) · Belt and Road Scholarship.',
    skills:   'Python · JavaScript · HTML/CSS · Git & GitHub · REST APIs · Cloudflare Workers',
    contact:  { text: 'say hi → contact page', href: 'contact.html' },
    books:    "favourite book: 'Tuesdays with Morrie' by Mitch Albom.",
    coffee:   'dark roast, less sugar, probably a third cup today.',
    hello:    'hi there ♡',
    hi:       'hi there ♡',
    sudo:     'nice try ✦',
  };

  let busy = false;
  const history = [];
  let hIndex = 0;

  function line(cls) {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    body.appendChild(d);
    return d;
  }
  async function type(text, cls, speed = 18) {
    const d = line(cls);
    if (reduce) { d.textContent = text; }
    else {
      for (const ch of text) {
        d.textContent += ch;
        body.scrollTop = body.scrollHeight;
        await wait(speed);
      }
    }
    body.scrollTop = body.scrollHeight;
    return d;
  }

  async function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.push(cmd); hIndex = history.length;
    line('t-cmd').textContent = 'C:\\SALMA> ' + cmd;
    if (cmd === 'clear') { body.innerHTML = ''; return; }

    busy = true;
    const out = commands[cmd];
    if (!out) {
      await type("command not found: " + cmd + " — try 'help'", 't-err');
    } else if (typeof out === 'object') {
      const d = line('t-out');
      const a = document.createElement('a');
      a.href = out.href;
      a.textContent = out.text;
      d.appendChild(a);
    } else {
      await type(out, 't-out');
    }
    busy = false;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (busy) return;
      const v = input.value;
      input.value = '';
      run(v);
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      hIndex = Math.max(0, hIndex - 1);
      input.value = history[hIndex];
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      hIndex = Math.min(history.length, hIndex + 1);
      input.value = history[hIndex] || '';
    } else if (e.key === 'Tab' && input.value) {
      const match = Object.keys(commands).concat('clear').find((c) => c.startsWith(input.value.toLowerCase()));
      if (match) { e.preventDefault(); input.value = match; }
    }
  });

  // clicking anywhere on the paper focuses the input
  body.addEventListener('click', (e) => {
    if (!e.target.closest('a') && !window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  // quick-command chips under the input
  const chips = document.createElement('div');
  chips.className = 'term-chips';
  ['help', 'research', 'awards', 'coffee'].forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.addEventListener('click', () => { if (!busy) run(c); });
    chips.appendChild(b);
  });
  input.closest('.terminal-input-row').after(chips);

  // boot sequence
  (async () => {
    busy = true;
    await wait(500);
    await type('booting salma.exe ...', 't-dim', 22);
    await wait(250);
    await type('hi! welcome to my little corner of the internet ✦', 't-out', 22);
    await type("type 'help' or tap a command below.", 't-dim', 22);
    busy = false;
  })();
})();
