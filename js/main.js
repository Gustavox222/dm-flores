/* DM Flores · interface e animações
   GSAP + ScrollTrigger + SplitText: entrada do hero, pétalas caindo, revelação das fotos, título final.
   Motion: molas nos botões, botões magnéticos, menu, filtro do catálogo, troca das cores, prévia do cartão.
   Os dois momentos de rolagem (word-highlight e photo-chapters) vêm de assets/moments. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = doc.classList.contains('reduce');
  var M = window.Motion || null;
  var G = window.gsap || null;
  var ST = window.ScrollTrigger || null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var spring = function (k, d) { return { type: 'spring', stiffness: k, damping: d }; };
  var WA = 'https://wa.me/5512991998775?text=';

  if (G) {
    if (ST) G.registerPlugin(ST);
    if (window.SplitText) G.registerPlugin(window.SplitText);
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------ links de pedido por produto */
  $$('[data-produto]').forEach(function (a) {
    var msg = 'Olá, DM Flores! Vi no site ' + a.getAttribute('data-produto') + ' e quero encomendar. Podem me passar valores e prazo de entrega?';
    a.href = WA + encodeURIComponent(msg);
  });

  /* ------------------------------------------------------------ nav e menu */
  var nav = $('[data-nav]');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    var menuOpen = doc.classList.contains('menu-open');
    if (!menuOpen && y > window.innerHeight * 0.9 && y > lastY + 4) nav.classList.add('is-hidden');
    if (y < lastY - 4 || y < window.innerHeight * 0.9) nav.classList.remove('is-hidden');
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });

  var toggle = $('[data-menu-toggle]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr').textContent = open ? 'Fechar menu' : 'Abrir menu';
    doc.classList.toggle('menu-open', open);
    menu.hidden = !open;
    if (open) nav.classList.remove('is-hidden');
    if (open && M && !reduce) {
      M.animate(menu, { opacity: [0, 1] }, { duration: 0.25 });
      M.animate($$('nav a', menu), { opacity: [0, 1], x: [-28, 0] }, { delay: M.stagger(0.04), duration: 0.5, ease: [0.22, 0.8, 0.24, 1] });
    }
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1180 && !menu.hidden) setMenu(false); });

  if ('IntersectionObserver' in window) {
    var links = $$('.nav__links a');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'historia', 'buques', 'cestas', 'cores', 'ciencia', 'avaliacoes', 'cartao', 'visite', 'redes'].forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
  }

  /* ------------------------------------------------------------ vídeo do hero + pétalas */
  var video = $('[data-hero-video]');
  var vToggle = $('[data-video-toggle]');
  var userPaused = false;
  var petals = null; // controlador das pétalas, criado abaixo
  function setVideoBtn(playing) {
    vToggle.setAttribute('aria-pressed', String(!playing));
    vToggle.querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
    vToggle.querySelector('.sr').textContent = playing ? 'Pausar o vídeo e as pétalas' : 'Reproduzir o vídeo e as pétalas';
  }
  if (video) {
    // tela em pé (celular e tablet na vertical): versão vertical recortada, nítida e leve
    var portrait = window.matchMedia('(max-width: 900px) and (orientation: portrait)').matches;
    if (portrait) video.setAttribute('poster', video.getAttribute('data-poster-sm'));
    video.muted = true; video.defaultMuted = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
    video.src = portrait ? video.getAttribute('data-src-sm') : video.getAttribute('data-src-lg');
    var tryPlay = function () {
      if (userPaused || !video.paused) return;
      var p = video.play(); if (p && p.catch) p.catch(function () { setVideoBtn(false); });
    };
    tryPlay();
    video.addEventListener('loadeddata', tryPlay);
    // economia de energia do iPhone bloqueia o autoplay: tenta de novo no primeiro toque ou rolagem
    var kick = function () { tryPlay(); };
    ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) { window.addEventListener(ev, kick, { passive: true, once: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
    video.addEventListener('play', function () { setVideoBtn(true); });
    video.addEventListener('pause', function () { if (userPaused) setVideoBtn(false); });
    vToggle.addEventListener('click', function () {
      userPaused = !userPaused;
      if (userPaused) { video.pause(); if (petals) petals.pause(); setVideoBtn(false); }
      else { video.play(); if (petals) petals.play(); setVideoBtn(true); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (userPaused) return;
        if (en[0].isIntersecting) { tryPlay(); if (petals) petals.play(); } else { video.pause(); if (petals) petals.pause(); }
      }, { threshold: 0.05 }).observe(video);
    }
  }

  // pétalas de rosa caindo devagar sobre o vídeo
  var petalBox = $('[data-petals]');
  if (petalBox && G && !reduce) {
    var shapes = [
      'M12 1C6 5 2 11 3.5 17.5 5 23 12 29 12 29s7-6 8.5-11.5C22 11 18 5 12 1z',
      'M12 2C5 6 1.5 13 4 19c2 4.6 8 9 8 9s6-4.4 8-9c2.5-6-1-13-8-17z',
      'M11 1.5C4 8 3 15 5.5 21 7.4 25.4 11 28.5 13 28.5c3 0 7.5-5 8-11C21.6 10.5 17 4.5 11 1.5z'
    ];
    var fills = [['#ff8fbf', '#d4126f'], ['#ffc2dc', '#f05b9b'], ['#e0306f', '#8c0b3f'], ['#ffd9e8', '#ff7fb0']];
    var n = window.innerWidth < 700 ? 10 : 18;
    var tl = G.timeline({ paused: true });
    for (var i = 0; i < n; i++) {
      var el = document.createElement('span');
      el.className = 'petal';
      var f = fills[i % fills.length], s = shapes[i % shapes.length], gid = 'pg' + i;
      el.innerHTML = '<svg viewBox="0 0 24 30"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + f[0] + '"/><stop offset="1" stop-color="' + f[1] + '"/></linearGradient></defs><path d="' + s + '" fill="url(#' + gid + ')" opacity=".92"/></svg>';
      el.style.setProperty('--w', (14 + Math.random() * 18).toFixed(0) + 'px');
      petalBox.appendChild(el);
      var W = petalBox.clientWidth || window.innerWidth, H = petalBox.clientHeight || window.innerHeight;
      var x0 = Math.random() * W, dur = 9 + Math.random() * 9;
      var fall = G.timeline({ repeat: -1, delay: -Math.random() * dur });
      fall.fromTo(el, { x: x0, y: -60, rotation: Math.random() * 360, opacity: 0 },
        { y: H + 60, x: x0 + (Math.random() * 260 - 80), rotation: '+=' + (180 + Math.random() * 360), duration: dur, ease: 'none' }, 0)
        .to(el, { opacity: 0.95, duration: 1.2, ease: 'sine.out' }, 0)
        .to(el, { opacity: 0, duration: 1.4, ease: 'sine.in' }, dur - 1.4);
      var sway = G.to(el.firstChild, { x: 22 + Math.random() * 30, rotationY: 160, duration: 1.8 + Math.random() * 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      tl.add(fall, 0).add(sway, 0);
    }
    tl.play();
    petals = tl;
  }

  /* ------------------------------------------------------------ entrada do hero */
  function heroEnter() {
    doc.classList.add('ready');
    if (!G || reduce) return;
    var title = $('[data-hero-title]');
    var tl = G.timeline({ defaults: { ease: 'power4.out' } });
    tl.fromTo('[data-hero-media]', { scale: 1.12, opacity: 0.25 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power2.out', clearProps: 'opacity' }, 0);
    if (window.SplitText) {
      var split = new window.SplitText(title, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });
      tl.set(title, { opacity: 1 }, 0.2)
        .from(split.words, { yPercent: 115, rotate: 3, duration: 1.15, stagger: 0.05, onComplete: function () { split.revert(); } }, 0.25);
    } else {
      tl.fromTo(title, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, 0.25);
    }
    tl.fromTo('[data-hero-eyebrow]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8 }, 0.15)
      .fromTo('[data-hero-lead]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0.8)
      .fromTo('[data-hero-actions] > *', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.95)
      .fromTo('[data-hero-facts] li', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 1.1);
  }
  if (document.fonts && document.fonts.ready) {
    var done = false;
    document.fonts.ready.then(function () { if (!done) { done = true; heroEnter(); } });
    setTimeout(function () { if (!done) { done = true; heroEnter(); } }, 1200);
  } else heroEnter();

  /* ------------------------------------------------------------ contador da nota */
  var fmt = function (n, d) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  if ('IntersectionObserver' in window && G && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseFloat(el.getAttribute('data-count')), d = parseInt(el.getAttribute('data-decimals') || '0', 10), o = { v: 0 };
        G.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(o.v, d); } });
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { cio.observe(el); });
  }

  /* ------------------------------------------------------------ filtro do catálogo */
  var filter = $('[data-filter]'), cards = $$('[data-catalog] .card');
  if (filter) {
    $$('.chip', filter).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        $$('.chip', filter).forEach(function (c) { var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
        var shown = [];
        cards.forEach(function (c) {
          var on = f === 'todos' || c.getAttribute('data-cat') === f;
          c.hidden = !on; if (on) shown.push(c);
        });
        if (M && !reduce) M.animate(shown, { opacity: [0, 1], y: [18, 0], scale: [0.97, 1] }, { delay: M.stagger(0.05), duration: 0.5, ease: [0.22, 1, 0.36, 1] });
        if (ST) ST.refresh();
      });
    });
  }

  /* ------------------------------------------------------------ linguagem das cores (abas) */
  var cores = $('[data-cores]');
  if (cores) {
    var tabs = $$('[role="tab"]', cores);
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t, p = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; x.classList.toggle('is-on', on);
        p.hidden = !on;
        if (on && M && !reduce) {
          M.animate($('.cor__pic img', p), { scale: [1.08, 1], opacity: [0.2, 1] }, { duration: 0.8, ease: [0.22, 1, 0.36, 1] });
          M.animate($$('.cor__txt > *', p), { opacity: [0, 1], y: [14, 0] }, { delay: M.stagger(0.06), duration: 0.5, ease: [0.22, 1, 0.36, 1] });
        }
      });
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % tabs.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') j = 0; if (k === 'End') j = tabs.length - 1;
        if (j > -1) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    // pré-carrega as outras fotos quando a seção se aproxima
    if (ST) ST.create({ trigger: cores, start: 'top 160%', once: true, onEnter: function () { $$('.cor__pic img', cores).forEach(function (im) { im.loading = 'eager'; }); } });
  }

  /* ------------------------------------------------------------ cartão: prévia ao vivo + pedido no WhatsApp */
  var form = $('[data-order]');
  if (form) {
    var P = function (k) { return $('[data-p="' + k + '"]'); };
    var defaults = { para: 'Ana', msg: 'Feliz aniversário de namoro! Escolheria você de novo, todos os dias.', de: 'Pedro' };
    var left = $('[data-left]', form), bairro = $('[data-bairro]', form), dateIn = form.elements.data;
    var today = (function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
    dateIn.min = today;
    var bump = function (el) { if (M && !reduce) M.animate(el, { opacity: [0.35, 1] }, { duration: 0.35 }); };
    var sync = function (e) {
      var v = function (k) { return (form.elements[k].value || '').trim(); };
      ['para', 'msg', 'de'].forEach(function (k) { var t = v(k) || defaults[k]; if (P(k).textContent !== t) { P(k).textContent = t; if (e && e.target.name === k) bump(P(k)); } });
      P('flor').textContent = v('flor'); P('ocasiao').textContent = v('ocasiao');
      var rest = 220 - form.elements.msg.value.length;
      left.textContent = rest + (rest === 1 ? ' letra' : ' letras');
      var entrega = form.elements.modo.value === 'Entrega';
      bairro.hidden = !entrega;
    };
    form.addEventListener('input', sync);
    form.addEventListener('change', sync);
    sync();
    var showErr = function (k, on) {
      var e = $('[data-err="' + k + '"]', form); e.hidden = !on;
      form.elements[k].closest('.field').classList.toggle('is-bad', on);
      form.elements[k].setAttribute('aria-invalid', String(on));
    };
    ['para', 'msg', 'data'].forEach(function (k) { form.elements[k].addEventListener('input', function () { showErr(k, false); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (k) { return (form.elements[k].value || '').trim(); };
      var bad = [];
      if (!v('para')) bad.push('para');
      if (!v('msg')) bad.push('msg');
      if (!v('data') || v('data') < today) bad.push('data');
      ['para', 'msg', 'data'].forEach(function (k) { showErr(k, bad.indexOf(k) > -1); });
      if (bad.length) { form.elements[bad[0]].focus(); return; }
      var d = v('data').split('-'), dataBR = d[2] + '/' + d[1] + '/' + d[0];
      var modo = form.elements.modo.value;
      var msg = 'Olá, DM Flores! Quero fazer um pedido pelo site:\n' +
        '• Flores: ' + v('flor') + '\n' +
        '• Ocasião: ' + v('ocasiao') + '\n' +
        '• ' + modo + (modo === 'Entrega' && v('bairro') ? ' no bairro ' + v('bairro') : '') + ', para ' + dataBR + '\n' +
        '• Para: ' + v('para') + '\n' +
        '• Cartão: "' + v('msg') + '"' + (v('de') ? ' (assinado: ' + v('de') + ')' : '') + '\n' +
        'Podem me passar valores e confirmar a disponibilidade?';
      var ok = $('[data-ok]', form);
      ok.hidden = false;
      ok.textContent = 'Abrimos o WhatsApp da DM Flores com o seu pedido. Se não abriu, toque de novo no botão.';
      window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* ------------------------------------------------------------ horário: aberto agora */
  var statusEl = $('[data-status]');
  if (statusEl) {
    var HRS = { 0: null, 1: [540, 1110], 2: [540, 1140], 3: [540, 1110], 4: [540, 1110], 5: [540, 1110], 6: [540, 900] };
    var hm = function (m) { var h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };
    var dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    var nowSP = function () {
      try {
        var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
        var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
        return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
      } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
    };
    var nextOpen = function (d) { for (var k = 1; k <= 7; k++) { var nd = (d + k) % 7; if (HRS[nd]) return { k: k, d: nd }; } return null; };
    var upd = function () {
      var n = nowSP(), h = HRS[n.d], txt = $('[data-status-text]', statusEl);
      $$('[data-hours] tr').forEach(function (tr) { tr.classList.toggle('is-today', parseInt(tr.getAttribute('data-day'), 10) === n.d); });
      statusEl.classList.remove('is-open', 'is-closed');
      if (h && n.m >= h[0] && n.m < h[1]) { statusEl.classList.add('is-open'); txt.textContent = 'Aberto agora · fecha às ' + hm(h[1]); return; }
      statusEl.classList.add('is-closed');
      if (h && n.m < h[0]) { txt.textContent = 'Fechado agora · abre hoje às ' + hm(h[0]); return; }
      var no = nextOpen(n.d);
      txt.textContent = 'Fechado agora · abre ' + (no.k === 1 ? 'amanhã' : dias[no.d]) + ' às ' + hm(HRS[no.d][0]);
    };
    upd(); setInterval(upd, 60000);
  }

  /* ------------------------------------------------------------ luz que segue o cursor nos cards */
  if (fine) {
    $$('[data-spot]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ------------------------------------------------------------ botões magnéticos e pressão (Motion) */
  if (M && fine && !reduce) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        M.animate(el, { x: (e.clientX - (r.left + r.width / 2)) * 0.2, y: (e.clientY - (r.top + r.height / 2)) * 0.28 - 2 }, spring(260, 18));
      });
      el.addEventListener('pointerleave', function () { M.animate(el, { x: 0, y: 0 }, spring(320, 16)); });
    });
  }
  if (M && M.press && !reduce) {
    M.press('.btn, .chip, .sw, .foot__social a, .actionbar a', function (el) {
      M.animate(el, { scale: 0.96 }, spring(600, 30));
      return function () { M.animate(el, { scale: 1 }, spring(500, 16)); };
    });
  }

  /* ------------------------------------------------------------ título final */
  var closeT = $('[data-close-title]');
  if (closeT && G && ST && window.SplitText && !reduce) {
    var cs = new window.SplitText(closeT, { type: 'lines,words', mask: 'lines' });
    G.from(cs.words, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.04, onComplete: function () { cs.revert(); }, scrollTrigger: { trigger: closeT, start: 'top 82%', once: true } });
  }

  /* ------------------------------------------------------------ ciência no celular: a foto termina onde o texto começa */
  // o painel do capítulo é criado pelo momento photo-chapters; mede a altura dele e passa para o CSS (--ph)
  var sci = document.getElementById('ciencia');
  if (sci && 'ResizeObserver' in window) {
    var tries = 0;
    var hook = setInterval(function () {
      var panel = sci.querySelector('.mo-ph__panel'), stage = sci.querySelector('.mo-ph__stage');
      if (panel && stage) {
        clearInterval(hook);
        new ResizeObserver(function () { stage.style.setProperty('--ph', Math.ceil(panel.getBoundingClientRect().height) + 'px'); }).observe(panel);
      } else if (++tries > 60) clearInterval(hook);
    }, 100);
  }

  window.addEventListener('load', function () { if (ST) ST.refresh(); });
})();
