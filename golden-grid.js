/* Golden grid and media frames for every page of oblique.so (Josie, 2026-12-08), from the Figma page Website - Live, frames 464:62 (desktop) and 464:617 (phone).

   Grid: the frames' layout grid, the rule in the golden-ratio-design skill (references/05-website-layout.md). 21 equal columns with no gutter between the
   margins (34 from 720 px, 21 below), so the golden split falls on a column edge; the side column (514) in coral and the content column (837) in blue,
   with the gutter (21) between, the same 514fr / 837fr split the sections use. Inside the 1680 wrap, like the pages.
   Phones (below 720, Josie 2026-12-08: "make the mobile version of the grids make sense"): 21 columns in a 348 px screen drew a line every 16 px and read
   as a dark hatch. Phones get the common phone layout grid instead, 4 columns, on the golden spacing: margins 21 and gutters 13, each column drawn at both
   edges as Figma draws a column grid, the outer edges in coral. Sections stack on phones, so the 514 / 837 split is not drawn there.
   Tone (2026-12-08, "like a Figma background"): hairlines at 4 to 8 percent, faint enough to sit behind text at every width.
   It sits under everything (Josie: "underneath the videos"): a fixed layer at z-index -1 over the white page, so text, panels, images and films cover it,
   and it shows through wherever a film is transparent. A film's frost placeholder clears once the film has loaded, for the same reason.

   Frames: every film gets the Figma selection: a 1 px electric blue border, four 8 px square handles and a size tag 8 px under its bottom right corner
   (IBM Plex Mono 11, tracked 10%), reading the film's size on screen. The tag never passes the right margin, so the full-bleed hero reads
   "1440 x 890" at the margin, as the frame shows it.

   Motion: grid lines draw down on load, 34 ms apart, 610 ms each; frames fade in as a film comes into view. While the window is resized the grid and
   the frames brighten and the tags count, then settle 610 ms after the last change. Reduced motion: no drawing, no brightening. */
(function () {
  if (window.__goldenGrid) return;
  window.__goldenGrid = true;

  var BLUE = '#1F2BFF', CORAL = '#FF543D';
  var css = [
    'html.gg-on body { background: transparent; }',
    '.gg-grid { position: fixed; inset: 0; z-index: -1; pointer-events: none; }',
    '.gg-grid-inner { position: relative; height: 100%; max-width: 1680px; margin-inline: auto; }',
    '.gg-grid i { position: absolute; top: 0; bottom: 0; width: 1px; margin-left: -0.5px; background: ' + BLUE + '; opacity: 0.045; transform-origin: top; transition: opacity 377ms ease; }',
    '.gg-grid i.gg-side { background: ' + CORAL + '; opacity: 0.1; }',
    '.gg-grid i.gg-content { opacity: 0.08; }',
    '.gg-grid i.gg-phone { display: none; }',
    'html.gg-narrow .gg-grid i { display: none; }',
    'html.gg-narrow .gg-grid i.gg-phone { display: block; opacity: 0.06; }',
    'html.gg-narrow .gg-grid i.gg-phone.gg-side { opacity: 0.1; }',
    '.gg-media-clear { background: transparent !important; }',
    '.gg-media-clear > .slot { background: transparent !important; border-color: transparent !important; }',
    '.gg-frames { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 14; pointer-events: none; }',
    '.gg-frame { position: absolute; opacity: 0; transition: opacity 610ms ease; }',
    '.gg-frame.is-in { opacity: 1; }',
    '.gg-frame-border { position: absolute; inset: 0; border: 1px solid ' + BLUE + '; opacity: 0.618; transition: opacity 377ms ease; }',
    '.gg-frame b { position: absolute; width: 8px; height: 8px; background: #FFFFFF; border: 1px solid ' + BLUE + '; }',
    '.gg-frame b:nth-of-type(1) { left: 0; top: 0; } .gg-frame b:nth-of-type(2) { right: 0; top: 0; }',
    '.gg-frame b:nth-of-type(3) { left: 0; bottom: 0; } .gg-frame b:nth-of-type(4) { right: 0; bottom: 0; }',
    '.gg-tag { position: absolute; top: calc(100% + 8px); padding: 3px 5px; background: ' + BLUE + '; color: #FFFFFF; font-family: "IBM Plex Mono", "FK Grotesk Mono", ui-monospace, Menlo, monospace; font-size: 11px; line-height: 14px; letter-spacing: 0.1em; white-space: nowrap; font-variant-numeric: tabular-nums; }',
    'html.gg-resizing .gg-grid i, html.gg-resizing.gg-narrow .gg-grid i.gg-phone { opacity: 0.14; }',
    'html.gg-resizing .gg-grid i.gg-side, html.gg-resizing.gg-narrow .gg-grid i.gg-phone.gg-side { opacity: 0.24; }',
    'html.gg-resizing .gg-frame-border { opacity: 1; }',
    '@media (prefers-reduced-motion: no-preference) {',
    '  .gg-grid i { animation: gg-draw 610ms cubic-bezier(0.382, 0, 0.236, 1) both; animation-delay: calc(var(--n) * 34ms); }',
    '  .gg-frame.is-in b, .gg-frame.is-in .gg-tag { animation: gg-pop 377ms cubic-bezier(0.382, 0, 0.236, 1.618) both; animation-delay: 233ms; }',
    '  .gg-frame.is-in .gg-tag { animation-delay: 377ms; }',
    '}',
    '@media (prefers-reduced-motion: reduce) { .gg-grid i, .gg-frame, .gg-frame-border { transition: none; } }',
    '@keyframes gg-draw { from { transform: scaleY(0); } to { transform: scaleY(1); } }',
    '@keyframes gg-pop { from { opacity: 0; transform: scale(0.618); } }'
  ].join('\n');

  function start() {
    var root = document.documentElement, body = document.body;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    root.classList.add('gg-on');

    /* Grid */
    var grid = document.createElement('div'); grid.className = 'gg-grid'; grid.setAttribute('aria-hidden', 'true');
    var inner = document.createElement('div'); inner.className = 'gg-grid-inner'; grid.appendChild(inner);
    var cols = [], n = 0;
    function line(cls) { var i = document.createElement('i'); if (cls) i.className = cls; i.style.setProperty('--n', n++); inner.appendChild(i); return i; }
    for (var k = 0; k <= 21; k++) { var c = line(k === 0 || k === 21 ? 'gg-side' : ''); c.dataset.col = k; cols.push(c); }
    var sideEnd = line('gg-side'), contentStart = line('gg-content');
    /* Phone grid: 4 columns, both edges of each. */
    n = 0;
    var phone = [];
    for (var j = 0; j < 8; j++) phone.push(line('gg-phone' + (j === 0 || j === 7 ? ' gg-side' : '')));
    body.insertBefore(grid, body.firstChild);

    function px(name, fallback) {
      var v = getComputedStyle(root).getPropertyValue(name).trim(), f = parseFloat(v);
      if (!isFinite(f)) return fallback;
      return /rem$/.test(v) ? f * (parseFloat(getComputedStyle(root).fontSize) || 16) : f;
    }
    var margin = 34;
    function placeGrid() {
      var wide = window.innerWidth >= 720;
      margin = px('--margin', wide ? 34 : 21);
      var gap = px('--gap', wide ? 21 : 13);
      var iw = inner.clientWidth - 2 * margin;
      root.classList.toggle('gg-narrow', !wide);
      if (!wide) {
        var cw = (iw - 3 * gap) / 4;
        phone.forEach(function (l, j) { l.style.left = (margin + Math.floor(j / 2) * (cw + gap) + (j % 2) * cw) + 'px'; });
        return;
      }
      cols.forEach(function (c) { c.style.left = (margin + iw * c.dataset.col / 21) + 'px'; });
      var side = (iw - gap) * 514 / 1351;
      sideEnd.style.left = (margin + side) + 'px';
      contentStart.style.left = (margin + side + gap) + 'px';
    }

    /* Frames on films */
    var layer = document.createElement('div'); layer.className = 'gg-frames'; layer.setAttribute('aria-hidden', 'true');
    body.appendChild(layer);
    var frames = [];
    var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.__ggFrame.el.classList.add('is-in'); seen.unobserve(e.target); } });
    }, { threshold: 0.2 }) : null;
    var sized = 'ResizeObserver' in window ? new ResizeObserver(function () { schedule(); }) : null;

    function clearPlaceholder(v) {
      var p = v.parentElement;
      if (p) p.classList.add('gg-media-clear');
    }
    function frameFor(v) {
      /* The logo loop in the top bar is a mark, not a film. */
      if (v.__ggFrame || v.closest('header, .topbar, .wordmark')) return;
      var el = document.createElement('div'); el.className = 'gg-frame';
      el.innerHTML = '<span class="gg-frame-border"></span><b></b><b></b><b></b><b></b><span class="gg-tag"></span>';
      layer.appendChild(el);
      var f = { v: v, el: el, tag: el.lastChild, text: '' };
      v.__ggFrame = f; frames.push(f);
      if (seen) seen.observe(v); else el.classList.add('is-in');
      if (sized) sized.observe(v);
      if (v.readyState >= 2) clearPlaceholder(v); else v.addEventListener('loadeddata', function () { clearPlaceholder(v); }, { once: true });
    }
    function placeFrames() {
      var sx = window.scrollX, sy = window.scrollY, vw = root.clientWidth;
      frames.forEach(function (f) {
        var r = f.v.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || !f.v.isConnected) { f.el.style.display = 'none'; return; }
        f.el.style.display = '';
        f.el.style.left = (r.left + sx) + 'px'; f.el.style.top = (r.top + sy) + 'px';
        f.el.style.width = r.width + 'px'; f.el.style.height = r.height + 'px';
        var text = Math.round(r.width) + ' x ' + Math.round(r.height);
        if (text !== f.text) { f.tag.textContent = text; f.text = text; }
        /* The tag's right edge: the film's right edge, never past the right margin. */
        var over = Math.max(0, r.right - (vw - margin));
        f.tag.style.right = over + 'px';
      });
    }
    function scan() { [].forEach.call(document.querySelectorAll('video'), frameFor); }

    var queued = false;
    function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; placeGrid(); placeFrames(); }); }

    scan(); placeGrid(); placeFrames();
    if (sized) sized.observe(body);
    if ('MutationObserver' in window) new MutationObserver(function (list) {
      /* The frames' own moves are not page changes. */
      for (var i = 0; i < list.length; i++) { var t = list[i].target; if (!layer.contains(t) && !grid.contains(t)) { scan(); schedule(); return; } }
    }).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    /* Films inside scrolling rows move without a resize. */
    document.addEventListener('scroll', function (e) { if (e.target !== document) schedule(); }, true);
    window.addEventListener('load', schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, settle;
    window.addEventListener('resize', function () {
      schedule();
      if (reduce) return;
      root.classList.add('gg-resizing');
      clearTimeout(settle); settle = setTimeout(function () { root.classList.remove('gg-resizing'); }, 610);
    });
  }

  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
