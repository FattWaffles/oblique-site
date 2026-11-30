/* Work pages (2026-11-30): forms send in place to Formspree; videos are silent loops with a visible pause button, held still under prefers-reduced-motion. */
(function () {
  'use strict';
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var logo = document.querySelector('.logo-loop');
  if (logo && still) { logo.removeAttribute('autoplay'); logo.pause(); }

  document.querySelectorAll('video.loop').forEach(function (v) {
    var btn = v.parentNode.querySelector('.vid-toggle');
    var label = function () { if (btn) btn.firstChild.textContent = v.paused ? 'Play' : 'Pause'; };
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (v.dataset.user === 'paused') return;
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(label); } else v.pause();
        });
      }, { threshold: 0.25 }).observe(v);
    }
    v.addEventListener('play', label); v.addEventListener('pause', label);
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if (v.paused) { v.dataset.user = ''; v.play(); } else { v.dataset.user = 'paused'; v.pause(); }
      });
    }
    label();
  });

  if (!window.fetch) return;
  document.querySelectorAll('form[data-send]').forEach(function (form) {
    var note = form.querySelector('.note');
    var email = form.querySelector('input[type="email"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var button = form.querySelector('button');
      button.disabled = true; note.textContent = 'Sending';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); email.value = ''; note.textContent = 'Thank you. We will be in touch.'; })
        .catch(function () { note.textContent = 'That did not send. Write to hello@oblique.so'; })
        .then(function () { button.disabled = false; });
    });
  });
})();
