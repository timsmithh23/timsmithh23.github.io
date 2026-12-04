// Autoplay clips only while they are on screen, and the Demo Day slide viewer
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    // light / dark toggle
    var root = document.documentElement;
    var btn = document.querySelector('.theme-btn');
    var word = document.querySelector('.theme-word');
    function label() { if (word) word.textContent = root.getAttribute('data-theme') === 'dark' ? '\u2600\uFE0F Light' : '\uD83C\uDF19 Dark'; }
    label();
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      label();
    });

    // menu starts closed on phones
    var box = document.querySelector('.side-box');
    if (box && window.matchMedia('(max-width: 900px)').matches) box.removeAttribute('open');

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var clips = document.querySelectorAll('video[data-autoplay]');
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.play().catch(function () {}); }
          else { e.target.pause(); }
        });
      }, { threshold: 0.35 });
      clips.forEach(function (v) { io.observe(v); });
    } else {
      clips.forEach(function (v) { v.controls = true; });
    }

    // full screen for the simulators (real full screen where the browser allows it, otherwise fill the window)
    document.querySelectorAll('[data-fs]').forEach(function (b) {
      var box = b.closest('[data-fs-root]'); if (!box) return;
      function label(on) { b.innerHTML = on ? '\u2715 Exit full screen' : '\u26F6 Full screen'; }
      function set(on) { box.classList.toggle('is-fs', on); document.documentElement.classList.toggle('fs-lock', on && !document.fullscreenElement); label(on); }
      b.addEventListener('click', function () {
        var on = box.classList.contains('is-fs');
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (on) { set(false); return; }
        if (box.requestFullscreen) box.requestFullscreen().then(function () { set(true); }, function () { set(true); });
        else set(true);
      });
      document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && box.classList.contains('is-fs')) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-fs') && !document.fullscreenElement) set(false); });
    });

    document.querySelectorAll('[data-deck]').forEach(function (deck) {
      var slides = deck.querySelectorAll('.deck-slide');
      var count = deck.querySelector('[data-count]');
      var tabs = Array.prototype.slice.call(deck.querySelectorAll('[data-tab]'));
      var i = 0;
      function show(n) {
        var old = slides[i].querySelector('video');
        if (old) old.pause();
        slides[i].classList.remove('on');
        i = (n + slides.length) % slides.length;
        slides[i].classList.add('on');
        count.textContent = i + 1;
        tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
        var v = slides[i].querySelector('video');
        if (v) { if (reduce) v.controls = true; else v.play().catch(function () {}); }
      }
      deck.querySelector('[data-prev]').addEventListener('click', function () { show(i - 1); });
      deck.querySelector('[data-next]').addEventListener('click', function () { show(i + 1); });
      deck.querySelector('.deck-stage').addEventListener('click', function () { show(i + 1); });
      tabs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
      deck.tabIndex = 0;
      deck.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { show(i + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { show(i - 1); e.preventDefault(); }
      });
      var x0 = null;
      deck.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      deck.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
        x0 = null;
      });
    });
  });
})();
