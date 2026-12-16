(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build each kernel artwork out of single grains from its sprite sheet.
  function rand(a, b) { return a + Math.random() * (b - a); }
  document.querySelectorAll('[data-kernels]').forEach(function (box) {
    var k = window.KERNELS && window.KERNELS[box.dataset.kernels];
    if (!k) return;
    var src = 'img/' + box.dataset.kernels + '-atlas.png?v=5';
    var motion = box.dataset.motion;
    box.style.setProperty('--ar', (k.w / k.h).toFixed(4));
    var frag = document.createDocumentFragment();
    k.g.forEach(function (g) {
      var x = g[0], y = g[1], w = g[2], h = g[3], ax = g[4], ay = g[5];
      var el = document.createElement('i');
      el.style.left = (x / k.w * 100) + '%';
      el.style.top = (y / k.h * 100) + '%';
      el.style.width = (w / k.w * 100) + '%';
      el.style.height = (h / k.h * 100) + '%';
      el.style.backgroundImage = 'url(' + src + ')';
      el.style.backgroundSize = (k.aw / w * 100) + '% ' + (k.ah / h * 100) + '%';
      el.style.backgroundPosition = (k.aw === w ? 0 : ax / (k.aw - w) * 100) + '% ' + (k.ah === h ? 0 : ay / (k.ah - h) * 100) + '%';
      if (!reduce) {
        var cx = (x + w / 2) / k.w, cy = (y + h / 2) / k.h, delay, dur, t;
        if (motion === 'scatter') {
          // grains settle into the cluster one by one, from the middle outwards
          var dx = cx - 0.5, dy = cy - 0.5, dd = Math.sqrt(dx * dx + dy * dy);
          delay = dd * 2.2 + rand(0, 0.5);
          dur = rand(1.2, 1.9);
          t = 'translate(' + (dx * rand(60, 120)).toFixed(1) + 'px,' + (dy * rand(60, 120)).toFixed(1) + 'px) rotate(' + rand(-30, 30).toFixed(1) + 'deg) scale(.6)';
        } else if (motion === 'pour') {
          // grains pour in from above, sweeping left to right like a stream of rice
          delay = cx * 1.3 + cy * 0.35 + rand(0, 0.35);
          dur = rand(1.4, 2.2);
          t = 'translate(' + rand(-30, 10).toFixed(1) + 'px,' + rand(-150, -70).toFixed(1) + 'px) rotate(' + rand(-14, 14).toFixed(1) + 'deg)';
        } else {
          // grains flow along the line of the artwork, one after another
          delay = cx * 1.1 + rand(0, 0.2);
          dur = rand(1.2, 1.8);
          t = 'translate(' + rand(-44, -22).toFixed(1) + 'px,' + rand(-10, 10).toFixed(1) + 'px) rotate(' + rand(-8, 8).toFixed(1) + 'deg)';
        }
        el.style.transform = t;
        el.style.setProperty('--delay', delay.toFixed(2) + 's');
        el.style.setProperty('--d', dur.toFixed(2) + 's');
      }
      frag.appendChild(el);
    });
    box.appendChild(frag);
  });


  // Every grain on the site is drawn at one size: each kernel layer is scaled so its grains
  // come out GRAIN px long: 36px on desktop, 22px on phones.
  var GRAIN = 36;
  function grainSize() { return window.innerWidth < 768 ? 22 : 36; }
  var BG_GL = { 'page2.png': 63.5, 'page5.png': 86.3, 'page6.png': 56.5, 'page11.png': 70.3, 'spread12-13.png': 58.4 };
  function sizeGrains() {
    GRAIN = grainSize();
    document.querySelectorAll('[data-kernels]').forEach(function (box) {
      var k = window.KERNELS[box.dataset.kernels];
      if (!k || !k.gl || !box.offsetWidth) return;
      box.style.scale = (GRAIN / (box.offsetWidth / k.w * k.gl)).toFixed(3);
    });
    document.querySelectorAll('img.zbg').forEach(function (im) {
      var gl = BG_GL[(im.getAttribute('src') || '').split('/').pop()];
      if (!gl || !im.naturalWidth || !im.offsetWidth) return;
      var r = Math.max(im.offsetWidth / im.naturalWidth, im.offsetHeight / im.naturalHeight);
      im.style.scale = (GRAIN / (r * gl)).toFixed(3);
    });
  }
  sizeGrains();
  window.addEventListener('resize', sizeGrains);
  window.addEventListener('load', sizeGrains);
  document.querySelectorAll('img.zbg').forEach(function (im) { im.addEventListener('load', sizeGrains); });

  // The zine's cover band: each grain sits where it sits on the zine cover and pours in.
  var band = document.querySelector('.band');
  if (band && window.BAND) {
    var bf = document.createDocumentFragment();
    window.BAND.forEach(function (g) {
      // g: [file, u along the band, v from the seam (band-length units), width, h/w, angle, mirrored]
      var u = g[1], v = g[2], w = g[3], ar = g[4];
      var el = document.createElement('span');
      el.className = 'g';
      el.style.left = (u * 100) + '%';
      el.style.top = (50 + v / 0.42 * 100) + '%';
      el.style.width = (w * 100) + '%';
      el.style.aspectRatio = (1 / ar).toFixed(4);
      el.style.marginLeft = (-w * 50) + '%';
      el.style.marginTop = (-w * ar * 50) + '%';
      var im = document.createElement('img');
      im.src = 'img/grains/' + g[0] + '.png'; im.alt = '';
      im.style.setProperty('--a', g[5] + 'deg');
      im.style.setProperty('--f', g[6] ? -1 : 1);
      el.appendChild(im);
      if (!reduce) {
        var fromRed = v < 0;
        el.style.transform = 'translate(' + rand(-24, 24).toFixed(1) + 'px,' + (fromRed ? rand(-140, -60) : rand(60, 140)).toFixed(1) + 'px) rotate(' + rand(-25, 25).toFixed(1) + 'deg)';
        el.style.setProperty('--delay', (u * 1.2 + Math.abs(v) * 2 + rand(0, 0.3)).toFixed(2) + 's');
        el.style.setProperty('--d', rand(1.2, 2).toFixed(2) + 's');
      }
      bf.appendChild(el);
    });
    band.appendChild(bf);
    var hero = band.parentElement;
    var size = function () {
      hero.style.removeProperty('--len');
      if (window.innerWidth >= 768) band.style.setProperty('--len', hero.offsetHeight * 1.05 + 'px');
      else {
        var l = hero.querySelector('.hero-l');
        band.style.setProperty('--seam', l.offsetHeight + 'px');
      }
    };
    size(); window.addEventListener('resize', size);
  }

  // Cover grains drift away from the cursor (or a finger) and settle back.
  var hoverable = window.matchMedia('(min-width:768px) and (hover:hover)').matches;
  if (!reduce) document.querySelectorAll('.kernels.cover' + (hoverable ? ', .kernels.wave' : '')).forEach(function (box) {
    var hero = box.closest('.hero, .objects-head');
    var grains = Array.prototype.slice.call(box.children);
    var centers = null, ready = false;
    setTimeout(function () { ready = true; }, 3800);
    var ang = (parseFloat(getComputedStyle(box).getPropertyValue('--r')) || 0) * Math.PI / 180;
    function measure() {
      centers = grains.map(function (g) {
        var r = g.getBoundingClientRect();
        return [r.left + r.width / 2 + window.scrollX, r.top + r.height / 2 + window.scrollY];
      });
    }
    window.addEventListener('resize', function () { centers = null; ang = (parseFloat(getComputedStyle(box).getPropertyValue('--r')) || 0) * Math.PI / 180; });
    var frame = 0;
    function push(px, py, strong) {
      if (!ready || !box.classList.contains('in')) return;
      if (!centers) measure();
      var R = (window.innerWidth < 768 ? 110 : 170) * (strong ? 1.7 : 1);
      var c = Math.cos(-ang), s = Math.sin(-ang);
      grains.forEach(function (g, i) {
        var dx = centers[i][0] - px, dy = centers[i][1] - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < R) {
          var f = Math.pow(1 - d / R, 1.6) * (strong ? 110 : 60);
          var vx = dx / d * f, vy = dy / d * f;
          g.style.translate = (vx * c - vy * s).toFixed(1) + 'px ' + (vx * s + vy * c).toFixed(1) + 'px';
          g.style.rotate = ((i % 2 ? 1 : -1) * f * 0.5).toFixed(1) + 'deg';
        } else if (g.style.translate) {
          g.style.translate = ''; g.style.rotate = '';
        }
      });
    }
    hero.addEventListener('pointermove', function (e) {
      var x = e.pageX, y = e.pageY;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () { push(x, y, false); });
    });
    hero.addEventListener('pointerdown', function (e) { push(e.pageX, e.pageY, true); });
    hero.addEventListener('pointerleave', function () { grains.forEach(function (g) { g.style.translate = ''; g.style.rotate = ''; }); });
  });

  // Reveal text, images, badges, clusters and kernel artworks as they scroll into view.
  var targets = document.querySelectorAll('.reveal, .zbg, .kernels, .band');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });
  }

  // No widows: keep the last two words of every text block together, so no line ends with one word alone.
  document.querySelectorAll('p, h1, h2, h3, li, .t, .label, dd, figcaption').forEach(function (el) {
    if (el.querySelector('p, li, h1, h2, h3')) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var words = 0;
    for (var i = nodes.length - 1; i >= 0; i--) {
      var t = nodes[i].nodeValue, trimmed = t.replace(/\s+$/, '');
      var at = trimmed.lastIndexOf(' ');
      if (trimmed.length && at === -1) { words++; continue; }
      if (at > 0 && trimmed.slice(at + 1).length + words * 6 < 22) nodes[i].nodeValue = t.slice(0, at) + '\u00a0' + t.slice(at + 1);
      if (at !== -1 || trimmed.length) break;
    }
  });

  // Callout lines: each runs from a spot on the object to its lettered kernel, like the zine.
  var ANCHORS = {"postcard167": {"a": [0.72, 0.071], "b": [0.668, 0.269], "c": [0.801, 0.905]}, "mayo-packaging": {"a": [0.827, 0.511], "b": [0.623, 0.691], "c": [0.743, 0.847]}, "botan-rice-candy-box": {"a": [0.505, 0.22], "b": [0.612, 0.476], "c": [0.635, 0.706], "d": [0.38, 0.74], "e": [0.657, 0.963]}, "ricekrispies009": {"a": [0.727, 0.354], "b": [0.326, 0.803], "c": [0.757, 0.894]}, "tiger-balm-advertisement": {"a": [0.621, 0.245], "b": [0.645, 0.648], "c": [0.659, 0.831], "d": [0.898, 0.659]}, "kelloggs023": {"a": [0.809, 0.066], "b": [0.5, 0.387]}, "white-rabbit-candy-wrapper": {"a": [0.362, 0.923], "b": [0.617, 0.625], "c": [0.527, 0.807]}, "sugar-packet": {"a": [0.294, 0.618], "b": [0.726, 0.525]}, "bubble-gum-packaging": {"a": [0.429, 0.695], "b": [0.771, 0.266], "c": [0.523, 0.947]}};
  var SVG = 'http://www.w3.org/2000/svg';
  // Zine lines are 2pt; each object's width in the zine (pt), so the web line scales with the image.
  var ZW = {"postcard167":166.8,"mayo-packaging":116.5,"botan-rice-candy-box":181.6,"ricekrispies009":155.6,"tiger-balm-advertisement":225.5,"kelloggs023":162.5,"white-rabbit-candy-wrapper":122.8,"sugar-packet":121.5,"bubble-gum-packaging":166};
  // Highlighting is for a pointer on a wide screen; on mobile the lines only draw in as you scroll.
  var canPoint = window.matchMedia('(min-width:768px) and (hover:hover)');
  document.querySelectorAll('.look').forEach(function (look) {
    var img = look.querySelector('figure img');
    var key = (img.getAttribute('src').split('/').pop() || '').replace(/\.[a-z]+$/, '');
    var map = ANCHORS[key];
    var items = Array.prototype.slice.call(look.querySelectorAll('.details li'));
    if (!map || !items.length) return;
    look.style.setProperty('--n', items.length);
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'co');
    svg.setAttribute('aria-hidden', 'true');
    look.appendChild(svg);
    var parts = items.map(function (li, i) {
      var p = document.createElementNS(SVG, 'path');
      p.setAttribute('pathLength', '1');
      p.style.setProperty('--dl', (0.35 + i * 0.12) + 's');
      var ring = document.createElementNS(SVG, 'circle'); ring.setAttribute('class', 'ring');
      var dot = document.createElementNS(SVG, 'circle'); dot.setAttribute('class', 'dot');
      var hit = document.createElementNS(SVG, 'circle'); hit.setAttribute('class', 'hit'); hit.setAttribute('r', '20');
      svg.appendChild(p); svg.appendChild(ring); svg.appendChild(dot); svg.appendChild(hit);
      return { li: li, kb: li.querySelector('.kb'), letter: li.querySelector('.kb').textContent.trim(), p: p, dot: dot, ring: ring, hit: hit };
    });

    function setOn(letter) {
      if (letter && !canPoint.matches) letter = null;
      if (letter) look.dataset.on = letter; else delete look.dataset.on;
      parts.forEach(function (o) {
        var on = o.letter === letter;
        [o.li, o.p, o.dot, o.ring].forEach(function (el) { el.classList.toggle('on', on); });
      });
    }
    parts.forEach(function (o) {
      o.li.addEventListener('mouseenter', function () { setOn(o.letter); });
      o.li.addEventListener('focus', function () { setOn(o.letter); });
      o.li.addEventListener('blur', function () { setOn(null); });
      o.li.addEventListener('click', function () { setOn(look.dataset.on === o.letter ? null : o.letter); });
      o.hit.addEventListener('mouseenter', function () { setOn(o.letter); });
      o.hit.addEventListener('click', function () { setOn(look.dataset.on === o.letter ? null : o.letter); });
    });
    look.addEventListener('mouseleave', function () { setOn(null); });

    function layout() {
      if (!img.complete || !img.naturalWidth) return;
      var ar = img.naturalWidth / img.naturalHeight;
      var stack = !!look.closest('.scripts-grid') || (ar > 1.45 && look.clientWidth < 700);
      look.classList.toggle('co-stack', stack);
      look.classList.toggle('co-side', !stack);
      if (ar > 1) look.style.setProperty('--fw', '46%'); else look.style.removeProperty('--fw');
      items.forEach(function (li) { li.style.marginTop = ''; });
      var L = look.getBoundingClientRect(), I = img.getBoundingClientRect();
      if (!I.width) return;
      look.style.setProperty('--sw', Math.max(1.5, Math.min(5, 2 * I.width / (ZW[key] || 160))).toFixed(2) + 'px');
      var pts = parts.map(function (o) {
        var a = map[o.letter] || [0.5, 0.5];
        return [I.left - L.left + a[0] * I.width, I.top - L.top + a[1] * I.height];
      });
      if (!stack) {
        // Hang each callout level with its spot on the object, never overlapping the one above.
        var gap = 14, cursor = null;
        var boxes = parts.map(function (o) {
          var r = o.li.getBoundingClientRect(), k = o.kb.getBoundingClientRect();
          return { top: r.top - L.top, h: r.height, c: k.top + k.height / 2 - r.top };
        });
        var olTop = boxes[0].top;
        parts.forEach(function (o, i) {
          var b = boxes[i];
          var want = pts[i][1] - b.c;
          var floor = cursor === null ? olTop : cursor + gap;
          var top = Math.max(want, floor);
          o.li.style.marginTop = (top - (cursor === null ? olTop : cursor)) + 'px';
          cursor = top + b.h;
        });
      }
      parts.forEach(function (o, i) {
        var k = o.kb.getBoundingClientRect();
        var ex, ey;
        if (stack) { ex = k.left - L.left + k.width / 2; ey = k.top - L.top - 4; }
        else { ex = k.left - L.left - 6; ey = k.top - L.top + k.height / 2; }
        var x = pts[i][0], y = pts[i][1];
        o.p.setAttribute('d', 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1));
        [o.dot, o.ring, o.hit].forEach(function (c) { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); });
      });
    }
    var queued = false;
    function queue() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; layout(); }); }
    img.addEventListener('load', queue);
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(look);
    window.addEventListener('resize', queue);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
    queue();
  });

  // Filter the object pairs.
  var chips = document.querySelectorAll('.chip');
  var groups = document.querySelectorAll('[data-pair]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      document.body.dataset.filter = f;
      chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); c.setAttribute('aria-pressed', c === chip); });
      groups.forEach(function (g) { g.classList.toggle('is-hidden', f !== 'all' && g.dataset.pair !== f); });
      groups.forEach(function (g) { if (!g.classList.contains('is-hidden')) g.querySelectorAll('.reveal,.zbg').forEach(function (el) { el.classList.add('in'); }); });
    });
  });
  // Scroll to the exact start of a section. Images and callouts below can still be loading and
  // change the page height on the way, so the scroll re-aims at the section every frame.
  function sectionTop(el) {
    if (!el) return 0;
    var root = getComputedStyle(document.documentElement);
    var pad = parseFloat(root.scrollPaddingTop) || 0;
    var margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    var y = el.getBoundingClientRect().top + window.scrollY - pad - margin;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(Math.round(y), max));
  }
  var going = 0;
  function goTo(el) {
    cancelAnimationFrame(going);
    document.documentElement.style.scrollBehavior = 'auto';
    if (reduce) { window.scrollTo(0, sectionTop(el)); return; }
    var from = window.scrollY, t0 = performance.now(), dur = 850, settle = 0;
    function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      var to = sectionTop(el);
      window.scrollTo(0, from + (to - from) * e);
      if (p < 1) { going = requestAnimationFrame(step); return; }
      // keep it pinned for a moment while late images settle
      if (settle++ < 30 && (settle < 12 || Math.abs(window.scrollY - to) > 1)) going = requestAnimationFrame(step);
    }
    going = requestAnimationFrame(step);
    var stop = function () { cancelAnimationFrame(going); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('keydown', stop); };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
  }
  // Links to an object group show it again if it was filtered out.
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (id === 'top') id = '';
      var target = id ? document.getElementById(id) : document.body;
      if (target && target.classList.contains('is-hidden')) {
        chips[0].click();
      }
      // scroll there without adding #section to the address bar
      if (target) {
        e.preventDefault();
        goTo(id ? target : null);
        if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      }
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Mobile menu.
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // An old link with #section still lands there, then the address bar is tidied.
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
})();
