
// ================= INPUT =================
const lastTap = {};
// right-thumb buttons. Hold FIRE and roll the thumb onto another button to use it without letting go of the trigger
const BTN = {bFire: ['fire', 1], bTurbo: ['boost', 1], bHb: ['hb', 1], bBack: ['back', 1], bRk: ['rk', 0], bSp: ['sp', 1], bAoe: ['aoe', 0], bGas: ['gas', 1], bBrk: ['brk', 1]};
// control layout: 0 Stick, 1 Pedals, 2 Auto Gas
const CTLM = () => S.set.ctl ?? 0;
// double-tap FIRE to switch auto-fire on or off; it fires on its own whenever a car is in your sights
function toggleAuto() { return; // forward guns always auto-fire now
 S.set.auto = S.set.auto ? 0 : 1; save(); $('bFire').classList.toggle('auto', !!S.set.auto); if (G && !G.demo) { sub(S.set.auto ? 'Auto-fire on. Double-tap FIRE to turn it off' : 'Auto-fire off', 1.6); sfx.click() } }
function press(id, on) { const [k, held] = BTN[id], b = $(id); if (on && id === 'bFire') { const now = performance.now(); if (now - (lastTap.fire2 || 0) < 300) toggleAuto(); lastTap.fire2 = now } if (on) { if (!held) { const now = performance.now(); if (now - (lastTap[k] || 0) < 320) inp[k + 'C'] = 1; lastTap[k] = now } inp[k] = 1; b.classList.add('on') } else { if (held) inp[k] = 0; b.classList.remove('on') } }
for (const id in BTN) { const b = $(id); let over = null, down = 0;
 b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch (_) {} down = 1; over = null; press(id, 1); audio() });
 b.addEventListener('pointermove', e => { if (!down) return; const el = document.elementFromPoint(e.clientX, e.clientY), o = el && el.closest ? el.closest('.cb') : null, oid = o && o.id !== id && BTN[o.id] ? o.id : null; if (oid !== over) { if (over) press(over, 0); over = oid; if (over) { press(over, 1); buzz(8) } } });
 const up = () => { if (!down) return; down = 0; press(id, 0); if (over) { press(over, 0); over = null } };
 for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, up) }
// floating joystick under the left thumb
const STK = {id: null, cx: 0, cy: 0, rest: [0, 0], R: 70};
function appPt(e) { const q = $('app').getBoundingClientRect(); return ROT ? {x: (e.clientY - q.top) / UIS, y: (q.right - e.clientX) / UIS} : {x: (e.clientX - q.left) / UIS, y: (e.clientY - q.top) / UIS} }
function stkPlace(x, y) { const k = $('stick'); STK.cx = x; STK.cy = y; k.style.left = (x - STK.R) + 'px'; k.style.top = (y - STK.R) + 'px' }
// the kill feed sits just under the map (0.12.16: the speed and rev dials are gone)
function feedLayout() { try { const f = $('feed'), sp = $('mini'); f.style.top = ''; const r = sp.getBoundingClientRect(), fr = f.getBoundingClientRect(); if (!r.height) return; const z = parseFloat(getComputedStyle(f).zoom) || 1, ar = $('app').getBoundingClientRect();
 if (fr.top < r.bottom + 6 && r.right > ar.right - r.width * 3) f.style.top = ((r.bottom - ar.top) / UIS + 8) / z + 'px' } catch (e) {} }
addEventListener('resize', () => setTimeout(feedLayout, 120));
// the kill feed never runs down behind the touch buttons (laptop iPad check, 0.12.10: its second line sat behind the Turret button):
// the oldest lines go first when the newest would reach the top of the button wheel
function appYs(el) { const q = $('app').getBoundingClientRect(), r = el.getBoundingClientRect(); return ROT ? [(q.right - r.right) / UIS, (q.right - r.left) / UIS] : [(r.top - q.top) / UIS, (r.bottom - q.top) / UIS] }
function feedRoom() { try { const f = $('feed'); if (f.children.length < 2) return; let top = 1e9; const fr = f.getBoundingClientRect(); for (const b of $('act').children) { if (b.id === 'afire' || !b.offsetWidth) continue; const br = b.getBoundingClientRect(); if (!ROT && (br.left > fr.right || br.right < fr.left)) continue; top = M.min(top, appYs(b)[0]) } if (top > 1e8) return; while (f.children.length > 1 && appYs(f)[1] > top - 4) f.firstChild.remove() } catch (e) {} }
function stickLayout() { requestAnimationFrame(feedLayout); $('feed').style.right = '';
 // Dec 9 phone pass: a smaller stick that stays clear of the Dynamic Island (safe area), and a roomier, tidier button wheel
 const ap = $('app'), tab = ap.classList.contains('tab') && UIS === 1, ph = !tab && H < 520, k = $('stick'), sz = tab ? 176 : ph ? clamp(H * .3, 100, 128) : clamp(H * .34, 116, 150); STK.R = sz / 2; k.style.width = k.style.height = sz + 'px';
 const sl = parseFloat(getComputedStyle(ap).paddingLeft) || 0, slv = (() => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:env(safe-area-inset-left);top:0;width:0;height:0'; ap.appendChild(d); const v = d.offsetLeft; d.remove(); return v })();
 STK.rest = [STK.R + (tab ? 50 : ph ? 18 : 28) + slv, H - STK.R - (tab ? H * .07 : ph ? 12 : 18)]; if (STK.id == null) stkPlace(STK.rest[0], STK.rest[1]);
 // right thumb "wheel" (Xbox touch guide, Apple HIG, Brawl Stars, Wild Rift): the most-used action sits where the thumb rests,
 // raised off the bottom corner; everything else rings it at one thumb-roll, ranked by use; size setting like Wild Rift's
 const derby = ap.classList.contains('derby'), af = !derby && S.set.afH !== 0, kz = [.85, 1, 1.18][S.set.bsz ?? 1] || 1;
 const P = (tab ? 112 : ph ? 80 : 92) * kz, s1 = (tab ? 76 : ph ? 54 : 62) * kz, s2 = (tab ? 62 : ph ? 46 : 52) * kz, gap = (tab ? 16 : ph ? 12 : 13) * kz, R = P / 2 + gap + s1 / 2;
 const cx = P / 2 + (tab ? 26 : 14), cy = M.max(P / 2 + (tab ? M.max(30, H * .06) : 14), R * .74 + s2 / 2 + 4);   // high enough that the lower-left of the ring stays on screen   // wheel centre from the corner of #act
 let ext = 0; const put = (id, size, ang, r) => { const b = $(id), a = ang * M.PI / 180, x = r * M.cos(a), y = r * M.sin(a); b.style.width = b.style.height = size + 'px'; b.style.right = (cx - x - size / 2) + 'px'; b.style.bottom = (cy + y - size / 2) + 'px'; ext = M.max(ext, cx - x + size / 2, cy + y + size / 2) };
 if (derby) { put('bTurbo', P, 0, 0); put('bAoe', s1, 120, R); put('bHb', s1, 185, R) }
 else if (af) { put('bTurbo', P, 0, 0); put('bRk', s1, ph ? 92 : 95, R); put('bAoe', s1, ph ? 142 : 145, R); put('bHb', s1, ph ? 194 : 195, R) }   // 0.13.11: no Turret button (Jacob, Dec 12): the turret and specials fire themselves with Auto Fire; Drift is full size   // guns fire themselves: Boost is the thumb's home, the special the big one above it
 else { put('bFire', P, 0, 0); put('bRk', s1, 95, R); put('bTurbo', s1, 140, R); put('bHb', s1, 185, R); put('bAoe', s2, 118, R + s1 * .95) }
 $('act').classList.toggle('af', af); $('act').style.width = $('act').style.height = ext + 'px';
 const cm = CTLM(), cl = $('ctl'); cl.classList.toggle('c1', cm === 1); cl.classList.toggle('c2', cm === 2);
 // pedals sit in the bottom-right corner; the action wheel moves up to sit on top of them
 if (cm) { const shp = !tab && H < 430; $('bGas').style.width = shp ? '76px' : ''; $('bGas').style.height = shp ? '104px' : ''; $('bBrk').style.width = shp ? '66px' : ''; $('bBrk').style.height = shp ? '78px' : '';
  const pd = $('pedals'), ph2 = (cm === 1 ? $('bGas') : $('bBrk')).offsetHeight || (tab ? 156 : 132), pw = pd.offsetWidth || (cm === 1 ? 184 : 80);
  // tall screens: the wheel sits on top of the pedals; short phone screens: it moves left of them so it never reaches the gauges and map
  if (H - ph2 - ext > (tab ? 150 : 120)) { $('act').style.bottom = `calc(max(14px, var(--sb)) + ${ph2 + (tab ? 14 : 8)}px)`; $('act').style.right = `calc(max(16px, var(--sr)) + ${tab ? 6 : 0}px)` }
  else { // 0.13.8 short phone screens: two tidy rows right above the pedals (Asphalt, Mario Kart Tour) instead of the wheel drifting into the road
   const ar = ap.getBoundingClientRect(), mr = $('mini').getBoundingClientRect(), top = mr.height ? (mr.bottom - ar.top) / UIS + 8 : 72, bot = 14 + ph2 + 8;
   const av = H - bot - top, L = clamp(av * .55, 44, 64), U = clamp(av - L - 6, 36, 54), m = L * .84, g = 8;
   const lo = derby ? [['bTurbo', L], ['bHb', m]] : af ? [['bTurbo', L], ['bHb', m]] : [['bFire', L], ['bTurbo', m], ['bHb', m]], up = derby ? ['bAoe'] : ['bRk', 'bAoe'];
   let ex = 0, ey = 0; const row = (list, b0) => { let r = 0; for (const [id, sz] of list) { const e = $(id); e.style.width = e.style.height = sz + 'px'; e.style.right = r + 'px'; e.style.bottom = b0 + 'px'; r += sz + g; ex = M.max(ex, r - g); ey = M.max(ey, b0 + sz) } };
   row(lo, 0); row(up.map(id => [id, U]), L + 6);
   $('act').style.width = ex + 'px'; $('act').style.height = ey + 'px';
   $('act').style.bottom = `calc(max(14px, var(--sb)) + ${ph2 + 8}px)`; $('act').style.right = `max(16px, var(--sr))`; { const fz = parseFloat(getComputedStyle($('feed')).zoom) || 1; $('feed').style.right = `calc((max(16px, var(--sr)) + ${ex + 12}px) / ${fz})` } requestAnimationFrame(feedLayout) } } else { $('act').style.bottom = ''; $('act').style.right = '' } }
{ const z = $('stickZ'), k = $('stick'), kn = k.querySelector('i');
 const put = e => { const p = appPt(e), R0 = STK.R; let dx = p.x - STK.cx, dy = p.y - STK.cy, d = M.hypot(dx, dy);   // 0.13.15: the stick stays put (Jacob, Dec 12: "lock the stick to position don't let it move"); it no longer follows the thumb
  inp.sm = M.min(1, d / R0); inp.sx = d ? dx / d : 0; inp.sy = d ? dy / d : 0; const kd = M.min(d, R0 * .62); kn.style.transform = `translate(${inp.sx * kd}px,${inp.sy * kd}px)` };
 z.addEventListener('pointerdown', e => { if (STK.id != null) return; e.preventDefault(); try { z.setPointerCapture(e.pointerId) } catch (_) {} STK.id = e.pointerId; stkPlace(STK.rest[0], STK.rest[1]); put(e); k.classList.add('act'); audio() });   // fixed stick: a touch steers from its own centre instead of moving it there
 z.addEventListener('pointermove', e => { if (e.pointerId === STK.id) put(e) });
 const up = e => { if (e.pointerId !== STK.id) return; STK.id = null; inp.sm = 0; kn.style.transform = ''; k.classList.remove('act'); stkPlace(STK.rest[0], STK.rest[1]) };
 for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(v, up) }
const kname = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
addEventListener('keydown', e => { const k = kname(e); if (e.repeat) { if (k === 'q') kb.Q = 1; return } if (k === 'q') { const now = performance.now(); if (now - (lastTap.kq || 0) < 320) inp.rkC = 1; lastTap.kq = now } if (k === 'Tab') e.preventDefault(); kb[k] = 1; audio(); if ((k === 'p' || k === 'Escape') && G && !G.demo && !G.ended) paused ? resume() : pause(); if (k === 'c' && G && !G.demo) camNext(); if (k.startsWith('Arrow') || k === ' ') e.preventDefault() });
addEventListener('keyup', e => { const k = kname(e); kb[k] = 0; if (k === 'q') kb.Q = 0 });
addEventListener('blur', () => { for (const k in kb) kb[k] = 0 });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (musEl) musEl.pause() } else if (musEl && S.set.music) musEl.play().catch(() => {}) });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointerdown', () => audio(), {passive: true});
// iPhones only count touchend and click as a real tap for starting sound
addEventListener('touchend', () => audio(true), {passive: true, capture: true}); addEventListener('click', () => audio(true), {capture: true}); addEventListener('keydown', () => audio(true), {capture: true});   // the taps iPad Safari accepts for starting sound

// ================= GAMEPAD: drive with a controller, the touch buttons swap for a button map =================
const GP = {idx: -1, hint: null, on: 0, prev: [], ps: 0, map: '', mute: [], was: 0, el: null, sig: '', dir: '', rep: 0};
function gpOn(p) { GP.on = 1; GP.ps = !/xbox|xinput|045e/i.test(p.id) && /054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id); $('app').classList.add('gp'); GP.map = ''; if (G && !G.demo) $('gpm').classList.remove('hide') }
function gpOff() { if (!GP.on) return; GP.on = 0; gpHint(null); $('app').classList.remove('gp'); $('gpm').classList.add('hide'); inp.gpS = inp.gpT = 0; gpFocus(null); document.querySelectorAll('.gpf').forEach(e => e.classList.remove('gpf')) }
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') gpOff() }, {passive: true});
const GL = () => GP.kb ? {A: 'Enter', B: 'Esc', X: 'X', Y: 'Space', RB: 'E', LB: 'Q', RT: 'W', LT: 'S'} : GP.ps ? {A: '✕', B: '○', X: '□', Y: '△', RB: 'R1', LB: 'L1', RT: 'R2', LT: 'L2'} : {A: 'A', B: 'B', X: 'X', Y: 'Y', RB: 'RB', LB: 'LB', RT: 'RT', LT: 'LT'};
// controller strip: one slim row along the bottom. Driving buttons show for the first few seconds (and whenever you pause), the weapons stay, each with its own cooldown
function gpHud(me) {
 if (!GP.on || !G || G.demo) { $('gpm').classList.add('hide'); return } const el = $('gpm'); el.classList.remove('hide'); const g = GL(), sp = spOf(me.i);
 const ch = (k, cls, t, cd, note) => `<div class="gc${cd > 0 ? ' cd' : ''}"><i class="${cls}" style="--p:${cd > 0 ? M.round((1 - cd) * 36) * 10 : 360}deg">${k}</i><span>${t}</span>${note ? `<b>${note}</b>` : ''}</div>`;
 const drive = ch(g.A, 'A', 'Gas', 0) + ch(g.LT, '', 'Brake', 0) + ch(g.B, 'B', 'Boost', 0) + ch(g.LB, '', 'Drift', 0) + ch('▲', '', 'Camera', 0) + ch('▼', '', 'Look Back', 0) + ch('RS', '', 'Swing / Zoom', 0);
 let arms = '';
 if (G.guns) { const h = wOf(me.lo && me.lo.hood) || WK.gat, rf = me.roofW, rr = me.rearW;
  arms += ch(g.RT, '', h.n, 0, S.set.afH !== 0 ? 'AUTO' : '');
  if (rf) arms += ch(g.Y, 'Y', rf.n, me.roofT > 0 && rf.rate > .5 ? clamp(me.roofT / rf.rate, 0, 1) : 0, S.set.afR !== 0 ? 'AUTO' : '');
  else arms += ch(g.Y, 'Y', sp[1], me.spCD > 0 ? clamp(me.spCD / me.spMax, 0, 1) : 0, me.spCD > 0 ? M.ceil(me.spCD) + 's' : '');
  if (rr) arms += ch(g.RB, '', rr.n, me.rearCD > 0 ? clamp(me.rearCD / (me.rearMax || rr.cd), 0, 1) : 0, me.rearCD > 0 ? M.ceil(me.rearCD) + 's' : '') }
 arms += ch(g.X, 'X', 'Shockwave', me.aoeCD > 0 ? clamp(me.aoeCD / AOE_CD, 0, 1) : 0, me.aoeCD > 0 ? M.ceil(me.aoeCD) + 's' : '');
 const full = G.t < 7 || paused, h = `<div class="gg">${arms}</div>` + (full ? `<div class="gg gd">${drive}</div>` : '');
 if (h !== GP.map) { GP.map = h; el.innerHTML = h } }
// ---- menus: directional focus. The Studio Pad Kit's spatial logic (jss-pad.js) built in here, so this game runs one navigator:
// the D-pad or left stick moves the gold frame to the nearest button that way, A presses it, B goes back, LB / RB switch tabs,
// left / right nudge sliders, the right stick scrolls lists (and turns the car in the Garage and Arcade). After A the frame stays on
// the same button, also when the page redraws it (matched by id, data attributes and label)
const GP_SEL = 'button, [role=button], [role=tab], [data-go], [data-pad], input[type=range]', GP_TAB = '[role=tab], .tabs > button';
function gpVis(e) {
 if (!e || e.disabled || e.closest('.hide')) return false; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
 const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.pointerEvents === 'none') return false;
 // only what is really on top: the middle of the button must hit-test to it (skips buttons under a modal or a scroll box's edge)
 const h = document.elementFromPoint(M.min(innerWidth - 1, M.max(0, r.left + r.width / 2)), M.min(innerHeight - 1, M.max(0, r.top + r.height / 2))); return !!h && (h === e || e.contains(h) || h.contains(e)) }
function gpItems() { const out = []; for (const e of $('app').querySelectorAll(GP_SEL)) if (!out.some(o => o.contains(e)) && gpVis(e)) out.push(e); return out }
const gpSig = e => e.id ? '#' + e.id : e.tagName + [...e.attributes].filter(a => a.name.startsWith('data-') || a.name === 'aria-label').map(a => a.name + '=' + a.value).join() + '|' + (e.textContent || '').trim().slice(0, 30);
const gpC = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return ROT ? [y, -x] : [x, y] };   // centre in game space (the page turns 90° on an upright phone)
const gpY = r => ROT ? [-r.right, -r.left] : [r.top, r.bottom];
function gpFocus(e) { if (GP.el && GP.el !== e) GP.el.classList.remove('gpf'); GP.el = e || null; if (e) { e.classList.add('gpf'); GP.sig = gpSig(e) } }
function gpScroller(e) { while (e && e !== $('app')) { if (e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement } return null }
function gpMove(list, d) {
 const cur = GP.el; if (!cur || !list.includes(cur)) { gpFocus(list[0]); return }
 const [ax, ay] = gpC(cur), dx = d === 'l' ? -1 : d === 'r' ? 1 : 0, dy = d === 'u' ? -1 : d === 'd' ? 1 : 0; let best = null, bs = 1e9;
 for (const b of list) { if (b === cur) continue; const [bx, by] = gpC(b), px = bx - ax, py = by - ay, al = px * dx + py * dy; if (al <= 4) continue;
  const off = M.abs(px * dy) + M.abs(py * dx); if (off > al * 2.2) continue; const s = al * 2 + off * 1.5; if (s < bs) { bs = s; best = b } }
 if (!best && list.length > 1 && list.every(b => { const [bx, by] = gpC(b); return dy ? M.abs(bx - ax) < 40 : M.abs(by - ay) < 30 })) {   // wrap round a single row or column
  const s = list.slice().sort((p, q) => dy ? (gpC(p)[1] - gpC(q)[1]) * dy : (gpC(p)[0] - gpC(q)[0]) * dx); if (s[0] !== cur) best = s[0] }
 if (best) { gpFocus(best); sfx.click() } }
function gpPress(e) { audio(); if (e.tagName !== 'INPUT') e.click() }
function gpNudge(e, d) { const st = parseFloat(e.step) || 1; e.value = clamp(parseFloat(e.value) + (d === 'r' ? st : -st), parseFloat(e.min), parseFloat(e.max)); e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})) }
// menu prompts (0.16.1): a small strip in the corner says what A, B and LB / RB do on this page, in the pad's own symbols
const gpBack = list => list.find(e => e.id === 'mClose') || list.find(e => e.matches('[data-go=title],#gBack,#pRes,#rNext,#hlM'));
function gpHint(list) { const el = $('gph'); if (!el) return; if (!GP.on || !list) { if (GP.hint !== '') { GP.hint = ''; el.classList.add('hide') } return }
 const g = GL(), b = gpBack(list), tabs = list.filter(e => e.matches(GP_TAB)).length > 1, ch = (k, cls, t) => `<div class="gc"><i class="${cls}">${k}</i><span>${t}</span></div>`;
 const h = (list.length ? ch(g.A, 'A', 'Select') : '') + (b ? ch(g.B, 'B', b.id === 'mClose' ? 'Close' : b.id === 'pRes' ? 'Resume' : b.id === 'rNext' ? 'Continue' : 'Back') : '') + (tabs ? ch(g.LB + ' ' + g.RB, '', 'Tabs') : '');
 if (h !== GP.hint) { GP.hint = h; el.innerHTML = h; el.classList.toggle('hide', !h) } }
function gpMenu(p, on, hit, dt, fresh) {
 const list = gpItems(); gpHint(list); if (!list.length) { gpFocus(null); return }
 if (!GP.el || !list.includes(GP.el)) {   // first look, a new page, or the page redrew the button: find it again, else the page's main button
  const s2 = GP.sig.split('|')[0]; let n = GP.sig ? list.find(e => gpSig(e) === GP.sig) || (s2.includes('=') ? list.find(e => gpSig(e).split('|')[0] === s2) : null) : null;
  if (!n && GP.el && GP.el.isConnected) { const sc = gpScroller(GP.el); if (sc) n = list.find(e => sc.contains(e)) }   // scrolled out of view: the nearest one still in the box
  n = n || list.find(e => e.matches('#pRes,#rNext,#qGo,#aGo,#hlG,.btn.feat')) || list.find(e => /(^|\s)on(\s|$)/.test(e.className) && !e.matches(GP_TAB)) || list[0]; gpFocus(n) }
 const ax = p.axes[0] || 0, ay = p.axes[1] || 0, rx = M.abs(p.axes[2] || 0) > .2 ? p.axes[2] : 0, ry = M.abs(p.axes[3] || 0) > .2 ? p.axes[3] : 0;
 const d = on(12) || ay < -.6 ? 'u' : on(13) || ay > .6 ? 'd' : on(14) || ax < -.6 ? 'l' : on(15) || ax > .6 ? 'r' : '';
 if (d) { const go = () => { if (GP.el && GP.el.matches('input[type=range]') && (d === 'l' || d === 'r')) gpNudge(GP.el, d); else gpMove(list, d) };
  if (d !== GP.dir) { GP.dir = d; GP.rep = .35; if (!fresh) go() } else if ((GP.rep -= dt) <= 0) { GP.rep = .13; go() } } else GP.dir = '';
 // the right stick: up / down scrolls the list, left / right turns the car in the Garage and Arcade
 const box = GP.el && gpScroller(GP.el) || ['mBody', 'gBody', 'cEv', 'qBody'].map($).find(e => e && gpVis(e.querySelector(GP_SEL) || e) && e.scrollHeight > e.clientHeight + 4);
 if (ry && box) box.scrollTop += ry * dt * 900 / UIS;
 else if (box && GP.el && box.contains(GP.el)) { const [et, eb] = gpY(GP.el.getBoundingClientRect()), [bt, bb] = gpY(box.getBoundingClientRect()), m = M.min((eb - et) * 1.3, (bb - bt) * .3), k = M.min(1, dt * 12);   // keep a row of room round the frame so the next row can be reached
  if (eb > bb - m) box.scrollTop += (eb - (bb - m)) * k / UIS; else if (et < bt + m) box.scrollTop -= (bt + m - et) * k / UIS }
 if (rx) { if (arcOn && !$('sArc').classList.contains('hide')) aYaw += rx * dt * 2.6; else if (garOn && !$('sGar').classList.contains('hide')) gYaw += rx * dt * 2.6 }
 if (fresh) return;   // the first touch of the pad only shows the frame
 if (hit(0) && GP.el) { GP.sig = gpSig(GP.el); gpPress(GP.el) }
 if (hit(1)) { const b = gpBack(list); if (b) gpPress(b) }
 if (hit(4) || hit(5)) { const t = list.filter(e => e.matches(GP_TAB)); if (t.length > 1) { let i = t.findIndex(e => e.classList.contains('on') || e.getAttribute('aria-selected') === 'true'); i = (i + (hit(5) ? 1 : -1) + t.length) % t.length; gpFocus(t[i]); gpPress(t[i]) } }
 if (hit(9)) { if (paused && !$('sPause').classList.contains('hide')) resume(); else if (GP.el) { GP.sig = gpSig(GP.el); gpPress(GP.el) } } }
const KBN = {0: ['Enter', ' '], 1: ['Escape', 'Backspace'], 4: ['q'], 5: ['e'], 12: ['ArrowUp', 'w'], 13: ['ArrowDown', 's'], 14: ['ArrowLeft', 'a'], 15: ['ArrowRight', 'd']};
/* a quick tap (Steam's key taps can be shorter than a frame) is kept until the next frame reads it */
const KBT = {}; addEventListener('keydown', e => { KBT[kname(e)] = 1 });
function kbPad() { const b = [], ae = document.activeElement, typing = !!ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' && ae.type !== 'range'); for (let i = 0; i < 17; i++) b.push({value: !typing && KBN[i] && KBN[i].some(k => (kb[k] || KBT[k]) && !(k === 'Escape' && paused)) ? 1 : 0}); for (const k in KBT) delete KBT[k]; return {index: -2, id: 'keyboard', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: b} }
function gpPoll(dt = 1 / 60) {
 if (SHOWCASE) return;   // the gallery's attract demo is bot-played and never reacts to the pad
 const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(q => q && q.connected && q.buttons.length) : [];
 // 0.16.2: read the pad you are pressing, not just the first one listed (Steam and some drivers list an idle virtual pad first, and then nothing selected)
 /* 0.16.4: a pad takes over when a button is newly pressed or the left stick newly moves (a stuck button or a drifting stick no longer steals it).
    The keyboard counts as a pad in menus too: Steam often turns the controller into arrow keys and Enter on the desktop, and then nothing selected */
 const pp = GP.pp || (GP.pp = {}); let act = null;
 for (const q of pads) { const n = q.buttons.filter(b => b.value > .45).length + (M.abs(q.axes[0] || 0) > .35) + (M.abs(q.axes[1] || 0) > .35); if (n > (pp[q.index] || 0) && !act) act = q; pp[q.index] = n }
 const kp = kbPad(), kn = kp.buttons.filter(b => b.value).length; if (kn > (GP.kn || 0) && !act) act = kp; GP.kn = kn;
 if (act && act.index !== GP.idx) { GP.idx = act.index; GP.prev = []; GP.mute = []; GP.kb = act === kp; if (GP.on) gpOn(act) }
 const p = GP.idx === -2 ? kp : pads.find(q => q.index === GP.idx) || pads.find(q => q.mapping === 'standard') || pads[0] || null;
 if (!p) { if (GP.on) gpOff(); GP.was = 0; return }
 const raw = i => p.buttons[i] ? p.buttons[i].value : 0, v = i => GP.mute[i] ? 0 : raw(i), on = i => v(i) > .45, hit = i => on(i) && !GP.prev[i], ax = p.axes[0] || 0, ay = p.axes[1] || 0;
 const any = p.buttons.some(b => b.value > .45) || M.abs(ax) > .35 || M.abs(ay) > .35, fresh = any && !GP.on; if (fresh) gpOn(p);
 const inMatch = !!(G && !G.demo && !paused && !G.ended && $('sRes').classList.contains('hide') && $('sModal').classList.contains('hide'));
 if (p === kp && inMatch) { if (GP.on) gpOff(); GP.was = 1; GP.prev = p.buttons.map(b => b.value > .45); return }   /* in a match the keys drive the car directly */
 if (inMatch && !GP.was) { GP.mute = p.buttons.map(b => b.value > .45); gpFocus(null) }   // a button still held from the menu (A on Resume) waits for its release
 if (!inMatch && GP.was) { inp.fire = inp.boost = inp.hb = inp.back = inp.gpSp = 0 }   // leaving the match lets go of everything the pad held
 for (let i = 0; i < GP.mute.length; i++) if (GP.mute[i] && !(raw(i) > .45)) GP.mute[i] = false;
 if (GP.on) {
  if (inMatch) { gpHint(null);
   const sn = M.max(0, M.min(1, (M.abs(ax) - .12) / .84)), gas = raw(0) > .45; inp.gpS = M.sign(ax) * (sn * .55 + sn * sn * .45);   /* fine near the centre, full lock just before the rim */
   inp.gpT = (gas ? 1 : 0) - v(6); if (M.abs(ay) > .5 && !gas && v(6) < .05) inp.gpT = -ay;   /* A held since the menu still counts as gas */
   inp.fire = v(7) > .25 ? 1 : 0; inp.boost = on(1) ? 1 : 0; inp.hb = on(4) ? 1 : 0; inp.back = on(10) || on(13) ? 1 : 0; if (hit(2)) inp.aoe = 1;   // 0.18.0 map (Jacob, 24 Dec: the trigger shoots): RT guns, LT brake, RB rear weapon, LB drift, A gas, B boost, X shockwave, Y turret, D-pad up camera, down look back
   if (hit(5)) { const now = performance.now(); if (now - (GP.xT || 0) < 320) inp.rkC = 1; GP.xT = now; inp.rk = 1 }
   inp.gpSp = on(3) ? 1 : 0; if (hit(8) || hit(12)) camNext(); if (hit(9)) pause();
   // right stick: swing the camera round the car and zoom (up closer, down wider), like a mouse drag and the wheel; R3 resets the view.
   // In the cockpit it looks round the cab instead
   const rx = M.abs(p.axes[2] || 0) > .2 ? p.axes[2] : 0, ry = M.abs(p.axes[3] || 0) > .2 ? p.axes[3] : 0;
   if (rx || ry) { if (KP.on) ckLook(rx * dt * 2.2, ry * dt * 1.4, 1); else { camAdj.orb = angN(camAdj.orb - rx * dt * 2.4); S.set.camZ = clamp((S.set.camZ || 1) * (1 + ry * dt * 1.3), .55, 2.4); camAdj.save = 1 } camAdj.idle = 0 }
   if (hit(11)) { if (!KP.on) { S.set.camZ = 1; S.set.camH = 0; camAdj.save = 1 } camAdj.orb = 0; camAdj.pit = 0 }
  } else { inp.gpS = inp.gpT = 0; gpMenu(p, on, hit, dt, fresh) } }
 GP.was = inMatch ? 1 : 0; GP.prev = p.buttons.map(b => b.value > .45) }

// ================= SIZE: landscape only, edge to edge =================
function vpSize() { const vv = window.visualViewport, ws = [innerWidth, document.documentElement.clientWidth], hs = [innerHeight, document.documentElement.clientHeight]; if (vv && M.abs((vv.scale || 1) - 1) < .01) { ws.push(vv.width); hs.push(vv.height) } return [M.round(M.min(...ws.filter(v => v > 50))), M.round(M.min(...hs.filter(v => v > 50)))] }
function resize() {
 const [iw, ih] = vpSize(), a = $('app'); ROT = ih > iw; W = ROT ? ih : iw; H = ROT ? iw : ih;
 const tabL = M.min(iw, ih) >= 600 && !!(AS_TAB || matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window);
 // tablets (0.12.10): menus and HUD were laid out at the phone's size on the iPad's bigger screen, so the whole page is laid out
 // for a ~600 px tall screen and scaled up (iPad mini about 1.24x, 13 inch iPad 1.4x). The 3D view draws at the same pixel count as before
 UIS = tabL ? +clamp(H / 600, 1, 1.4).toFixed(3) : 1; W = M.round(W / UIS); H = M.round(H / UIS);
 a.style.width = W + 'px'; a.style.height = H + 'px'; a.style.transform = (ROT ? `translateX(${iw}px) rotate(90deg)` : '') + (UIS > 1 ? ` scale(${UIS})` : ''); a.classList.toggle('rot', ROT); a.classList.toggle('short', H < 520);
 a.classList.toggle('tab', tabL); a.classList.toggle('uis', UIS > 1); a.style.setProperty('--vh', H / 100 + 'px'); requestAnimationFrame(() => typeof fitTitle === 'function' && fitTitle());
 const LK = window.JSS_DEV && JSS_DEV.lock, base = LK ? JSS_DEV.dpr : M.min(window.devicePixelRatio || 1, IS_PC ? (WEAK ? 1.25 : 2) : IS_TAB ? 1.5 : 1.2); DPR = +(base * RS).toFixed(3); if (S.set.q === 1) DPR = M.min(DPR, 1); if (S.set.q >= 2) DPR = base; if (!IS_PC && S.set.q < 2 && (() => { try { return G && G.demo } catch (e) { return false } })()) DPR = M.min(DPR, 1); DPR = +(DPR * UIS).toFixed(3);   // phones and tablets: the attract match behind the menu draws at a lower resolution, so the menu stays smooth
 // only rebuild the drawing surface when the size or sharpness really changed: setting a canvas size, even to the same value,
 // blanks it, and iPad Safari reports many tiny viewport changes (that was the flicker, and the churn could crash it)
 const key = W + 'x' + H + '@' + DPR; if (RD && key !== RSZK) { RSZK = key; RD.setPixelRatio(DPR); RD.setSize(W, H, false); RD.shadowMap.enabled = false; if (COMP) { COMP.setPixelRatio(DPR); COMP.setSize(W, H) } } CAM.aspect = W / H; CAM.updateProjectionMatrix(); stickLayout() }
var RSZK = '', rzT = 0;
// viewport changes come in bursts: settle them into one resize
function resizeSoon() { clearTimeout(rzT); rzT = setTimeout(resize, 120) }
function applyQ() { resize() }   // only the drawing resolution changes, so no shader rebuilds (those caused hitches)
addEventListener('resize', resizeSoon); addEventListener('orientationchange', () => { resizeSoon(); setTimeout(resize, 400) }); if (window.visualViewport) visualViewport.addEventListener('resize', resizeSoon); for (const t of [100, 600, 1500]) setTimeout(resize, t);

// glow pass for capable hardware: bright things bleed light (tracers, fire, neon, lava)
let COMP = null;
function mkComp() { const rt = new THREE.WebGLRenderTarget(W * DPR, H * DPR, {type: THREE.HalfFloatType, samples: window.JSS_DEV ? JSS_DEV.msaa : 4}); COMP = new EffectComposer(RD, rt); COMP.setPixelRatio(DPR); COMP.setSize(W, H); COMP.addPass(new RenderPass(SC, CAM)); COMP.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), .55, .5, .82)); COMP.addPass(new OutputPass()) }

// ================= LOOP =================
let HOLD = 0, PROF = null, RS = window.JSS_DEV && JSS_DEV.lock ? 1 : WEAK ? .9 : IS_PHONE ? .92 : 1, upT = 0, RSUP = 0, lkSlow = 0;   // RSUP: how many times the sharpness went back up (capped, so it can't bounce up and down on a 60 Hz iPad)
  // RS: auto-resolution scale // HOLD: the loading screen is up, draw but don't run the match
let fpsV = 0, fpsM = null, demoQ = false, last = performance.now(), slow = 1 / 60, qT = 0, fpsN = 0, fpsT = 0, fpsEl = null;
// rough graphics memory in MB (pictures, shapes and the screen itself), shown with the frame rate. The iPad mini 6 budget is 250 MB
function vramOf(R, scene, main) { const P = R.properties, seen = new Set(); let tex = 0, geo = 0;
 const up = t => { try { return !!P.get(t).__webglTexture } catch (e) { return false } };
 const addT = t => { if (!t || !t.isTexture || seen.has(t.source || t) || !up(t)) return; seen.add(t.source || t); const im = t.image || {}, w = im.naturalWidth || im.width || 0, h = im.naturalHeight || im.height || 0, d = im.depth || 1; if (!w || !h) return;
  const b = t.type === THREE.HalfFloatType ? 8 : t.type === THREE.FloatType ? 16 : 4, mip = t.generateMipmaps && t.minFilter !== THREE.LinearFilter && t.minFilter !== THREE.NearestFilter ? 4 / 3 : 1; tex += w * h * d * b * mip * (t.isCubeTexture ? 6 : 1) };
 const gs = new Set(); scene.traverse(o => { if (o.geometry && !gs.has(o.geometry)) { gs.add(o.geometry); const g = o.geometry; for (const k in g.attributes) geo += g.attributes[k].array.byteLength; if (g.index) geo += g.index.array.byteLength }
  if (o.material) for (const m of [].concat(o.material)) for (const k in m) addT(m[k]) });
 addT(scene.environment); addT(scene.background); if (main) { for (const k in ENVC) addT(ENVC[k]); for (const k in TEX) addT(TEX[k]) }
 const cv = R.domElement, ca = R.getContextAttributes ? R.getContextAttributes() || {} : {}, fb = cv.width * cv.height * (ca.antialias ? 40 : 12) + (ca.preserveDrawingBuffer ? cv.width * cv.height * 4 : 0) + (main && COMP ? cv.width * cv.height * 16 : 0);
 return {tex, geo, fb} }
// 0.12.10 laptop check: on the garage pages this left out the garage's own 3D view (about 40 MB shown, about 88 MB real), so it is added in
function vram() { if (!RD) return null; const a = vramOf(RD, SC, 1), wp = typeof W3 !== 'undefined' && W3.parts && W3.parts(), b = wp ? vramOf(wp.R, wp.scene, 0) : {tex: 0, geo: 0, fb: 0};
 const tex = a.tex + b.tex, geo = a.geo + b.geo, fb = a.fb + b.fb;
 return {mb: M.round((tex + geo + fb) / 1e6), tex: M.round(tex / 1e6), geo: M.round(geo / 1e6), screen: M.round(fb / 1e6)} }
window.JSS_VRAM = vram;
() => RD ? {tex: RD.info.memory.textures, geo: RD.info.memory.geometries, draws: RD.info.render.calls, tris: RD.info.render.triangles, dpr: DPR, glow: QL < 2 && !!COMP, cars: G && G.cars ? G.cars.length : 0, demo: !!(G && G.demo)} : null;
// Visual Editor hook (studio playtest captures): window.__mi.tick(dt) steps and draws one frame by hand while __mi.manual is on
window.__mi = {manual: false, get G() { return G }, get R() { return RD }, get IN() { return inp }, tick(dt) { stepFrame(dt, dt) }};
/* 0.13.19 60 fps lock (Jacob, Dec 12: "ensure that this game is locked to 60 fps at all times"): on 90, 120 and 144 Hz screens the extra
   refreshes are skipped, so the game steps and draws 60 times a second everywhere. nextF is when the next frame is due */
let nextF = 0;
function frame(now) {
 requestAnimationFrame(frame);
 if (now < nextF - 4) return; nextF += 1000 / 60; if (nextF < now - 1000 / 60) nextF = now;   /* fixed 60 a second grid; after a stall it starts again from now */
 LODB = 0;
 const raw = (now - last) / 1000, dt = M.min(1 / 20, raw); last = now; if (!RD) return;
 if (window.__mi.manual) return;
 stepFrame(raw, dt);
}
// Frame Counter: counts every screen, including the Garage, Quick Match and Arcade pages (their 3D car view is drawn by the garage renderer)
function fpsTick(raw, ri) {
 if (!S.set.fps) { if (fpsEl) { fpsEl.remove(); fpsEl = null } return }
 fpsN++; fpsT += raw; if (fpsT <= .5) return;
 if (!fpsEl) { fpsEl = document.createElement('div'); fpsEl.style.cssText = 'position:fixed;left:50%;bottom:4px;z-index:9999;font:12px monospace;color:#0f0;background:#000a;padding:2px 6px;transform:translateX(-50%);pointer-events:none'; document.body.appendChild(fpsEl) }
 fpsEl.textContent = M.round(fpsN / fpsT) + ' fps · Q' + QL + (ri ? ' · ' + ri.calls + ' calls · ' + (ri.triangles / 1000 | 0) + 'k tris' : '');
 if ((fpsV = (fpsV + 1) % 6) === 1) try { fpsM = vram() } catch (e) { fpsM = null }
 if (fpsM) fpsEl.textContent += ' · ~' + fpsM.mb + ' MB (pics ' + fpsM.tex + ', shapes ' + fpsM.geo + ', screen ' + fpsM.screen + ')';
 if (ri && ri.tex !== undefined) fpsEl.textContent += ' · garage view ' + ri.tex + ' pics, ' + ri.geo + ' shapes';
 fpsN = fpsT = 0 }
let jcpOn = false;
function stepFrame(raw, dt) {
 { const dm = !IS_PC && !!(G && G.demo); if (dm !== demoQ) { demoQ = dm; applyQ() } }
 if (BOOT) return;   // nothing to see behind the start-up load screen: leave the CPU to the loader
 gpPoll(dt);
 const solid = ['sCareer', 'sQuick', 'sGar', 'sArc'].some(s => !$(s).classList.contains('hide'));
 { const jcp = !!(G && !G.demo && !G.ended && !paused && !solid && G.state !== 'intro' && G.state !== 'count' && G.state !== 'over' && !$('hud').classList.contains('hide')); if (jcp !== jcpOn) { jcpOn = jcp; window.jssCursor && jssCursor.play(jcp) } }
 if (garOn || arcOn) garDraw(dt);
 if (solid) { let inf = null; try { inf = garOn && window.W3 && W3.info ? W3.info() : null } catch (e) {} fpsTick(raw, inf); return }
 // auto quality: step the resolution (and then shadows) down if frames run slow, back up if there is room
 // auto resolution: every second, nudge the drawing resolution down when frames run slow and back up when there is room.
 // small steps, so the picture softens gradually instead of jumping
 // family devices (JSS_DEV.lock): the resolution is fixed at launch and never changes; if frames stay slow the glow switches off once instead
 if (window.JSS_DEV && JSS_DEV.lock) { if (G && !paused && !HOLD && raw < .2 && QL < 2) { slow += (raw - slow) * .08; lkSlow = slow > 1 / 45 ? lkSlow + raw : 0; if (lkSlow > 3) { QL = 2; lkSlow = 0 } }
  else if (G && G.mode === 'city' && !paused && !HOLD && raw < .2 && QL === 2 && RS > .84) { slow += (raw - slow) * .08; lkSlow = slow > 1 / 40 ? lkSlow + raw : 0; if (lkSlow > 4) { RS = .84; lkSlow = 0; applyQ() } } }   // Scrap City on a family device: if it is still slow with the glow off, drop the sharpness one step, once
 else if (G && !paused && !HOLD && raw < .2 && S.set.q === 0) { slow += (raw - slow) * .08; qT += raw; if (qT > 1) { qT = 0;
  if (slow > 1 / 52 && RS > .72) { RS = M.max(.72, RS - (slow > 1 / 35 ? .08 : .04)); upT = 0; applyQ() } else if (slow < 1 / 58.5) { upT++; if (upT >= 10 && RS < 1 && RSUP < 2) { RS = M.min(1, RS + .05); upT = 0; RSUP++; applyQ() } } else upT = 0; QL = RS > .9 ? 0 : RS > .75 ? 1 : 2 } }
 const t0 = PROF ? performance.now() : 0;
 if (HOLD) { if (G && G.me) camFollow(1 / 30) } else tick(dt);
 if (!G) camFollow(dt);
 try { blobStep() } catch (e) {}
 const t1 = PROF ? performance.now() : 0;
 if (HOLD && LDSKIP) { fpsTick(raw, null); return }
 if (HI() && QL < 2 && !(G && G.demo)) { if (!COMP) mkComp(); COMP.render() } else RD.render(SC, CAM);   // 0.16.1: the attract match behind the menus skips the glow pass
 if (PROF) { const t2 = performance.now(); PROF.n++; PROF.tick += t1 - t0; PROF.draw += t2 - t1; PROF.frame += raw * 1000; PROF.calls += RD.info.render.calls; PROF.tris += RD.info.render.triangles; if (raw > .033) PROF.slow++ }
 fpsTick(raw, RD.info.render)
}
/* 0.14.3: the mid-game stall guard (0.13.19, 0.14.2) is gone. Jacob, Dec 12: "random short load screens", "a loading screen showed up when
   I changed view to cockpit", "more loading screens during gameplay". Loading screens now only cover loading a match or the city; slow
   stretches in play are handled quietly by the auto resolution above, and the known hitches are moved behind the opening load instead */
resize(); buildArena(ARENAS[M.random() * ARENAS.length | 0]); requestAnimationFrame(frame);
const lastLd = LAST_LD;
bootLoad().catch(e => { console.error(e); BOOT = 0 }).then(() => { toTitle(); hideLoad(); if (lastLd) modal(`<h2>The Game Closed Last Time</h2><p>It stopped while loading: <b>${lastLd.replace(/[<>&]/g, '')}</b></p><p class="mut">Tell Claude this step and it can fix that part.</p><button class="btn" onclick="document.getElementById('sModal').classList.add('hide')">OK</button>`) });
// Showcase mode (#showcase): used by the studio's Game Showcase page. Arcade-style attract demo of the headline mode,
// Scrap City free roam: a demo driver takes your car, hunts traffic, rams, boosts, hits ramps and uses every weapon, with a
// caption the first time each thing happens (wrecks, gang turf, Parking Enforcement, mayhem combos, power-ups, specials).
if (/showcase/.test(location.hash)) { document.documentElement.classList.add('showcase');
 // the showcase keeps its title card up until the city is really running (sc-wait), not just while the page is still loading it
 document.documentElement.classList.add('sc-wait'); const scW = setInterval(() => { if (G && G.mode === 'city' && G.me && $('load').classList.contains('out')) { document.documentElement.classList.remove('sc-wait'); clearInterval(scW) } }, 250);
 const cap = (t, s = '') => { try { if (parent !== window) parent.postMessage({ jssCap: { t, s } }, '*') } catch (e) { } };
 let seen = {}, last = 0, started = 0, pend = [];
 const once = (k, t, s) => { if (seen[k]) return; seen[k] = 1; pend.push([t, s]) };
 const scCity = () => { seen = {}; pend = [['Scrap City', 'Free roam: an open city to wreck']];
  // show it off in a fully upgraded top-tier car (in memory only: the showcase never saves)
  const top = CARS.map((c, i) => [c, i]).filter(([c]) => !c.retired && !c.legacy && c.price).sort((a, b) => b[0].price - a[0].price).slice(0, 6), k = pick(top)[1];
  S.car = k; S.up[k] = Object.assign(up0(), {engine: 3, armor: 3, tires: 2, spikes: 1, exhaust: 2, susp: 2, guns: 3, rockets: 2, special: 2, turbo: 3}); S.cos[k] = Object.assign(cos0(k), S.cos[k] || {}); if (!Array.isArray(S.sv[k])) S.sv[k] = sv0(); if (S.ff[k] === undefined) S.ff[k] = 0;
  return startCity(0) };
 // the demo driver
 const DP = { tgt: null, tT: 0, rev: 0, st: 0, lt: 0, spT: 4, aoeT: 9, P: null, Q: null };
 const _pi = playerInput; playerInput = function (c) { if (!G || G.mode !== 'city' || c !== G.me) return _pi.apply(this, arguments);
  const ip = c.inp, dt = M.min(.1, M.max(0, G.t - DP.lt)); DP.lt = G.t; if (!c.alive) return; const v = M.hypot(c.vx, c.vz);
  if (c.hp < c.hpMax * .35) c.hp = c.hpMax * .6; // the demo driver never goes down
  DP.tT -= dt; if (!DP.tgt || !DP.tgt.alive || DP.tT <= 0) { let best = null, bd = 1e9; for (const o of G.cars) { if (o === c || !o.alive) continue; const d = M.hypot(o.x - c.x, o.z - c.z) * (o.gang || o.cop ? .7 : 1); if (d < 75 && d < bd && cityLOS(c.x, c.z, o.x, o.z)) { bd = d; best = o } } DP.tgt = best; DP.tT = 3 + M.random() * 3 }
  let gx, gz; const t = DP.tgt;
  if (t) { const lead = clamp(M.hypot(t.x - c.x, t.z - c.z) / 25, 0, 1); gx = t.x + t.vx * lead; gz = t.z + t.vz * lead }
  else { const T = CT; if (!DP.P || !DP.Q) { const n0 = T.nodeAt(c.x, c.z), nb = T.nbrs(n0[0], n0[1]); DP.P = n0; DP.Q = nb.length ? pick(nb) : n0 }
   let ln = cityLane(DP.P, DP.Q), tt = (c.x - ln.ax) * ln.dx + (c.z - ln.az) * ln.dz;
   if (tt > ln.l - 7) { const nb = T.nbrs(DP.Q[0], DP.Q[1]).filter(q => q[0] !== DP.P[0] || q[1] !== DP.P[1]); DP.P = DP.Q; DP.Q = nb.length ? pick(nb) : DP.P; ln = cityLane(DP.P, DP.Q); tt = (c.x - ln.ax) * ln.dx + (c.z - ln.az) * ln.dz }
   const la = clamp(tt + 10 + v * .45, 2, ln.l); gx = ln.ax + ln.dx * la; gz = ln.az + ln.dz * la }
  const ang = angN(M.atan2(-(gz - c.z), gx - c.x) - c.h);
  ip.fire = 0; ip.boost = 0; ip.hb = 0;
  if (DP.rev > 0) { DP.rev -= dt; ip.thr = -1; ip.steer = DP.revS }
  else { ip.steer = clamp(ang * 2.4, -1, 1); ip.thr = M.abs(ang) > 1.4 && v > 12 ? .3 : 1; if (M.abs(ang) > 1.15 && v > 10) ip.hb = 1;
   if (M.abs(ang) < .16 && c.tank > 1 && (t || v < 30)) ip.boost = 1;
   if (ip.thr > .3 && v < 4) { DP.st += dt; if (DP.st > 1.2) { DP.rev = 1 + M.random() * .6; DP.revS = -M.sign(ang || 1); DP.st = 0; DP.tgt = null; DP.tT = 0; DP.P = null } } else DP.st = M.max(0, DP.st - dt * 2) }
  if (G.guns) { if (lockOn(c, AIM_ARC, GUN_RANGE * .9)) ip.fire = 1; ip.roof = c.roofW ? !!turretTarget(c, c.roofW.range || 50) : 0;
   if (c.rearW && (c.rearCD || 0) <= 0 && rearWants(c)) rearFire(c);
   DP.spT -= dt; if (DP.spT <= 0 && t && M.abs(ang) < .35 && !c.roofW) { if (special(c)) once('sp', 'Special Weapon', 'Every car has its own'); DP.spT = 7 + M.random() * 4 }
   DP.aoeT -= dt; if (DP.aoeT <= 0 && G.cars.some(o => o !== c && o.alive && M.hypot(o.x - c.x, o.z - c.z) < 9)) { if (shockwave(c)) once('aoe', 'Shockwave', 'Blast everything off you'); DP.aoeT = 12 } }
  if (c.boost && !c.wasB) sfx.turbo(); c.wasB = c.boost };
 const _cw = cityWreck; cityWreck = function (c, k) { if (k && k.me) { if (c.civ) once('civ', 'Wreck Traffic', 'Every wreck pays salvage'); else if (c.cop) once('cop', 'Ticket This', 'Take down Parking Enforcement'); else if (c.gang) once('gang', 'Gang Wreck', 'Two in their turf and they come for you') } return _cw.apply(this, arguments) };
 const _cc = cityCombo; cityCombo = function (pts, label) { const r = _cc.apply(this, arguments); if (G.cmb && G.cmb.x >= 2) once('cmb', 'Mayhem Combo', 'Chain the chaos to multiply the cash'); return r };
 setInterval(() => { if (BOOT) return; hideAll(); $('ctl').classList.add('hide'); const m = $('sModal'); if (m) m.classList.add('hide');
  if (!started) { started = 1; scCity(); return }
  if (!G || G.mode !== 'city') return;
  if (G.heat > 0) once('heat', 'Parking Enforcement', 'Cause trouble and they come after you');
  if (G.heat >= 3) once('heat3', 'Heat ' + G.heat, 'More of them, and they are armed');
  if (G.me && G.me.air) once('air', 'Big Air', 'Ramps all over the city');
  if (RK.length) once('rk', 'Rockets', 'Lock on and fire');
  const pu = PU.find(p => p.pop > 0); if (pu) once('pu' + pu.k, 'Power-Up: ' + PUK[pu.k][1], 'Repair, shields, overdrive, nitro and more');
  const now = performance.now() / 1000; if (pend.length && now - last > 3.2) { last = now; cap(...pend.shift()) }
 }, 250) }
if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__sd = {city: t => startCity(t), match: o => startMatch(o), g: () => G, ct: () => CT, startRepair, tearWheel, dent, special, fireRocket, dropMine, fireball, explode, fireball, rd: () => RD, sc: () => SC, thc: () => THC, healFx, carModel, cos0, up0, sv0, GP, gpOn, STAT, shockwave, CAM, SC, RD2: () => RD, PU, SALV, dropSalvage, WSTAT, WPN, arm, rearFire, bumpHit, counts: () => ({bul: BUL.length, rk: RK.length, mn: MN.length, zn: ZONES.length, rng: RINGS.length, fx: KF ? KF.filter(k => k.t > 0).length : 0}), prof(on) { if (on) { PROF = {n:0,tick:0,draw:0,frame:0,calls:0,tris:0,slow:0}; return } const p = PROF, n = M.max(1, p.n); PROF = null; return {frames:p.n, fps:+(1000 / (p.frame / n)).toFixed(1), tickMs:+(p.tick / n).toFixed(2), drawMs:+(p.draw / n).toFixed(2), calls:p.calls / n | 0, ktris:p.tris / n / 1000 | 0, slowFrames:p.slow, QL, DPR, comp:!!(HI() && QL < 2), lights:SC ? (() => { let k = 0; SC.traverse(o => { if (o.isLight && o.visible) k++ }); return k })() : 0} }, get HOLD() { return HOLD },get G() { return G }, startCity, hurt, PROPS, explode, SPR, get CT() { return CT }, citySdf, tick, S, SZ, szBlast, szBreak, bakeStandIn, lodShow, KP, ckKind, ckLoad, ckIntrude, gunSfx, WK, CARS, ARENAS, startMatch, inp, kb, garage, career, quick, toTitle, results, carStep, hgt, sdf, get paused() { return paused }, pause, resume, setDiff: d => S.q.diff = d, THREE, RD: () => RD, sim: n => { for (let i = 0; i < n; i++) tick(1 / 60) }};
