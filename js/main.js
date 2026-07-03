/* United Fashion & Retail — shared interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Preloader ---- */
  window.addEventListener('load', function () {
    document.body.classList.add('is-loaded');
  });
  setTimeout(function () { document.body.classList.add('is-loaded'); }, 2200);

  /* ---- Sticky header + back-to-top (combined scroll handler) ---- */
  var header = document.querySelector('.site-header');
  var backToTop = document.querySelector('.back-to-top');
  if (header || backToTop) {
    var onScroll = function () {
      var y = window.scrollY;
      if (header) {
        if (y > 40) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
      }
      if (backToTop) {
        if (y > 700) backToTop.classList.add('is-visible');
        else backToTop.classList.remove('is-visible');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---- Subtle parallax on hero background art ---- */
  var heroArt = document.querySelector('.hero__bg .ph');
  if (heroArt && !reduceMotion) {
    var parallaxTick = function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        heroArt.style.transform = 'translateY(' + (y * 0.18) + 'px)';
      }
    };
    window.addEventListener('scroll', parallaxTick, { passive: true });
  }

  /* ---- Page transition on internal navigation ---- */
  document.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href]');
    if (!link || link.target === '_blank') return;
    var href = link.getAttribute('href');
    if (!href || href.indexOf('.html') === -1) return;
    if (reduceMotion) return;
    e.preventDefault();
    document.body.classList.add('is-transitioning');
    setTimeout(function () { window.location.href = href; }, 260);
  });

  /* ---- Mobile nav drawer ---- */
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.querySelector('.nav-drawer');
  var drawerClose = document.querySelector('.nav-drawer__close');
  function openDrawer() {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (toggle && drawer) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Animated stat counters ---- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = el.getAttribute('data-decimals') ? parseInt(el.getAttribute('data-decimals'), 10) : 0;
    var dur = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    if (reduceMotion) { el.textContent = target.toFixed(decimals) + suffix; return; }
    requestAnimationFrame(step);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---- Accordion ---- */
  document.querySelectorAll('.accordion').forEach(function (accordion) {
    var items = accordion.querySelectorAll('.accordion__item');
    items.forEach(function (item) {
      var trigger = item.querySelector('.accordion__trigger');
      var panel = item.querySelector('.accordion__panel');
      trigger.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        items.forEach(function (other) {
          other.classList.remove('is-open');
          other.querySelector('.accordion__panel').style.maxHeight = null;
          other.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          panel.style.maxHeight = panel.scrollHeight + 'px';
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });

  /* ---- Tabs ---- */
  document.querySelectorAll('.tabs').forEach(function (tabs) {
    var buttons = tabs.querySelectorAll('.tabs__tab');
    var panels = tabs.querySelectorAll('.tabs__panel');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tab');
        buttons.forEach(function (b) { b.classList.remove('is-active'); });
        panels.forEach(function (p) { p.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var panel = tabs.querySelector('.tabs__panel[data-panel="' + target + '"]');
        if (panel) panel.classList.add('is-active');
      });
    });
  });

  /* ---- Particle / network canvas (AI pages) ---- */
  document.querySelectorAll('.particle-canvas').forEach(function (canvas) {
    var ctx = canvas.getContext('2d');
    var w, h, nodes;
    var count = window.innerWidth < 700 ? 34 : 70;

    function resize() {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
    }
    function init() {
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
          vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
          r: (Math.random() * 1.6 + 0.8) * devicePixelRatio
        });
      }
    }
    function tick() {
      ctx.clearRect(0, 0, w, h);
      var maxDist = 150 * devicePixelRatio;
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x, dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            ctx.strokeStyle = 'rgba(26,115,232,' + (0.16 * (1 - dist / maxDist)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }
      for (var k = 0; k < nodes.length; k++) {
        var p = nodes[k];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = k % 5 === 0 ? 'rgba(22,163,74,0.85)' : 'rgba(127,196,255,0.75)';
        ctx.fill();
      }
      if (!reduceMotion) requestAnimationFrame(tick);
    }
    resize();
    init();
    tick();
    window.addEventListener('resize', function () { resize(); init(); });
  });

  /* ---- Corporate video modal ---- */
  var videoModal = document.querySelector('.video-modal');
  if (videoModal) {
    var videoModalClose = videoModal.querySelector('.video-modal__close');
    var videoEl = videoModal.querySelector('video');
    function openVideoModal() {
      videoModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (videoEl && videoEl.querySelector('source[src]')) videoEl.play();
    }
    function closeVideoModal() {
      videoModal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (videoEl) videoEl.pause();
    }
    document.querySelectorAll('[data-video-trigger]').forEach(function (btn) {
      btn.addEventListener('click', openVideoModal);
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideoModal(); }
      });
    });
    if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', function (e) {
      if (e.target === videoModal) closeVideoModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && videoModal.classList.contains('is-open')) closeVideoModal();
    });
  }

  /* ---- Smart enquiry / contact form (no backend — front-end only demo) ---- */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('.form__success');
      if (note) {
        note.hidden = false;
        note.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }
      form.reset();
    });
  });

  /* ---- Current year in footer ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
