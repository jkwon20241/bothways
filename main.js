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

  // Filter the object pairs.
  var chips = document.querySelectorAll('.chip');
  var groups = document.querySelectorAll('[data-pair]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); c.setAttribute('aria-pressed', c === chip); });
      groups.forEach(function (g) { g.classList.toggle('is-hidden', f !== 'all' && g.dataset.pair !== f); });
      groups.forEach(function (g) { if (!g.classList.contains('is-hidden')) g.querySelectorAll('.reveal,.zbg').forEach(function (el) { el.classList.add('in'); }); });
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
