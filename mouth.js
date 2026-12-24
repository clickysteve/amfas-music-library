/* The mouth: it sings along, it chews, and it spits out sweets. The list lies on its tongue.
   Uses lips.js for the lips, and the player and the list from app.js. */
(function() {
  var INK = '#2b0f33', TONGUE = '#ff7f9f', GROOVE = '#c93a68';
  var LIPS = ['#ee2b2b', '#ff5f4c', '#a8121f', '#ffd0c4'];
  var RAYS = ['#ff8a1f', '#ffd23f', '#8b35d6', '#fff1d0', '#1fb5a8'];
  var WIDE = matchMedia('(min-width: 1180px)');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  function $(id) { return document.getElementById(id); }
  var mouth = $('mouth'), sky = $('sky'), page = $('page'), tongue = $('tongue'), spat = $('spat');

  // ── THE MOUTH ────────────────────────────────────────────────
  // The tongue's outline from the throat to the bottom edge of the drawing, where #mass goes on
  // with it. It never moves: only the lips are squashed when it chews, or the two would come apart.
  var ROOT = 'M330 440C300 330 370 300 440 306Q480 310 500 326Q520 310 560 306C630 300 700 330 670 440';
  var RIGHT = 'C650 520 810 560 810 642';
  function drawMouth(open, squash) {
    var l = lips(function() { return new D(); }, 500, 262, 470, 0.62 + 0.34 * open, LIPS, { smile: 0.08, teeth: 8, tl: 0.17 });
    var chew = 'transform="translate(500 262) scale(' + (1 + squash).toFixed(3) + ' ' + (1 - squash * 1.5).toFixed(3) + ') translate(-500 -262)"';
    var edge = 'fill="none" stroke="' + INK + '" stroke-width="12"';
    var tooth = 'fill="#fff6e2" stroke="' + INK + '" stroke-width="7"';
    mouth.innerHTML = '<g stroke-linejoin="round" stroke-linecap="round">'
      + '<g ' + chew + '><path d="' + l.outer + '" fill="' + LIPS[0] + '"/><path d="' + l.lower + '" fill="' + LIPS[1] + '"/>'
      + '<path d="' + l.crease + '" fill="none" stroke="' + LIPS[2] + '" stroke-width="' + l.cw + '"/><path d="' + l.shine + '" fill="none" stroke="' + LIPS[3] + '" stroke-width="15"/>'
      + '<path class="lips-edge" d="' + l.outer + '" ' + edge + '/><clipPath id="inside"><path d="' + l.inner + '"/></clipPath><path d="' + l.inner + '" fill="' + INK + '"/>'
      + '<g clip-path="url(#inside)"><path d="' + l.lo + '" ' + tooth + '/></g><path d="' + l.inner + '" ' + edge + '/></g>'
      + '<path d="' + ROOT + RIGHT + 'H190C190 560 350 520 330 440Z" fill="' + TONGUE + '"/>'
      + '<path d="M190 642C190 560 350 520 ' + ROOT.slice(1) + RIGHT + '" fill="none" stroke="' + INK + '" stroke-width="10"/>'
      + '<path d="M500 372Q490 500 500 642" fill="none" stroke="' + GROOVE + '" stroke-width="9"/><path d="M372 420C360 510 300 560 262 612" fill="none" stroke="#ffb3c4" stroke-width="15"/>'
      + '<g ' + chew + '><g clip-path="url(#inside)"><path d="' + l.up + '" ' + tooth + '/></g></g></g>';
  }

  // ── THE REST OF THE TONGUE ───────────────────────────────────
  function drawTongue() {
    var w = page.clientWidth, h = tongue.clientHeight, c = w / 2;
    var size = mouth.clientWidth;
    var from = size * 0.31, to = Math.min(w / 2 - 9, 622);
    function half(y) {
      var e = Math.min(1, y / 230);
      var k = e * e * (3 - 2 * e);
      var tip = Math.max(0, (y - (h - 190)) / 174);
      return (from + (to - from) * k + k * (w > 700 ? 8 : 3) * Math.sin(y / 70)) * Math.sqrt(Math.max(0, 1 - tip * tip));
    }
    var left = '', right = '', buds = '';
    for (var y = 0; y <= h - 16; y += 8) {
      var x = half(y);
      left += (y ? 'L' : 'M') + (c - x).toFixed(1) + ' ' + y;
      right = 'L' + (c + x).toFixed(1) + ' ' + y + right;
    }
    for (var i = 0, b = 150; b < h - 200; i++, b += 46) {
      [-1, 1].forEach(function(side) {
        buds += '<circle cx="' + (c + side * (half(b) - 15 - i % 3 * 5)).toFixed(1) + '" cy="' + b + '" r="' + (4 + i % 2 * 2) + '"/>';
      });
    }
    var mass = $('mass');
    mass.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    mass.innerHTML = '<path d="' + left + right + 'Z" fill="' + TONGUE + '"/><g fill="#ffb3c4">' + buds + '</g>'
      + '<path d="M' + c + ' 0V' + (h - 120) + '" stroke="' + GROOVE + '" stroke-width="' + size * 0.009 + '" stroke-linecap="round"/>'
      + '<path d="' + left + right + '" fill="none" stroke="' + INK + '" stroke-width="' + size * 0.01 + '" stroke-linejoin="round"/>';
  }
  window.drawTongue = drawTongue;
  new ResizeObserver(drawTongue).observe(tongue);
  new ResizeObserver(drawTongue).observe(mouth);

  // ── THE SKY ──────────────────────────────────────────────────
  function drawSky(clock) {
    var r = Math.min(window.devicePixelRatio || 1, 2);
    var w = sky.clientWidth, h = sky.clientHeight;
    if (sky.width !== Math.round(w * r) || sky.height !== Math.round(h * r)) {
      sky.width = Math.round(w * r);
      sky.height = Math.round(h * r);
    }
    var g = sky.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0);
    var box = mouth.getBoundingClientRect();
    var X = w / 2, Y = Math.max(-300, box.top + box.height * 0.45);
    var far = Math.hypot(X, Math.max(Y, h - Y)) + 80;
    var n = 20, wide = Math.PI * 2 / n;
    for (var i = 0; i < n; i++) {
      var back = [];
      g.beginPath();
      g.moveTo(X, Y);
      for (var d = 50; d <= far; d += 40) {
        var a = i * wide + clock * 0.05 + 0.16 * Math.sin(d / 170 - clock * 0.5);
        g.lineTo(X + d * Math.cos(a), Y + d * Math.sin(a));
        back.push([X + d * Math.cos(a + wide + 0.004), Y + d * Math.sin(a + wide + 0.004)]);
      }
      back.reverse().forEach(function(p) { g.lineTo(p[0], p[1]); });
      g.fillStyle = RAYS[i % RAYS.length];
      g.fill();
    }
  }

  // ── EVERY FRAME ──────────────────────────────────────────────
  var clock = 0, last = performance.now(), chewedAt = -9999, voice = 0, drawn = '', skyAt = '', odd = false;
  function frame(now) {
    if (!calm.matches) clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    voice = Math.max(calm.matches ? 0 : loudnessNow(), voice * 0.84);
    if (page.getBoundingClientRect().bottom > 0) {
      var since = (now - chewedAt) / 1000;
      var open = voice, squash = 0;
      if (since < 0.6) { // chewing
        open = 0.5 + 0.5 * Math.sin(since * 31);
        squash = 0.035 * Math.sin(since * 31);
      } else if (since < 1.1) { // and out it comes
        open = 1.12;
        squash = -0.03 * (1.1 - since) / 0.5;
      }
      var key = Math.round(open * 32) + ' ' + Math.round(squash * 200);
      if (key !== drawn && (mouth.getBoundingClientRect().bottom > 0 || !drawn)) {
        drawn = key;
        drawMouth(Math.round(open * 32) / 32, squash);
      }
      // the sky turns slowly: every other frame will do, unless the page is moving
      odd = !odd;
      var at = window.scrollY + ' ' + window.innerWidth + ' ' + window.innerHeight + ' ' + mouth.clientHeight;
      if (at !== skyAt || (odd && !calm.matches)) {
        skyAt = at;
        drawSky(clock);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ── SPITTING ─────────────────────────────────────────────────
  var busy = false;
  function clearSpat() {
    spatOut = [];
    spat.className = 'spat';
    spat.innerHTML = '';
    drawTongue();
  }
  window.clearSpat = clearSpat;

  /** Where the next one comes from: whatever the filters have left. */
  window.tellSpitter = function() {
    var n = getPlayable().length;
    var all = TRACKS.filter(function(t) { return t.audio; }).length;
    $('spit-from').textContent = !n ? 'Nothing left to spit' : n === all ? 'From all ' + n + ' tracks' : n === 1 ? 'From the one you\u2019ve filtered' : 'From the ' + n + ' you\u2019ve filtered';
  };

  function spit(count) {
    var pool = getPlayable();
    if (pool.length > count) pool = pool.filter(function(t) { return t.id !== currentTrackId; });
    if (busy || !pool.length) return;
    busy = true;
    var got = [];
    while (got.length < count && pool.length) got.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    var still = calm.matches;

    spatOut = got;
    spat.className = 'spat' + (got.length === 1 ? ' solo' : '');
    spat.innerHTML = got.map(function(t) { return sweet(t, false); }).join('')
      + (got.length > 1 ? '<div class="buttons"><button class="b" id="spat-keep">Favourite these</button><button class="b" id="spat-swallow">Swallow them</button></div>' : '');
    if (got.length > 1) {
      $('spat-swallow').addEventListener('click', clearSpat);
      $('spat-keep').addEventListener('click', function() {
        got.forEach(function(t) {
          if (!isFav(t.id)) toggleFav(t.id);
          paintHearts(t.id);
        });
        this.textContent = 'Saved';
        if (currentFilter === 'favourites') render();
      });
    }
    drawTongue();

    // Bring the mouth into view, and as much of the landing place as fits under it
    var box = mouth.getBoundingClientRect();
    var top = box.top + window.scrollY - 8;
    var land = spat.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 110;
    window.scrollTo({ top: WIDE.matches ? 0 : Math.min(top + box.height * 0.36, Math.max(top, land)), behavior: still ? 'auto' : 'smooth' });

    // Ask for the sound now, while the press still counts as the listener's own
    if (currentTrackId !== got[0].id || playerState === 'paused') playTrack(got[0].id);
    if (still) { busy = false; return; }
    chewedAt = performance.now();
    document.body.classList.add('is-chewing');
    fly(box, got.length);
    setTimeout(function() {
      busy = false;
      document.body.classList.remove('is-chewing');
    }, 1300);
  }

  function fly(box, count) {
    var X = box.left + box.width / 2, Y = box.top + box.height * 0.5;
    var swallow = 600; // how long it chews first
    spat.querySelectorAll('.sweet').forEach(function(el, i) {
      var q = el.getBoundingClientRect();
      var x = X - q.left - q.width / 2, y = Y - q.top - q.height / 2;
      var s = i % 2 ? -1 : 1;
      el.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(.08) rotate(' + -200 * s + 'deg)', opacity: 0 },
        { transform: 'translate(' + x + 'px,' + y + 'px) scale(.14) rotate(' + -180 * s + 'deg)', opacity: 1, offset: 0.03 },
        { transform: 'translate(' + x * 0.55 + 'px,' + (y - 70) + 'px) scale(' + (count > 1 ? 1.25 : 1.4) + ') rotate(' + -40 * s + 'deg)', offset: 0.45, easing: 'ease-in' },
        { transform: 'translate(0,0) scale(1.08,.8) rotate(3deg)', offset: 0.78 },
        { transform: 'translate(0,-16px) scale(.97,1.06)', offset: 0.89 },
        { transform: 'none' }
      ], { duration: 950, delay: swallow + i * 150, fill: 'backwards', easing: 'ease-out' });
    });
    var on = page.getBoundingClientRect();
    for (var k = 0; k < 16; k++) {
      var drip = document.createElement('span');
      var size = 9 + Math.random() * 17, a = -2.9 + k / 15 * 2.7, f = 130 + Math.random() * 230;
      drip.className = 'drip';
      drip.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (X - on.left) + 'px;top:' + (Y - on.top) + 'px';
      page.append(drip);
      drip.animate([
        { transform: 'scale(.2)', opacity: 0 },
        { transform: 'scale(.4)', opacity: 1, offset: 0.02 },
        { transform: 'translate(' + Math.cos(a) * f + 'px,' + Math.sin(a) * f * 0.7 + 'px)', opacity: 1, offset: 0.45, easing: 'ease-in' },
        { transform: 'translate(' + Math.cos(a) * f * 1.5 + 'px,' + (Math.sin(a) * f * 0.4 + 330) + 'px) scale(.5)', opacity: 0 }
      ], { duration: 1000, delay: swallow + k * 12, fill: 'both', easing: 'ease-out' }).onfinish = function() { this.effect.target.remove(); };
    }
  }
  $('spit-one').addEventListener('click', function() { spit(1); });
  $('spit-five').addEventListener('click', function() { spit(5); });

  // Pressing the mouth itself: play or pause, or something at random if nothing is on
  function press() { if (currentTrackId) togglePlayPause(); else spit(1); }
  mouth.addEventListener('click', press);
  mouth.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || (e.key === ' ' && !currentTrackId)) { e.preventDefault(); press(); }
  });

  // On a wide screen the spit button stands beside the mouth, otherwise on the tongue
  function placeSpitter() {
    if (WIDE.matches) page.insertBefore($('spit'), tongue);
    else tongue.querySelector('.inner').prepend($('spit'));
  }
  WIDE.addEventListener('change', placeSpitter);
  placeSpitter();
  if (document.fonts) document.fonts.ready.then(drawTongue);
})();
