/* Jakey Snakey Studios: graphics modes. One file for every game; edit this master only (Showcase repo, studio/).
   Load it as a plain script in <head>, before the game:  <script src="lib/jss-gfx.js" data-game="crumple-zone"></script>
   It sets window.JSSGFX:
     mode      'ios' (phones and tablets: small pictures, light effects, 60 fps), 'standard' (full pictures, sharpness follows speed), 'max' (best picture, up to 120 frames a second, never lowered)
     why       how it was picked, in words. auto = nobody chose it. card = the graphics card's name. discrete = not a built-in or software card
     handheld, phone   device type. phone/tablet testing on a PC: ?gfx=ios (tablet) or ?gfx=ios&dev=phone
   Picking order: ?gfx=ios|standard|max, then the player's menu choice, then device type, then card name (RTX goes straight to Max), then a short speed check, done once per card.
   Menu:   JSSGFX.text() for the button, JSSGFX.next() to step to the next choice, JSSGFX.pending() when a restart is needed, JSSGFX.restart().
   Speed:  call JSSGFX.frame(seconds since the last frame) once per drawn frame, before drawing.
           Standard: onScale(s) asks for sharpness s (1, 0.85, 0.7) of the game's own. Max: onSlow(fps) is told once when it stays under 45 fps; nothing is lowered.
   Limit:  Max stops at 120 frames a second (Jacob, 29 Dec 2026: "Cap at 120", after 144 reached 85 C on his laptop). First line of the game's own frame, after asking for the next one:
             if (!JSSGFX.due(now)) return;      now = the time requestAnimationFrame gives. Call it on every one, and measure the game's own step from the last frame that was drawn.
           Always true in iOS and Standard: a game keeps the limit it already has there.
   Memory: JSSGFX.capLoaders(THREE, url => longest side in px or 0) shrinks pictures as they load, in iOS mode only. */
(function () {
  'use strict';
  var VERSION = '0.2.1', q = new URLSearchParams(location.search), me = document.currentScript, ua = navigator.userAgent;
  var game = me && me.dataset.game || location.pathname.split('/').filter(Boolean)[0] || 'home', KEY = 'jss.gfx.' + game, MODES = ['ios', 'standard', 'max'];
  var get = function (k) { try { return localStorage.getItem(k) } catch (e) { return null } }, put = function (k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  var mq = function (s) { return matchMedia(s).matches };
  /* an iPad says it is a Mac, but no Mac has a touchscreen; Windows is always a PC, touchscreen or not */
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var hand = !/Windows/.test(ua) && (ios || /Android/.test(ua) || (mq('(pointer:coarse)') && !mq('(any-pointer:fine)')));
  var G = window.JSSGFX = { version: VERSION, mode: 'standard', why: '', auto: true, card: '', discrete: false, handheld: hand, phone: hand && Math.min(screen.width, screen.height) <= 500, scale: 1, onScale: null, onSlow: null, checkMs: null };

  /* ---------- the card ---------- */
  function context() { try { return document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance', antialias: false }) } catch (e) { return null } }
  function cardName(gl) { try { var e = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '') } catch (e) { return '' } }
  /* a fixed amount of shader work on a 1024 picture: median of 5 in ms, or 999 when it can't be run. Stops early on a slow card */
  function speed(gl) {
    try {
      var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }, p = gl.createProgram(), n = 1024;
      gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;uniform float k;out vec4 o;void main(){vec3 a=vec3(gl_FragCoord.xy*.013,k);for(int i=0;i<160;i++){a=fract(sin(a.yzx*12.9898+a*78.233)*43.5453)+a.zxy*.25;}o=vec4(a,1.);}'));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return 999;
      var tx = gl.createTexture(), fb = gl.createFramebuffer(), px = new Uint8Array(4), k = gl.getUniformLocation(p, 'k'), T = [];
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, n, n); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      gl.viewport(0, 0, n, n); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
      var t0 = performance.now(), one = function (i) { var t = performance.now(); gl.uniform1f(k, i * .37); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t };
      /* an idle card runs slowly at first: wake it for a moment, then measure */
      for (var i = 0; i < 40 && performance.now() - t0 < 60; i++) one(i);
      for (i = 0; i < 5 && (i < 1 || performance.now() - t0 < 250); i++) T.push(one(i));
      T.sort(function (a, b) { return a - b }); return +T[T.length >> 1].toFixed(2);
    } catch (e) { return 999 }
  }
  var MAX_MS = 6;   /* the check must finish within this for Max. PROVISIONAL until measured on more cards: an RTX 4060 laptop took 1.2 to 2.6, and 8.5 once while still waking, so a slow answer is measured twice */
  G.check = function () { var gl = context(), r = gl ? speed(gl) : 999; drop(gl); return r };
  function drop(gl) { try { gl.getExtension('WEBGL_lose_context').loseContext() } catch (e) {} }

  /* ---------- picking ---------- */
  function pickAuto() {
    if (hand) return ['ios', 'phone or tablet'];
    var gl = context(); if (!gl) return ['standard', 'no graphics card found'];
    try {
      var c = G.card = cardName(gl); G.discrete = !!c && !/intel|swiftshader|llvmpipe|basic render/i.test(c);
      if (/\bRTX\b/i.test(c)) return ['max', 'RTX card'];
      if (!c || /swiftshader|llvmpipe|basic render|radeon(\(tm\))? graphics|vega \d+ graphics/i.test(c) || (/intel/i.test(c) && !/\barc\b/i.test(c))) return ['standard', 'built-in graphics'];
      /* names some browsers hide or blur (Firefox says "or similar", Safari says "Apple GPU"), and other strong cards: time them, once */
      var K = 'jss.gfx.speed', old = null; try { old = JSON.parse(get(K)) } catch (e) {}
      if (!old || old.card !== c || old.v !== VERSION) { var ms = speed(gl); if (ms > MAX_MS && ms < 60) ms = Math.min(ms, speed(gl)); old = { card: c, v: VERSION, ms: ms }; put(K, JSON.stringify(old)) }
      G.checkMs = old.ms; return old.ms <= MAX_MS ? ['max', 'fast in the speed check'] : ['standard', 'speed check'];
    } finally { drop(gl) }
  }
  var url = (q.get('gfx') || '').toLowerCase(), saved = get(KEY), best = pickAuto();
  G.best = best[0];
  if (MODES.indexOf(url) >= 0) { G.mode = url; G.why = 'link'; G.auto = false }
  else if (!hand && (saved === 'standard' || saved === 'max')) { G.mode = saved; G.why = 'menu'; G.auto = false }   /* phones and tablets have one mode: a bigger one can make iOS close the page */
  else { G.mode = best[0]; G.why = best[1] }
  if (G.mode === 'ios' && !hand) { G.testing = true; G.phone = q.get('dev') === 'phone' }
  /* a game may turn an automatic Max down to Standard, for instance when the player had already picked its light setting */
  G.demote = function (why) { if (G.auto && G.mode === 'max') { G.mode = G.best = 'standard'; G.why = why } };

  /* ---------- menu ---------- */
  var NAME = { ios: ios || !hand ? 'iOS' : 'Mobile', standard: 'Standard', max: 'Max' }, choice = !hand && (saved === 'standard' || saved === 'max') ? saved : 'auto';
  G.name = function (m) { return NAME[m || G.mode] };
  G.text = function () { return choice === 'auto' ? 'Auto (' + NAME[G.best] + ')' : NAME[choice] };
  G.options = hand ? ['auto'] : ['auto', 'standard', 'max'];
  G.next = function () { choice = G.options[(G.options.indexOf(choice) + 1) % G.options.length]; put(KEY, choice === 'auto' ? null : choice); return choice };
  G.pending = function () { return (choice === 'auto' ? G.best : choice) !== G.mode };
  G.restart = function () { var u = new URL(location.href); u.searchParams.delete('gfx'); u.searchParams.delete('dev'); if (u.href === location.href) location.reload(); else location.replace(u.href) };

  /* ---------- Max stops at 120 frames a second ----------
     The screen's own rate comes from the times it hands out, never from how long a picture took. 60 and 120 Hz: every refresh is drawn.
     240 Hz: every second one (an even 120). Rates with no even step of 100 or more (144, 165 Hz): 120 a second on average, on the nearest refresh. */
  var CAP = 120, SLOT = 1000 / CAP, seenAt = 0, drawnAt = -1e9, slot = 0, gaps = [], gapN = 0, hz = 0;
  G.cap = CAP;
  function rate() {
    var s = gaps.slice().sort(function (a, b) { return a - b }), low = s[s.length >> 2], n = 0, t = 0;   /* a slow stretch only makes long gaps, so go by the short ones */
    for (var i = 0; i < s.length; i++) if (s[i] > low * .7 && s[i] < low * 1.3) { t += s[i]; n++ }
    hz = n ? 1000 / (t / n) : 0; G.hz = Math.round(hz);
  }
  G.due = function (now) {
    if (G.mode !== 'max') return true;
    var gap = now - seenAt; seenAt = now;
    if (gap <= 0) return false;                                   /* asked twice for the same refresh */
    if (gap < 100) { gaps[gapN++ % 48] = gap; if (gapN === 12 || gapN % 24 === 0) rate() }
    var n = hz ? Math.ceil(hz / (CAP * 1.03)) : 1, d = hz ? 1000 / hz : SLOT, ok;   /* 3% slack: a 120 Hz screen that runs at 122 must not lose pictures */
    if (n === 1) ok = true;
    else if (hz < 420 && hz / n >= 100) ok = now - drawnAt > (n - .5) * d;
    else ok = now > slot - d / 2;
    if (ok) { slot = now - slot > SLOT || n === 1 ? now + SLOT : slot + SLOT; drawnAt = now }
    return ok;
  };

  /* ---------- speed while playing ---------- */
  var STEPS = [1, .85, .7], step = 0, buf = [], sum = 0, good = 0, bad = 0, wait = 4, before = 0, fixed = false, raised = false, told = false, skip = 2;
  G.settle = function () { buf = []; sum = 0; skip = 2 };   /* call after loading or a restart, so stalls there don't count */
  document.addEventListener('visibilitychange', G.settle);
  function to(n) { step = n; G.scale = STEPS[n]; good = bad = 0; skip = 1; if (G.onScale) G.onScale(G.scale) }
  G.frame = function (dt) {
    if (G.mode === 'ios' || document.hidden || !(dt > 0) || dt > .25) return;
    buf.push(dt); sum += dt; if (sum < 3) return;
    buf.sort(function (a, b) { return a - b }); var m = buf[buf.length >> 1]; buf = []; sum = 0; G.median = m;
    if (skip > 0) { skip--; return }
    if (G.mode === 'max') { bad = m > 1 / 45 ? bad + 1 : 0; if (bad >= 3 && !told) { told = true; if (G.onSlow) G.onSlow(Math.round(1 / m)) } return }
    if (fixed) return;
    if (before) { var was = before; before = 0; if (m > was * .95) { fixed = true; to(step - 1); return } }   /* less sharpness didn't help (a 30 fps screen, or a slow processor): give it back and leave it */
    if (m > .019) { good = 0; if (++bad >= 2 && step < STEPS.length - 1) { if (raised) { wait = Math.min(100, wait * 2); raised = false } before = m; to(step + 1) } }
    else { bad = 0; if (m < .0176 && step > 0 && ++good >= wait) { raised = true; to(step - 1) } }
  };

  /* ---------- picture sizes in iOS mode ---------- */
  function small(im, cap) {
    var w = im.width, h = im.height, s = cap / Math.max(w, h); if (!cap || !(s < 1)) return null;
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c;
  }
  G.capLoaders = function (T, capOf) {
    if (G.mode !== 'ios') return;
    var a = T.ImageLoader.prototype.load, b = T.ImageBitmapLoader.prototype.load;
    T.ImageLoader.prototype.load = function (u, ok, prog, no) { return a.call(this, u, function (im) { var c = small(im, capOf(u)); if (c) c.src = im.src; if (ok) ok(c || im) }, prog, no) };   /* src is kept, for games that spot identical pictures by it */
    T.ImageBitmapLoader.prototype.load = function (u, ok, prog, no) {
      return b.call(this, u, function (im) { var c = small(im, capOf(u)); if (!c) { if (ok) ok(im); return }
        createImageBitmap(c, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(function (n) { im.close(); c.width = c.height = 0; if (ok) ok(n) }, function () { if (ok) ok(im) }) }, prog, no) };
  };
})();
