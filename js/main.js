/* USKA — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var header = $('#header'), prog = $('#progress'), toTop = $('#toTop'), heroBg = $('#heroBg'), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 10);
    prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    if (heroBg && !reduce && y < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (y * 0.2).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var page = document.body.getAttribute('data-page');
  $$('[data-spy]').forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-spy') === page); });
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('is-open'); burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  burger.addEventListener('click', function () { var o = nav.classList.toggle('is-open'); burger.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : ''; });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1000) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* hero slider with captions */
  var slides = $$('.hero__slide'), dotsWrap = $('#heroDots'), cap = $('#heroCap'), cur = 0, timer;
  if (slides.length > 1 && dotsWrap) {
    var dots = slides.map(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'hero__dot'; b.setAttribute('aria-label', 'Slide ' + (i + 1)); b.addEventListener('click', function () { go(i); }); dotsWrap.appendChild(b); return b; });
    var go = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) { d.classList.remove('is-active'); if (k === cur) { void d.offsetWidth; d.classList.add('is-active'); } });
      if (cap) { var t = slides[cur].getAttribute('data-cap'); cap.classList.remove('is-on'); if (t) setTimeout(function () { cap.textContent = t; cap.classList.add('is-on'); }, 350); }
      clearTimeout(timer); if (!reduce) timer = setTimeout(function () { go(cur + 1); }, 6500);
    };
    go(0);
  }

  /* modal: image + YouTube */
  var lb = $('#lightbox'), host = $('#lightboxBody');
  function openModal(html) { host.innerHTML = html; if (lb.showModal) lb.showModal(); }
  lb.addEventListener('close', function () { host.innerHTML = ''; });
  document.addEventListener('click', function (e) {
    var img = e.target.closest('img[data-zoom]');
    if (img) { openModal('<img src="' + (img.currentSrc || img.src) + '" alt="">'); return; }
    var v = e.target.closest('[data-yt]');
    if (v) { openModal('<iframe src="https://www.youtube.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe>'); return; }
    if (e.target === lb || e.target.closest('[data-close]')) lb.close();
  });

  /* contact form -> WhatsApp */
  var form = $('#contactForm');
  if (form) {
    var st = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { st.textContent = ''; return; }
      var v = function (n) { return form.elements[n] ? form.elements[n].value.trim() : ''; };
      var msg = 'Name: ' + v('name') + '\nMobile: ' + v('phone') + '\nEmail: ' + v('email') + '\n\n' + v('comment');
      window.location.href = 'mailto:united@uska.in?subject=' + encodeURIComponent('Enquiry from website') + '&body=' + encodeURIComponent(msg);
      st.textContent = 'Opening your email app…';
    });
  }

  /* branch filter */
  var fl = $$('[data-filter]');
  fl.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      fl.forEach(function (x) { x.classList.toggle('is-active', x === b); });
      $$('.branch').forEach(function (c) { c.hidden = !(f === 'all' || c.getAttribute('data-area') === f); });
    });
  });
})();
