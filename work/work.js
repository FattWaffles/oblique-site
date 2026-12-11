/* Work pages (2026-11-30): forms send in place to Formspree; videos are silent loops with a visible pause button, held still under prefers-reduced-motion. */
(function () {
  'use strict';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Logo loop (2026-12-02): no autoplay and preload none, so its 448 KB waits for the page's load event instead of competing with the
     first screen on a phone. The poster is the same logo until it starts; under reduced motion it stays the poster. */
  var logo = document.querySelector('.logo-loop');
  if (logo && !still) {
    var startLogo = function () { var p = logo.play(); if (p && p.catch) p.catch(function () {}); };
    if (document.readyState === 'complete') startLogo(); else window.addEventListener('load', startLogo);
  }

  /* Films below the first screen (2026-12-02) keep their poster in data-poster; it loads as the film comes within 600 px of the screen. */
  var poster = function (v) { var p = v.getAttribute('data-poster'); if (p && !v.getAttribute('poster')) v.setAttribute('poster', p); };
  var later = Array.prototype.slice.call(document.querySelectorAll('video[data-poster]'));
  if (!('IntersectionObserver' in window)) later.forEach(poster);
  else {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { poster(e.target); near.unobserve(e.target); } });
    }, { rootMargin: '600px 0px' });
    later.forEach(function (v) { near.observe(v); });
  }

  /* Partner cards on the Partnerships index (2026-11-30), as on the home page: each film loads only when its card comes on screen, loops muted there
     and pauses off screen; under reduced motion the poster stands still. */
  if (!still) {
    var films = Array.prototype.slice.call(document.querySelectorAll('video.partner-video'));
    var playFilm = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (!('IntersectionObserver' in window)) films.forEach(playFilm);
    else {
      var fio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) playFilm(e.target); else e.target.pause(); });
      }, { threshold: 0.25 });
      films.forEach(function (v) { fio.observe(v); });
    }
  }

  document.querySelectorAll('video.loop').forEach(function (v) {
    var btn = v.parentNode.querySelector('.vid-toggle');
    var label = function () { if (btn) btn.firstChild.textContent = v.paused ? 'Play' : 'Pause'; };
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (v.dataset.user === 'paused') return;
          if (e.isIntersecting) { poster(v); var p = v.play(); if (p && p.catch) p.catch(label); } else v.pause();
        });
      }, { threshold: 0.25 }).observe(v);
    }
    v.addEventListener('play', label); v.addEventListener('pause', label);
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if (v.paused) { v.dataset.user = ''; poster(v); v.play(); } else { v.dataset.user = 'paused'; v.pause(); }
      });
    }
    label();
  });

  /* Unfinished parts (2026-12-07, as on the home page): built hidden with data-draft, so the live site never shows them; on this computer
     (localhost, 127.0.0.1, a file) or with ?drafts in the address they show, outlined, with what they need. */
  var host = location.hostname;
  if (location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || /[?&]drafts\b/.test(location.search)) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-draft][hidden]'), function (el) { el.hidden = false; el.classList.add('is-draft'); });
  }

  /* Articles (2026-12-07). The category filter works without this script (radio buttons and CSS); here it gains a spoken count and an
     address per category (/articles/#ux-research), which the category links on article pages use. */
  var filter = document.querySelector('.filter');
  if (filter) {
    var status = document.getElementById('filter-status');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.articles-list .article-card'));
    var tell = function (input, speak) {
      var all = input.value === 'all';
      var n = cards.filter(function (c) { return all || c.getAttribute('data-cat') === input.value; }).length;
      var name = input.parentNode.textContent.replace(/\s*\d+\s*$/, '').trim();
      if (speak && status) status.textContent = all ? 'Showing all ' + n + ' articles' : 'Showing ' + n + (n === 1 ? ' article' : ' articles') + ' in ' + name;
      if (window.history && history.replaceState) history.replaceState(null, '', all ? location.pathname + location.search : '#' + input.value);
    };
    filter.addEventListener('change', function (e) { if (e.target && e.target.name === 'category') tell(e.target, true); });
    var wanted = location.hash ? document.getElementById('f-' + location.hash.slice(1)) : null;
    if (wanted && wanted.name === 'category') wanted.checked = true;
  }

  /* Tables: a table wider than its box scrolls sideways inside it. Only then does the box become a named region that takes keyboard
     focus, so the arrow keys can scroll it; a table that fits adds no stop to the tab order. */
  var wraps = Array.prototype.slice.call(document.querySelectorAll('.table-wrap'));
  var fitTables = function () {
    wraps.forEach(function (w) {
      if (w.scrollWidth > w.clientWidth + 1) { w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', w.getAttribute('data-label') || 'Table'); }
      else { w.removeAttribute('tabindex'); w.removeAttribute('role'); w.removeAttribute('aria-label'); }
    });
  };
  if (wraps.length) { fitTables(); window.addEventListener('resize', fitTables); }

  /* Copy link: shown only where the clipboard can be written. */
  document.querySelectorAll('.copy-link').forEach(function (btn) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    var said = document.getElementById('copy-status');
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var say = function (text) {
        btn.textContent = text; if (said) said.textContent = text;
        setTimeout(function () { btn.textContent = 'Copy link'; if (said) said.textContent = ''; }, 3000);
      };
      /* A browser can refuse the clipboard: say so, so the press is never met with silence. */
      navigator.clipboard.writeText(btn.getAttribute('data-url')).then(function () { say('Link copied'); })
        .catch(function () { say('Could not copy'); });
    });
  });

  /* Lead source (2026-12-11): the first outside site that sent this visit (a search engine, chatgpt.com, perplexity.ai, LinkedIn)
     and any utm_source, kept for this tab only and sent with an inquiry, so each email says where the person came from.
     No cookie, nothing sent until someone submits a form. The home page carries the same lines. */
  var source = '';
  try {
    var ref = document.referrer ? new URL(document.referrer).hostname : '';
    var utm = new URLSearchParams(location.search).get('utm_source') || '';
    if ((ref && ref !== location.hostname) || utm) sessionStorage.setItem('obq-source', [ref, utm && 'utm_source=' + utm].filter(Boolean).join(' '));
    source = sessionStorage.getItem('obq-source') || 'direct or unknown';
  } catch (err) { source = 'unknown'; }

  if (!window.fetch) return;
  document.querySelectorAll('form[data-send]').forEach(function (form) {
    var note = form.querySelector('.note');
    var email = form.querySelector('input[type="email"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var button = form.querySelector('button');
      button.disabled = true; note.textContent = 'Sending';
      var data = new FormData(form);
      data.append('came_from', source); data.append('page', location.pathname);
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); email.value = ''; note.textContent = 'Thank you. We will be in touch.'; })
        .catch(function () { note.textContent = 'The message did not send. Please write to hello@oblique.so.'; })
        .then(function () { button.disabled = false; });
    });
  });
})();
