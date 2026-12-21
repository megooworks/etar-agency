// ETAR studio site - interactions
// No framework. Everything is progressive enhancement over the static HTML.

(function () {
  'use strict';

  // ---------- reveal on scroll ----------
  var reveal = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, {threshold: 0.15});
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- sector filter ----------
  var filters = document.querySelectorAll('.studio-filters button');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.etar-work-card'));

  function cardSector(card) {
    var el = card.querySelector('.etar-cover-sector');
    return el ? el.textContent.trim() : '';
  }

  filters.forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') === 'true' ? 'true' : 'false');
    btn.addEventListener('click', function () {
      var wanted = btn.textContent.trim();
      var all = btn === filters[0];
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      cards.forEach(function (card) {
        var show = all || cardSector(card) === wanted;
        card.hidden = !show;
      });
    });
  });

  // ---------- reel dialog ----------
  var dialog = document.querySelector('.etar-reel-dialog');
  if (dialog && cards.length) {
    var titleEl = dialog.querySelector('#etar-player-title');
    var headSub = dialog.querySelector('.etar-reel-head p');
    var video = dialog.querySelector('.etar-reel-stage video');
    var counter = dialog.querySelector('.etar-reel-nav span');
    var prevBtn = dialog.querySelectorAll('.etar-reel-nav button')[0];
    var nextBtn = dialog.querySelectorAll('.etar-reel-nav button')[1];
    var closeBtn = dialog.querySelector('.etar-reel-close');
    var caseIdea = dialog.querySelector('.etar-reel-case p');
    var current = 0;

    function pad(n) { return String(n + 1).padStart(2, '0'); }

    function show(index) {
      current = (index + cards.length) % cards.length;
      var card = cards[current];
      var sector = cardSector(card);
      var campaign = card.querySelector('h3') ? card.querySelector('h3').textContent.trim() : '';
      var service = card.querySelector('.etar-work-service');
      var idea = card.querySelector('.studio-case dd');
      var cover = card.querySelector('.etar-cover');

      if (titleEl) titleEl.textContent = sector;
      if (headSub) headSub.textContent = campaign;
      if (counter) counter.textContent = pad(current) + ' / ' + String(cards.length).padStart(2, '0');
      if (caseIdea && idea) caseIdea.textContent = idea.textContent.trim();
      if (video && cover) {
        video.src = cover.getAttribute('data-video') || '';
        video.load();
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      }
      var services = dialog.querySelectorAll('.etar-reel-case p');
      if (services.length > 1 && service) services[1].textContent = service.textContent.trim();
    }

    cards.forEach(function (card, i) {
      var cover = card.querySelector('.etar-cover');
      if (!cover) return;
      cover.addEventListener('click', function () {
        show(i);
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });
    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (video) { video.pause(); video.removeAttribute('src'); }
      dialog.close ? dialog.close() : dialog.removeAttribute('open');
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) {
        if (video) { video.pause(); video.removeAttribute('src'); }
        dialog.close ? dialog.close() : dialog.removeAttribute('open');
      }
    });
  }

  // ---------- contact form -> whatsapp draft ----------
  // Same behaviour as the live site: every field is required, and the draft is
  // six "Label: value" lines in the order the live form used.
  var form = document.querySelector('#ad-form');
  if (form) {
    var submit = form.querySelector('button.btn');
    var isEN = (document.documentElement.lang || '').indexOf('en') === 0;
    var LABELS = isEN
      ? ['Request type', 'Reels', 'Industry', 'Name', 'WhatsApp number', 'Project details']
      : ['نوع الطلب', 'عدد الريلز', 'القطاع', 'الاسم', 'رقم واتساب', 'تفاصيل المشروع'];

    if (submit) {
      submit.addEventListener('click', function () {
        var sels = form.querySelectorAll('select');
        var inputs = form.querySelectorAll('input');
        var area = form.querySelector('textarea');
        if (sels.length < 3 || inputs.length < 2 || !area) return;

        function chosen(sel) {
          var opt = sel.options[sel.selectedIndex];
          return opt && opt.value ? opt.textContent.trim() : '';
        }

        var values = [
          chosen(sels[0]),          // client type
          chosen(sels[2]),          // number of reels
          chosen(sels[1]),          // industry
          (inputs[0].value || '').trim(),
          (inputs[1].value || '').trim(),
          (area.value || '').trim()
        ];

        if (values.some(function (v) { return !v; })) {
          var first = values.indexOf('') >= 0 ? values.indexOf('') : 0;
          var target = [sels[0], sels[2], sels[1], inputs[0], inputs[1], area][first];
          if (target) target.focus();
          return;
        }

        var lines = values.map(function (v, i) { return LABELS[i] + ': ' + v; });
        var url = 'https://wa.me/201022000707?text=' + encodeURIComponent(lines.join('\n'));
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }
})();
