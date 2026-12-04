// Autoplay clips only while they are on screen, and the Demo Day slide viewer
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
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

    document.querySelectorAll('[data-deck]').forEach(function (deck) {
      var slides = deck.querySelectorAll('.deck-slide');
      var count = deck.querySelector('[data-count]');
      var i = 0;
      function show(n) {
        var old = slides[i].querySelector('video');
        if (old) old.pause();
        slides[i].classList.remove('on');
        i = (n + slides.length) % slides.length;
        slides[i].classList.add('on');
        count.textContent = i + 1;
        var v = slides[i].querySelector('video');
        if (v) { if (reduce) v.controls = true; else v.play().catch(function () {}); }
      }
      deck.querySelector('[data-prev]').addEventListener('click', function () { show(i - 1); });
      deck.querySelector('[data-next]').addEventListener('click', function () { show(i + 1); });
      deck.querySelector('.deck-stage').addEventListener('click', function () { show(i + 1); });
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
