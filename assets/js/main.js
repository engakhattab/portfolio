/* AbdElrahman Mohammed — portfolio interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function arUi() { return root.getAttribute('lang') === 'ar' && window.I18N_AR ? window.I18N_AR.ui : null; }

  /* ---------- Theme toggle ---------- */
  var themeBtn = $('#theme-toggle');
  function toggleTheme() {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    var apply = function () { root.setAttribute('data-theme', next); };
    try { localStorage.setItem('theme', next); } catch (e) { }
    if (!document.startViewTransition || reduceMotion || root.classList.contains('motion-off')) { apply(); return; }
    // The new theme opens as a circle from the toggle button.
    var b = themeBtn.getBoundingClientRect();
    root.style.setProperty('--vx', (b.left + b.width / 2) + 'px');
    root.style.setProperty('--vy', (b.top + b.height / 2) + 'px');
    root.classList.add('theme-wipe');
    var clear = function () { root.classList.remove('theme-wipe'); };
    document.startViewTransition(apply).finished.then(clear, clear);
  }
  themeBtn.addEventListener('click', toggleTheme);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-toggle');
  var navLinks = $('#nav-links');
  function setMenu(open) {
    var ar = root.getAttribute('lang') === 'ar' && window.I18N_AR;
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? (ar ? window.I18N_AR.ui.closeMenu : 'Close menu')
      : (ar ? window.I18N_AR.ui.openMenu : 'Open menu'));
  }
  menuBtn.addEventListener('click', function () {
    setMenu(!navLinks.classList.contains('open'));
  });
  $$('a', navLinks).forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Hero name: split into animated letters ---------- */
  // Arabic letters must stay joined, so Arabic animates word by word instead of letter by letter.
  var splitEl = $('[data-split]');
  var nameEn = splitEl ? splitEl.textContent.trim() : '';
  function renderName(text, byWord) {
    if (!splitEl) return;
    splitEl.setAttribute('aria-label', text);
    splitEl.textContent = '';
    var ci = 0;
    text.split(' ').forEach(function (word, wi, arr) {
      var w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      var pieces = (byWord || reduceMotion) ? [word] : word.split('');
      pieces.forEach(function (ch) {
        var c = document.createElement('span');
        c.className = 'char';
        c.textContent = ch;
        c.style.setProperty('--ci', byWord ? ci++ * 6 : ci++);
        w.appendChild(c);
      });
      splitEl.appendChild(w);
      if (wi < arr.length - 1) splitEl.appendChild(document.createTextNode(' '));
    });
  }
  renderName(nameEn, false);

  /* ---------- Rotating roles ---------- */
  var typedEl = $('#typed');
  var rolesEn = [
    'Full-Stack .NET & Angular Developer',
    'Back-End .NET Specialist',
    'Clean Architecture · DDD · CQRS',
    'Angular Front-End Builder',
    'AI-Powered Apps · RAG'
  ];
  var roles = rolesEn;
  // Whole phrases swap once through the list, then rest on the main title.
  var roleIdx = 0, roleTimer;
  function nextRole() {
    roleIdx = root.classList.contains('motion-off') ? 0 : (roleIdx + 1) % roles.length;
    typedEl.textContent = roles[roleIdx];
    typedEl.classList.remove('swap');
    void typedEl.offsetWidth; // restart animation
    typedEl.classList.add('swap');
    if (roleIdx !== 0) roleTimer = setTimeout(nextRole, 2600);
  }
  function resetRoles(list) {
    clearTimeout(roleTimer);
    roles = list;
    roleIdx = 0;
    if (!typedEl) return;
    typedEl.textContent = roles[0];
    if (!reduceMotion) roleTimer = setTimeout(nextRole, 3200);
  }
  resetRoles(rolesEn);

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Counters ---------- */
  function formatNum(n, fmt) {
    if (fmt === 'k') return n.toLocaleString('en-US');
    return String(n);
  }
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var fmt = el.getAttribute('data-format');
    if (reduceMotion) { el.textContent = formatNum(target, fmt); return; }
    var start = null, dur = 1800;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = formatNum(Math.round(target * eased), fmt);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- BusMora example: the question asked decides which view answers it ---------- */
  var demo = $('#demo');
  var demoUser = $('.msg.user', demo);
  var demoBot = $('.msg.bot', demo);
  var demoEn = {
    brain: ['We open in the evening starting Sunday.', 'That is new to me, so I added it as a suggestion. I will use it once you approve it.'],
    roadmap: ['How do we fill the evening hours?', 'Here is a plan in four steps. I do not know your evening bookings today, so that stays unknown until you add it.'],
    canvas: ['Write a post about our new evening hours.', 'I checked your approved facts, looked at the market and wrote one draft. It goes out only when you approve it.']
  };
  var demoView = 'brain', demoTimers = [], demoApproved = false;
  function demoText() {
    var ar = arUi();
    return (ar ? ar.demo : demoEn)[demoView];
  }
  function fillDemo() {
    demoTimers.forEach(clearTimeout);
    demoTimers = [];
    demoUser.textContent = demoText()[0];
    demoBot.textContent = demoText()[1];
    demoBot.classList.remove('typing');
    $$('.cnode', demo).forEach(function (n) { n.className = n.className.replace(/ (run|done)/g, '') + ' done'; });
    var ok = $('#demo-approve');
    if (demoApproved) ok.textContent = arUi() ? arUi().approved : 'Approved';
  }
  function showDemo(view) {
    demoView = view;
    demo.setAttribute('data-view', view);
    $$('[data-show]', demo).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-show') === view)); });
    fillDemo();
    if (reduceMotion || root.classList.contains('motion-off')) return;
    // The owner's line lands, BusMora thinks while its view works, then it answers.
    var later = function (fn, ms) { demoTimers.push(setTimeout(fn, ms)); };
    demo.classList.remove('play');
    void demo.offsetWidth; // restart animation
    demo.classList.add('play');
    demoBot.textContent = '';
    demoBot.classList.add('typing');
    var wait = 800;
    if (view === 'canvas') {
      var nodes = $$('.cnode', demo);
      nodes.forEach(function (n) { n.classList.remove('done'); });
      [[0], [1], [2, 3, 4], [5]].forEach(function (group, k) {
        later(function () { group.forEach(function (i) { nodes[i].classList.add('run'); }); }, k * 420 + 150);
        later(function () { group.forEach(function (i) { nodes[i].classList.remove('run'); nodes[i].classList.add('done'); }); }, k * 420 + 570);
      });
      wait = 1900;
    }
    later(function () {
      demoBot.classList.remove('typing');
      demoBot.textContent = demoText()[1];
    }, wait);
  }
  $$('[data-show]', demo).forEach(function (b) {
    b.addEventListener('click', function () { showDemo(b.getAttribute('data-show')); });
  });
  $('#demo-approve').addEventListener('click', function () {
    demoApproved = true;
    this.disabled = true;
    this.parentElement.classList.add('ok-now');
    this.textContent = arUi() ? arUi().approved : 'Approved';
  });

  /* ---------- Experience: long entries open on request on phones ---------- */
  $$('.tl-more').forEach(function (b) {
    b.addEventListener('click', function () {
      var ar = arUi();
      var isOpen = b.parentElement.classList.toggle('open');
      b.setAttribute('aria-expanded', String(isOpen));
      $('span', b).textContent = isOpen ? (ar ? ar.showLess : 'Show less') : (ar ? ar.showMore : 'Show more');
    });
  });

  /* ---------- Terminal: run "dotnet test" when visible ---------- */
  var term = $('#term');
  if (term) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      term.classList.add('run');
    } else {
      var tio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { term.classList.add('run'); tio.disconnect(); }
      }, { threshold: 0.5 });
      tio.observe(term);
    }
  }

  /* ---------- Architecture: pick a layer, or trace a request through all of them ---------- */
  var archEn = [
    'You press checkout, and the app sends the delivery address to the API.',
    'The app got its access token here, after signing in with authorization code + PKCE.',
    'The Customer API checks the customer policy, then hands the request to one handler.',
    'CheckoutHandler loads the cart, the customer and the restaurant.',
    'CheckoutDomainService validates the cart against the restaurant, the address and the local time.',
    'The order, the cart change and the fulfillment record are saved in one transaction.'
  ];
  var arch = $('#arch');
  var archLayers = $$('.arch-layer', arch);
  var archDetail = $('#arch-detail');
  var archStep = -1, archTimer;
  function selectLayer(n) {
    var ar = arUi();
    archStep = n;
    archLayers.forEach(function (l, k) {
      l.classList.toggle('on', k === n);
      l.classList.toggle('passed', k < n);
      l.setAttribute('aria-pressed', String(k === n));
    });
    arch.style.setProperty('--ap', n < 0 ? 0 : n / (archLayers.length - 1));
    archDetail.textContent = n < 0
      ? (ar ? ar.archHint : 'Pick a layer, or trace one request from the app to the database.')
      : (ar ? ar.arch : archEn)[n];
  }
  selectLayer(-1);
  archLayers.forEach(function (l, k) {
    l.addEventListener('click', function () { clearTimeout(archTimer); selectLayer(k); });
  });
  $('#arch-run').addEventListener('click', function () {
    clearTimeout(archTimer);
    var n = 0;
    (function step() {
      selectLayer(n++);
      if (n < archLayers.length) archTimer = setTimeout(step, 1000);
    })();
  });

  /* ---------- BusMora example plays once when it comes into view ---------- */
  var dio = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { showDemo(demoView); dio.disconnect(); }
  }, { threshold: 0.35 });
  dio.observe(demo);

  /* ---------- Decorative loops: rest off screen, and can be paused ---------- */
  var mio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('anim-off', !en.isIntersecting); });
  });
  $$('main > section').forEach(function (s) { mio.observe(s); });
  var motionBtn = $('#motion-toggle');
  function setMotion(off) {
    var ar = arUi();
    root.classList.toggle('motion-off', off);
    motionBtn.querySelector('i').className = off ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    motionBtn.querySelector('span').textContent = off ? (ar ? ar.resume : 'Resume motion') : (ar ? ar.pause : 'Pause motion');
    try { localStorage.setItem('motion', off ? 'off' : 'on'); } catch (e) { }
  }
  motionBtn.addEventListener('click', function () { setMotion(!root.classList.contains('motion-off')); });
  try { if (localStorage.getItem('motion') === 'off') setMotion(true); } catch (e) { }

  /* ---------- Degree progress (Aug 2022 → May 2027) ---------- */
  var degStart = new Date(2022, 7, 1).getTime();
  var degEnd = new Date(2027, 4, 31).getTime();
  var pct = Math.max(0, Math.min(100, Math.round((Date.now() - degStart) / (degEnd - degStart) * 100)));
  var degBar = $('#degree-bar');
  var degPct = $('#degree-pct');
  if (degPct) degPct.textContent = pct + '%';
  var eduMain = $('.edu-main');
  if (eduMain && degBar) {
    var eio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { degBar.style.width = pct + '%'; eio.disconnect(); }
    }, { threshold: 0.4 });
    eio.observe(eduMain);
  }

  /* ---------- Project filters with sliding glider ---------- */
  var filters = $$('.filter');
  var glider = $('.filter-glider');
  var projects = $$('.project');
  function moveGlider(btn) {
    if (!glider || !btn) return;
    glider.style.width = btn.offsetWidth + 'px';
    glider.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
  }
  var projectList = $('#project-list');
  var projCount = $('#proj-count');
  // Phone carousel: "2 / 6" under the cards
  function updateCount() {
    var box = projectList.getBoundingClientRect();
    var mid = box.left + box.width / 2;
    var best = 0, dist = Infinity;
    var shown = projects.filter(function (p) { return !p.classList.contains('is-hidden'); });
    shown.forEach(function (p, k) {
      var b = p.getBoundingClientRect();
      var d = Math.abs(b.left + b.width / 2 - mid);
      if (d < dist) { dist = d; best = k; }
    });
    projCount.textContent = (best + 1) + ' / ' + shown.length;
  }
  projectList.addEventListener('scroll', function () { requestAnimationFrame(updateCount); }, { passive: true });
  updateCount();
  filters.forEach(function (btn) {
    var key = btn.getAttribute('data-filter');
    btn.querySelector('small').textContent = projects.filter(function (p) {
      return key === 'all' || p.getAttribute('data-cat').split(' ').indexOf(key) !== -1;
    }).length;
    btn.addEventListener('click', function () {
      filters.forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      moveGlider(btn);
      var f = btn.getAttribute('data-filter');
      projects.forEach(function (p, idx) {
        var cats = p.getAttribute('data-cat').split(' ');
        var show = f === 'all' || cats.indexOf(f) !== -1;
        p.classList.toggle('is-hidden', !show);
        p.classList.remove('pop');
        if (show) {
          void p.offsetWidth; // restart animation
          p.style.animationDelay = (idx * 0.06) + 's';
          p.classList.add('pop', 'is-visible');
        }
      });
      projectList.classList.toggle('filtered', f !== 'all');
      projectList.scrollLeft = 0;
      updateCount();
    });
  });
  var activeFilter = $('.filter.active');
  moveGlider(activeFilter);
  window.addEventListener('resize', function () { moveGlider($('.filter.active')); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { moveGlider($('.filter.active')); });
  }

  /* ---------- Card spotlight + 3D tilt (mouse only) ---------- */
  if (finePointer && !reduceMotion) {
    $$('.spot, .tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        if (card.classList.contains('tilt')) {
          var rx = ((y / rect.height) - 0.5) * -3;
          var ry = ((x / rect.width) - 0.5) * 3;
          card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
        }
      });
      card.addEventListener('pointerleave', function () {
        if (card.classList.contains('tilt')) card.style.transform = '';
      });
    });

    /* magnetic buttons */
    $$('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + dx * 0.18 + 'px,' + dy * 0.28 + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    /* cursor glow */
    var glow = $('.cursor-glow');
    var gx = 0, gy = 0, tx = 0, ty = 0, raf = null;
    var follow = function () {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      raf = (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) ? requestAnimationFrame(follow) : null;
    };
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('has-pointer');
      if (!raf) raf = requestAnimationFrame(follow);
    }, { passive: true });
  }

  /* ---------- Project screen that follows the mouse (mouse only, never blocks clicks) ---------- */
  if (finePointer) {
    var shot = document.createElement('div');
    shot.className = 'shot';
    shot.setAttribute('aria-hidden', 'true');
    shot.innerHTML = '<img alt="" width="1200" height="750"><p></p>';
    document.body.appendChild(shot);

    var shotNav = $('#nav');
    var shotImg = $('img', shot);
    var shotText = $('p', shot);
    var shotCard = null, shotRaf = null, shotsReady = false;
    var sx = 0, sy = 0, sxTo = 0, syTo = 0;
    var shotSrc = function (card) { return './assets/imgs/previews/' + card.getAttribute('data-shot') + '.webp'; };

    var placeShot = function (cx, cy) {
      var w = shot.offsetWidth, h = shot.offsetHeight, gap = 24, edge = 12;
      var top = shotNav.offsetHeight + edge;
      var x = cx - w / 2;
      var y = cy - h - gap;
      if (y < top) y = cy + gap;
      if (y + h > window.innerHeight - edge) {
        // no room above or below: sit beside the mouse instead
        y = Math.max(top, window.innerHeight - edge - h);
        x = cx > window.innerWidth / 2 ? cx - w - gap : cx + gap;
      }
      sxTo = Math.max(edge, Math.min(x, root.clientWidth - w - edge));
      syTo = y;
    };
    var moveShot = function () {
      var k = reduceMotion ? 1 : 0.2;
      sx += (sxTo - sx) * k;
      sy += (syTo - sy) * k;
      shot.style.transform = 'translate3d(' + sx + 'px,' + sy + 'px,0)';
      shotRaf = (Math.abs(sxTo - sx) > 0.5 || Math.abs(syTo - sy) > 0.5) ? requestAnimationFrame(moveShot) : null;
    };
    var hideShot = function () {
      shotCard = null;
      shot.classList.remove('show');
    };
    var showShot = function (card) {
      var ar = arUi();
      var kind = card.getAttribute('data-shot-kind');
      shotCard = card;
      shotText.textContent = kind === 'api' ? (ar ? ar.shotApi : 'Concept screen, the project itself is an API')
        : (ar ? ar.shotSample : 'Illustrative screen with sample data');
      shotImg.src = shotSrc(card);
      shotImg.decode().then(function () {
        if (shotCard !== card) return;
        if (!shot.classList.contains('show')) { sx = sxTo; sy = syTo + (reduceMotion ? 0 : 16); }
        shot.classList.add('show');
        if (!shotRaf) shotRaf = requestAnimationFrame(moveShot);
      }, function () { });
    };

    $$('.project[data-shot]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        // keep the GitHub and live-site links in clear view
        if (e.target.closest('.proj-links a:not(.proj-more)')) { hideShot(); return; }
        placeShot(e.clientX, e.clientY);
        if (shotCard !== card) showShot(card);
        else if (!shotRaf && shot.classList.contains('show')) shotRaf = requestAnimationFrame(moveShot);
      });
      card.addEventListener('pointerleave', hideShot);
    });
    window.addEventListener('scroll', hideShot, { passive: true });

    // fetch the other screens once the visitor reaches the first card
    projectList.addEventListener('pointerenter', function () {
      if (shotsReady) return;
      shotsReady = true;
      $$('.project[data-shot]').forEach(function (card) { new Image().src = shotSrc(card); });
    });
  }

  /* ---------- Scroll: nav state, progress bar, timeline, active link ---------- */
  var nav = $('#nav');
  var progress = $('.scroll-progress');
  var toTop = $('#to-top');
  var timeline = $('#timeline');
  var tlFill = $('.timeline-fill');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    progress.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
    toTop.classList.toggle('show', y > window.innerHeight * 0.8);

    if (timeline && tlFill) {
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.6 - r.top) / r.height;
      tlFill.style.setProperty('--tp', Math.max(0, Math.min(1, p)).toFixed(3));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // Active nav link
  var linkMap = {};
  $$('#nav-links a').forEach(function (a) { linkMap[a.getAttribute('href').slice(1)] = a; });
  var sio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.remove('active'); });
        if (linkMap[en.target.id]) linkMap[en.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { sio.observe(s); });

  /* ---------- Copy email ---------- */
  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }
  var copyBtn = $('#copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var done = function () {
        var ar = root.getAttribute('lang') === 'ar' && window.I18N_AR;
        showToast(ar ? window.I18N_AR.ui.copied : 'Email copied to clipboard ✓');
        var icon = copyBtn.querySelector('i');
        icon.className = 'fa-solid fa-check';
        setTimeout(function () { icon.className = 'fa-regular fa-copy'; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { showToast(email); });
      } else {
        showToast(email);
      }
    });
  }

  /* ---------- Quick menu (Ctrl / Cmd + K) ---------- */
  var palette = $('#palette');
  var paletteBtn = $('#palette-open');
  var palInput = $('#palette-input');
  var palList = $('#palette-list');
  var palEmpty = $('#palette-empty');
  var palItems = [], palShown = [], palAt = 0;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd', paletteBtn).textContent = '⌘ K';

  function buildPalette() {
    var ar = arUi();
    var go = function (url) { return function () { window.open(url, '_blank', 'noopener'); }; };
    palItems = $$('#nav-links a').map(function (a) {
      return { icon: 'fa-solid fa-hashtag', label: a.textContent.trim(), alt: a.hash.slice(1), run: function () { a.click(); } };
    });
    function add(icon, en, arText, run) {
      palItems.push({ icon: icon, label: ar ? arText : en, alt: en, run: run });
    }
    var t = window.I18N_AR;
    $$('.proj-open').forEach(function (a) {
      add('fa-solid fa-diagram-project', a.textContent.trim(), a.textContent.trim(), function () { a.click(); });
    });
    add('fa-solid fa-file-arrow-down', 'Download CV', t.text['Download CV'], go($('.hero-ctas .btn-ghost').href));
    add('fa-regular fa-copy', 'Copy email', t.ui.copyEmail, function () { copyBtn.click(); });
    add('fa-brands fa-github', 'GitHub', 'GitHub', go('https://github.com/engakhattab'));
    add('fa-brands fa-linkedin-in', 'LinkedIn', 'LinkedIn', go('https://linkedin.com/in/eng-abdelrahman-khattab'));
    add('fa-solid fa-circle-half-stroke', 'Toggle light and dark theme', t.ui.toggleTheme, toggleTheme);
    add('fa-solid fa-language', 'عرض الموقع بالعربية', 'View the site in English', function () { langBtn.click(); });
  }
  function markOption() {
    $$('li', palList).forEach(function (li, k) {
      li.setAttribute('aria-selected', String(k === palAt));
      if (k === palAt) li.scrollIntoView({ block: 'nearest' });
    });
    if (palShown.length) palInput.setAttribute('aria-activedescendant', 'pal-' + palAt);
    else palInput.removeAttribute('aria-activedescendant');
  }
  function runOption(item) {
    palette.close();
    item.run();
  }
  function renderPalette() {
    var q = palInput.value.trim().toLowerCase();
    palShown = palItems.filter(function (it) { return (it.label + ' ' + it.alt).toLowerCase().indexOf(q) !== -1; });
    palAt = 0;
    palList.textContent = '';
    palShown.forEach(function (it, k) {
      var li = document.createElement('li');
      li.id = 'pal-' + k;
      li.setAttribute('role', 'option');
      var ic = document.createElement('i');
      ic.className = it.icon;
      ic.setAttribute('aria-hidden', 'true');
      li.appendChild(ic);
      li.appendChild(document.createTextNode(it.label));
      li.addEventListener('click', function () { runOption(it); });
      li.addEventListener('pointermove', function () { if (palAt !== k) { palAt = k; markOption(); } });
      palList.appendChild(li);
    });
    palEmpty.hidden = palShown.length > 0;
    palEmpty.textContent = palShown.length ? '' : (arUi() ? arUi().noResults : 'No results');
    markOption();
  }
  function openPalette() {
    var ar = arUi();
    palInput.placeholder = ar ? ar.search : 'Type a section or a command…';
    palInput.setAttribute('aria-label', palInput.placeholder);
    palInput.value = '';
    buildPalette();
    setMenu(false);
    palette.showModal();
    renderPalette();
    palInput.focus();
  }
  paletteBtn.addEventListener('click', openPalette);
  $('#palette-close').addEventListener('click', function () { palette.close(); });
  palette.addEventListener('click', function (e) { if (e.target === palette) palette.close(); });
  palInput.addEventListener('input', renderPalette);
  palInput.addEventListener('keydown', function (e) {
    if (e.isComposing) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && palShown.length) {
      e.preventDefault();
      palAt = (palAt + (e.key === 'ArrowDown' ? 1 : -1) + palShown.length) % palShown.length;
      markOption();
    } else if (e.key === 'Enter' && palShown[palAt]) {
      e.preventDefault();
      runOption(palShown[palAt]);
    }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK') {
      e.preventDefault();
      if (palette.open) palette.close(); else openPalette();
    }
  });

  /* ---------- Footer year ---------- */
  function setYear() {
    var yearEl = $('#year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }
  setYear();

  /* ---------- Language toggle (English <-> Arabic, RTL) ---------- */
  var AR = window.I18N_AR;
  var langBtn = $('#lang-toggle');
  // Elements translated as a whole (they contain inline markup); everything else is translated per text fragment.
  var RICH = 'h2, .eyebrow, .section-head .lead, .hero-sub, .award-pill > span:not(.medal), .tl-card li, .tl-sub, ' +
    '.feat p, .proj-body > p:not(.proj-kind), .stats li > span:not([data-count]), ' +
    '.contact .lead, .footer p, .fc-1 > span:not(.fc-icon), .fc-2 > span:not(.fc-icon)';
  // Never translated: tech names, code, animated text handled separately.
  var SKIP = 'script, style, [data-split], #typed, .marquee, .chips, code, .api-pills, .term-body, .fc-3, ' +
    '.orbit, .logo, .dots, .lang-btn, .msg, .email-link';
  var metaDesc = $('meta[name="description"]');
  var enMeta = { title: document.title, description: metaDesc ? metaDesc.getAttribute('content') : '' };
  var savedRich = [];
  var savedText = [];

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function has(obj, k) { return Object.prototype.hasOwnProperty.call(obj, k); }

  function toArabic() {
    var handled = [];
    $$(RICH).forEach(function (el) {
      handled.push(el);
      var k = norm(el.textContent);
      if (has(AR.rich, k)) {
        savedRich.push([el, el.innerHTML]);
        el.innerHTML = AR.rich[k];
      }
    });
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var k = norm(node.nodeValue);
      if (!k || !has(AR.text, k)) return;
      for (var p = node.parentElement; p; p = p.parentElement) {
        if (handled.indexOf(p) !== -1 || p.matches(SKIP)) return;
      }
      var lead = node.nodeValue.match(/^\s*/)[0];
      var trail = node.nodeValue.match(/\s*$/)[0];
      savedText.push([node, node.nodeValue]);
      node.nodeValue = lead + AR.text[k] + trail;
    });
  }

  function toEnglish() {
    savedText.forEach(function (s) { s[0].nodeValue = s[1]; });
    savedRich.forEach(function (s) { s[0].innerHTML = s[1]; });
    savedText = [];
    savedRich = [];
  }

  function setLang(lang, animateName) {
    if (!AR) return;
    var isAr = lang === 'ar';
    var current = savedRich.length || savedText.length ? 'ar' : 'en';
    if (current !== lang) {
      if (isAr) toArabic(); else toEnglish();
    }
    root.setAttribute('lang', isAr ? 'ar' : 'en');
    root.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    $$('a[href*="/work/"]').forEach(function (a) {
      a.setAttribute('href', (isAr ? '/ar' : '') + a.getAttribute('href').replace(/^\/ar/, ''));
    });
    document.title = isAr ? AR.meta.title : enMeta.title;
    if (metaDesc) metaDesc.setAttribute('content', isAr ? AR.meta.description : enMeta.description);

    // reveal anything that was just re-rendered
    $$('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
    });
    if (animateName !== false) renderName(isAr ? AR.name : nameEn, isAr);
    resetRoles(isAr ? AR.roles : rolesEn);
    fillDemo();
    $$('.tl-more').forEach(function (b) {
      var isOpen = b.getAttribute('aria-expanded') === 'true';
      $('span', b).textContent = isOpen ? (isAr ? AR.ui.showLess : 'Show less') : (isAr ? AR.ui.showMore : 'Show more');
    });

    langBtn.querySelector('.lang-label').textContent = isAr ? 'EN' : 'ع';
    langBtn.setAttribute('lang', isAr ? 'en' : 'ar');
    langBtn.setAttribute('aria-label', isAr ? AR.ui.langBtnLabel : 'عرض الموقع بالعربية');
    setYear();
    moveGlider($('.filter.active'));
    selectLayer(archStep);
    setMotion(root.classList.contains('motion-off'));
    paletteBtn.setAttribute('aria-label', isAr ? AR.ui.quickMenu : 'Open quick menu');
    projectList.scrollLeft = 0;
    updateCount();
    try { localStorage.setItem('lang', isAr ? 'ar' : 'en'); } catch (e) { }
  }

  if (langBtn && AR) {
    langBtn.addEventListener('click', function () {
      setLang(root.getAttribute('lang') === 'ar' ? 'en' : 'ar');
    });
    if (root.getAttribute('lang') === 'ar') setLang('ar');
  }
})();
