(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build each kernel artwork out of single grains from its sprite sheet.
  function rand(a, b) { return a + Math.random() * (b - a); }
  document.querySelectorAll('[data-kernels]').forEach(function (box) {
    var k = window.KERNELS && window.KERNELS[box.dataset.kernels];
    if (!k) return;
    var src = 'img/' + box.dataset.kernels + '-atlas.png';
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
        if (motion === 'pour') {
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

  // Reveal text, images, badges, clusters and kernel artworks as they scroll into view.
  var targets = document.querySelectorAll('.reveal, .cluster, .kernels');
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

  // Filter the object pairs.
  var chips = document.querySelectorAll('.chip');
  var groups = document.querySelectorAll('[data-pair]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); c.setAttribute('aria-pressed', c === chip); });
      groups.forEach(function (g) { g.classList.toggle('is-hidden', f !== 'all' && g.dataset.pair !== f); });
      groups.forEach(function (g) { if (!g.classList.contains('is-hidden')) g.querySelectorAll('.reveal,.cluster').forEach(function (el) { el.classList.add('in'); }); });
    });
  });
  // Links to an object group show it again if it was filtered out.
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (target && target.classList.contains('is-hidden')) {
        chips[0].click();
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
})();
