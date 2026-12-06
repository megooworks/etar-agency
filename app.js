/* Motion layer: scroll progress, word-by-word manifesto, reveals, reel autoplay. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- scroll progress ---- */
  var bar = document.getElementById('progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    parallax();
    lightWords();
  }

  /* ---- hero ring parallax ---- */
  var rings = [].slice.call(document.querySelectorAll('[data-parallax]'));
  function parallax() {
    if (reduce) return;
    var y = window.pageYOffset || 0;
    rings.forEach(function (el) {
      var k = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.transform = 'translateY(-50%) translate3d(0,' + (y * k).toFixed(1) + 'px,0) rotate(' + (y * 0.02).toFixed(2) + 'deg)';
    });
  }

  /* ---- manifesto: words light up as the block crosses the viewport ---- */
  var manifesto = document.getElementById('manifesto');
  var words = [];
  if (manifesto) {
    var parts = manifesto.textContent.trim().split(/\s+/);
    manifesto.textContent = '';
    parts.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'wd' + (i >= parts.length - 3 ? ' hot' : '');
      s.textContent = w;
      manifesto.appendChild(s);
      manifesto.appendChild(document.createTextNode(' '));
      words.push(s);
    });
  }
  function lightWords() {
    if (!words.length) return;
    var r = manifesto.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    // 0 when block bottom enters, 1 when block top reaches 35% of viewport
    var span = vh * 0.75;
    var t = (vh - r.top) / span;
    t = Math.max(0, Math.min(1, t));
    var n = Math.round(t * words.length);
    words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
  }

  /* ---- reveal on enter ---- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }) : null;

  [].slice.call(document.querySelectorAll('.rv')).forEach(function (el) {
    if (io) io.observe(el); else el.classList.add('in');
  });

  var steps = document.getElementById('steps');
  if (steps && io) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { steps.classList.add('in'); io2.disconnect(); } });
    }, { threshold: 0.3 });
    io2.observe(steps);
  } else if (steps) { steps.classList.add('in'); }

  /* ---- reels: play only what is on screen ---- */
  var vids = [].slice.call(document.querySelectorAll('.reel video'));
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
