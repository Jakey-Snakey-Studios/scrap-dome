let BOOT = 1;   // start-up load in progress: only the start-up loader moves the load bar

// ================= SCREENS =================
const SCRS = ['sTitle', 'sCareer', 'sQuick', 'sGar', 'sArc', 'sPause', 'sRes', 'sModal'];
function hideAll() { for (const s of SCRS) $(s).classList.add('hide'); garOn = 0; arcOn = 0 }
function show(id) { hideAll(); $(id).classList.remove('hide'); cashChips(); if (id === 'sTitle') requestAnimationFrame(fitTitle) }
// title menu taller than the screen (iPad mini, iPad in a Safari tab): shrink the whole column to fit instead of cutting the logo and footer off
function fitTitle() { const tl = document.querySelector('#sTitle .tl'); if (!tl || $('sTitle').classList.contains('hide')) return; tl.style.zoom = ''; const ks = [...tl.children].filter(k => k.offsetParent), have = tl.clientHeight, need = ks.length ? ks[ks.length - 1].offsetTop + ks[ks.length - 1].offsetHeight - ks[0].offsetTop + 8 : tl.scrollHeight; /* the menu is centred, so what spills over the top never showed in scrollHeight (0.12.10) */ if (need > have + 2) tl.style.zoom = M.max(.55, have / need * .98).toFixed(3) }
function cashChips() { for (const k of ['tCash', 'cCash', 'qCash', 'gCash']) $(k).textContent = fmt(S.money) }
function showLoad(f, t, force) { if (t) try { localStorage.setItem('sd_ld', t + '|' + Date.now()) } catch (e) {} /* crash note: the last loading step, cleared when loading finishes */ const l = $('load'); if (BOOT && !force) return; if (G && G.demo && !force && l.classList.contains('out')) return; l.classList.remove('out', 'hide'); $('ldI').style.width = (f * 100) + '%'; if (t) $('ldT').textContent = t }
function hideLoad() { LDSKIP = 0; try { localStorage.removeItem('sd_ld') } catch (e) {} HOLD = 0; $('load').classList.add('out'); clearInterval(tipT) }
// loading screens: the place you are heading, a tip, a bar; faded in before the heavy work starts and out once the first frames are drawn
const TIPS = ['Ride the bowl rim straight up and let gravity bring you back down.', 'Near misses, drifts and big air fill your boost in the city.', 'Pick-ups fly to you once you are close. No need to stop.', 'Every wreck drops salvage. Grab it: the parts stay on your car for good.',
 'Total a car with a huge hit for triple salvage.', 'Hit Parking Enforcement and the heat goes up. Lie low and it drops a level every 25 seconds.', 'Barrels blow up. Shove one into a crowd.', 'Your special recharges on its own. Watch the ring on the button.',
 'Wreck a gang eight times and their district is yours.', 'Hydrants make a geyser. Meters spill coins. Both add to your mayhem chain.', 'Missiles home in. Save them for the fast cars.', 'Back into them. The rear of a car takes a hit better than the front.'];
let tipT = 0;
function loadScreen(o) { HOLD = 1; LDSKIP = 1; const l = $('load'); l.classList.remove('out', 'hide'); l.classList.add('fade'); $('ldArt').style.backgroundImage = o.art ? `url(shots/${o.art}.jpg?v=2)` : ''; l.classList.toggle('art', !!o.art);
 $('ldDest').classList.toggle('hide', !o.name); $('ldName').textContent = o.name || ''; $('ldMode').textContent = o.mode || ''; $('ldI').style.width = '4%'; $('ldT').textContent = o.t || 'Loading';
 const tip = $('ldTip'); tip.classList.toggle('hide', !o.art); let k = M.random() * TIPS.length | 0; tip.textContent = TIPS[k]; clearInterval(tipT); tipT = setInterval(() => { k = (k + 1) % TIPS.length; tip.textContent = TIPS[k] }, 4500);
 void l.offsetWidth; l.classList.remove('fade'); return new Promise(r => setTimeout(r, 280)) }
// the match stays frozen behind the loading screen until every texture is on the GPU, every shader is built,
// the sounds are decoded and the frame rate has settled; only then does the screen lift and the clock start
async function loadDone() { const cap = setTimeout(() => { if (HOLD) { HOLD = 0; last = performance.now(); hideLoad() } }, 7000); try { await warmUp() } finally { clearTimeout(cap) } }
async function warmUp() {
 const tok = loadTok, tick1 = () => new Promise(r => requestAnimationFrame(r)), wait = ms => new Promise(r => setTimeout(r, ms));
 $('ldI').style.width = '92%'; $('ldT').textContent = 'Warming up';
 /* 0.14.4 (Jacob, Dec 12: "a loading screen showed up when I changed view to cockpit"): the player's cockpit is downloaded and fitted here,
    behind the loading screen, so its pictures and shaders are ready and the first switch to cockpit view no longer freezes the game */
 let ckc = null; try { const me = G && !G.demo && G.cars && G.cars.find(c => c.me); if (me) { const k = ckKind(me); ckLoad(k); for (let i = 0; i < 80 && !KP.src[k] && KP.pend[k]; i++) await wait(50); if (tok !== loadTok) return; ckc = me } } catch (e) { console.warn('warm cockpit', e) }
 const zoo = new THREE.Group(); try { for (let t = 0; t < 4; t++) zoo.add(salvModel(t)); for (const k of SPH) zoo.add(sprHead(k)); zoo.add(new THREE.Mesh(sprGeo, sprM)); for (const k in PUK) zoo.add(puModel(k)); zoo.add(new THREE.Mesh(mnGeo, mnMat)); zoo.add(new THREE.Mesh(rkGeo, rkMat)); zoo.add(new THREE.Mesh(runeGeo, runeM)); zoo.add(new THREE.Mesh(healColGeo, new THREE.MeshBasicMaterial({map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide}))); zoo.add(new THREE.Sprite(new THREE.SpriteMaterial({map: crossTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}))); if (typeof WARMMD !== 'undefined') { for (const md of WARMMD) zoo.add(md.root); WARMMD.length = 0 } zoo.position.set(CAM.position.x, -50, CAM.position.z); SC.add(zoo) } catch (e) { console.warn('zoo', e) }
 // the cartoon effect sprites only get a picture when an effect fires: give each kind one now, out of sight, so the first explosion
 // or blast doesn't stop to build its shader and upload its pictures (the small stutters before some actions)
 try { for (const k of Object.keys(KAT).concat(Object.keys(KTX))) kfx(k, 0, -400, 0, 1, 1, .05, '#ffffff', {}); for (const k of KF) for (const q in k.tx) RD.initTexture(k.tx[q]); for (const q in KTX) RD.initTexture(KTX[q]); zoo.add(new THREE.Sprite(rkFl)); zoo.add(ringM.clone()); zoo.add(scM.clone()); zoo.add(new THREE.Mesh(zoneGeo, oilMat)); zoo.add(new THREE.Mesh(zoneGeo, new THREE.MeshBasicMaterial({map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}))) } catch (e) { console.warn('warm fx', e) }
 // 0.13.9: the texture uploads go up in slices of about 12 ms with a frame between them, so the loading screen keeps moving
 // instead of freezing for the last 1.8 s on the iPad (Scrap City entry profile: one block of texSubImage2D calls)
 try { const tx = new Set(); SC.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k in m) { const v = m[k]; if (v && v.isTexture) tx.add(v) } });
  if (SC.background && SC.background.isTexture) tx.add(SC.background); if (SC.environment) tx.add(SC.environment);
  let tb = performance.now(); for (const t of tx) { try { RD.initTexture(t) } catch (e) {} if (performance.now() - tb > 12) { await tick1(); if (tok !== loadTok) { SC.remove(zoo); return } tb = performance.now() } } } catch (e) { console.warn('warm tex', e) }
 try { const hid = []; SC.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true } });   // pooled effects, beams and pick-ups too
  if (ckc) try { if (!ckFit(ckc)) ckc = null; else KP.warm = 1 } catch (e) { ckc = null }   /* 0.14.28: KP.warm holds it on while the batches below draw a frame apart (the game loop took it off after the first frame, so its shaders were never built and the first switch to cockpit froze ~0.4 s) */   /* fitted here, with no frame before the compile and draw below: the camera code takes it off again on the next frame */
  /* 0.14.4: build the shaders for the buffer the game really draws into (the post-effects buffer, linear colour, no tone mapping). Built for the
     screen they did not match, so each material built a second shader the first time it was drawn in play: hitches early in a match */
  const wrt = typeof COMP !== 'undefined' && COMP && COMP.readBuffer; if (wrt) RD.setRenderTarget(wrt);
  const pc0 = RD.info.programs.length;
  /* 0.14.16: each shader is finished by drawing a few new materials at a time, a frame apart (camera layer 31 holds just that batch, every
     light stays on it so the shaders match play). Drawn all at once this was one 0.8 s freeze at the end of the iPad's loading screen */
  { const L = 31, lit = [], seen = new Set(); SC.traverse(o => { if (o.isLight) { o.layers.enable(L); lit.push(o) } }); const mask = CAM.layers.mask, sau = RD.shadowMap.autoUpdate; CAM.layers.set(L); RD.shadowMap.autoUpdate = false;   /* the shadow pass draws once, in the full frame after */
   const all = []; SC.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o) });
   let batch = [], nNew = 0, tb = performance.now(); const draw = () => { const fc = batch.filter(o => o.frustumCulled); for (const o of fc) o.frustumCulled = false; try { RD.render(SC, CAM) } catch (e) {} for (const o of fc) o.frustumCulled = true; for (const o of batch) o.layers.disable(L); batch = []; nNew = 0 };
   for (const o of all) { o.layers.enable(L); batch.push(o); for (const m of [].concat(o.material)) if (m && !seen.has(m)) { seen.add(m); nNew++ }
    if (nNew >= 3) { draw(); if (performance.now() - tb > 14) { await tick1(); if (tok !== loadTok) break; if (wrt) RD.setRenderTarget(wrt); tb = performance.now() } } }
   draw(); CAM.layers.mask = mask; RD.shadowMap.autoUpdate = sau; RD.shadowMap.needsUpdate = true; for (const o of lit) o.layers.disable(L) }
  console.log('warm programs', pc0, RD.info.programs.length);
  // draw one frame with culling off, so every mesh and shadow caster has its buffers on the GPU before play (turning the camera
  // toward a part of the arena for the first time no longer stops to upload it: the stutters in the first minute)
  { const fc = []; SC.traverse(o => { if (o.frustumCulled) { fc.push(o); o.frustumCulled = false } }); try { RD.render(SC, CAM) } catch (e) {} for (const o of fc) o.frustumCulled = true } if (wrt) RD.setRenderTarget(null);   // plain compile: compileAsync can wait forever on some phone browsers
  for (const o of hid) o.visible = false } catch (e) { console.warn('warm', e) } SC.remove(zoo); LDSKIP = 0; KP.warm = 0; if (ckc) try { ckOff() } catch (e) {} try { kfxClear() } catch (e) {}
 if (tok !== loadTok) return;
 for (let k = 0; k < 50 && (!FXB || !ENGB) && ac; k++) await wait(60);   // sounds, at most 3 s
 $('ldI').style.width = '97%';
 // let the first frames draw behind the screen; lift once 8 frames in a row come in under 28 ms (or after 2.5 s)
 let good = 0, t = performance.now(), t0 = t; while (good < 8 && performance.now() - t0 < 2500) { await tick1(); const n = performance.now(); good = n - t < 28 ? good + 1 : 0; t = n; if (tok !== loadTok) return }
 $('ldI').style.width = '100%'; $('ldT').textContent = 'Ready'; await wait(90); HOLD = 0; last = performance.now(); hideLoad() }
// a quick dip to black between menus and matches
function veil(fn) { const v = $('veil'); v.classList.add('on'); setTimeout(() => { try { fn() } finally { requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('on'))) } }, 230) }
function modal(h) { const b = $('mBody'), m = $('sModal'), h0 = b.querySelector('h2'), was = m.classList.contains('hide') ? '' : h0 ? h0.textContent : ''; b.innerHTML = h; const h1 = b.querySelector('h2'); if (!was || !h1 || h1.textContent !== was) b.scrollTop = 0; m.classList.remove('hide') }   // a new page opens at its top; a page that redraws itself (a setting picked) keeps its place
$('mClose').onclick = () => { sfx.click(); $('sModal').classList.add('hide'); if (paused && G && !G.demo) $('sPause').classList.remove('hide') };
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; audio(); sfx.click(); const g = b.dataset.go; if (b.closest('#sModal')) $('sModal').classList.add('hide');   /* a goal's Go button inside Trophies closes it first (0.13.18) */
 if (g === 'survival') { S.q.mode = 'survival'; quick() } else if (g === 'brawl') { if (S.q.mode === 'survival') S.q.mode = 'brawl'; quick() } else if (g === 'title') toTitle(); else if (g === 'career') career(); else if (g === 'quick') quick(); else if (g === 'arcade') arcade(); else if (g === 'city') startCity(); else if (g === 'garage') garage(); else if (g === 'settings') settings() });
function toTitle() { RESO = null;
 paused = false; show('sTitle'); $('hud').classList.add('hide'); $('ctl').classList.add('hide'); $('tags').innerHTML = '';
 const w = Object.values(S.ev).filter(p => p === 1).length; $('tCar').textContent = S.tier >= 3 && w >= 18 ? 'Every circuit beaten. Go again for the cash.' : TIERS[S.tier].n + ': ' + Object.keys(S.ev).filter(k => k[0] == S.tier && S.ev[k] === 1).length + ' of 5 won';
 $('tStat').textContent = `${S.st.wins} wins · ${S.st.wrecks + (S.cw || 0)} wrecks`; trophyChip(); storyCheck(); $('tDaily').innerHTML = storyBar() + dailyHtml(); storyNew = []; if (!G || !G.demo) demo(); music('menu');
 if (S.imported && !S.impShown) { S.impShown = 1; save(); setTimeout(() => modal(`<h2>Garage Imported</h2><p>Your Wreck Rally garage came along: <b>${S.imported}</b> car${S.imported > 1 ? 's' : ''} and every paint job. Money and upgrades start fresh here.</p>`), 600) }
}
// phones and tablets keep the same arena for every attract match behind the menu (a new one each round loaded more textures each time)
let demoA = -1;
function demo() { const a = IS_PC || demoA < 0 ? M.random() * ARENAS.length | 0 : demoA; demoA = a; return startMatch({mode: 'brawl', arena: a, n: IS_PC ? 4 : 3, tier: M.random() * 3 | 0, demo: 1}) }

// ---------- career ----------
let cTier = 0;
const artOf = A => `url(shots/${A.id}.jpg?v=2)`;
function evKey(t, i) { return t + '-' + i }
function career() { cTier = M.min(S.tier, cTier); show('sCareer'); careerDraw() }
function careerDraw() {
 $('cTabs').innerHTML = TIERS.map((t, i) => `<button data-t="${i}" class="${i === cTier ? 'on' : ''}" ${i > S.tier ? 'disabled' : ''}>${i > S.tier ? '🔒 ' : ''}${t.n}<small>${t.tag} · win ${fmt(t.prize[0])}</small></button>`).join('');
 $('cEv').innerHTML = EVENTS[cTier].map((e, i) => { const A = ARENAS.find(a => a.id === e[2]), b = S.ev[evKey(cTier, i)], sv = e[1] === 'survival';
  const boss = !!e[4], bb = boss ? S.ev[evKey(cTier, 'boss')] : b, open = i === 0 || evWon(cTier, i - 1) || bb, won = bb === 1;
  return `<div class="ev ${boss ? 'boss' : ''} ${open ? '' : 'lock'}" style="--art:${artOf(A)}"><span class="res">${won ? '🏆 Won' : bb ? 'Best ' + ord(bb) : ''}</span><span class="md ${e[1]}">${boss ? 'Boss' : 'Round ' + (i + 1)}</span><h3>${boss ? '☠ ' : ''}${e[0]}</h3><p>${MODES[e[1]].n} · ${A.name} · ${boss ? e[4] + ', ' + e[5] + (e[3] ? ' + ' + e[3] + ' escorts' : '') : e[3] + ' rivals'}</p><p class="mut" style="font-size:12px">${boss ? 'A giant armoured truck that soaks up bullets and hits like a train. Wreck it to win the circuit.' : MODES[e[1]].d}</p><div class="pr"><span>${fmt(TIERS[cTier].prize[0] * (boss ? 2 : 1))}</span><button class="btn" data-ev="${i}" ${open ? '' : 'disabled'}>${open ? (boss ? 'Fight' : 'Start') : '🔒 Win round ' + i}</button></div></div>` }).join('');
}
$('cTabs').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b || b.disabled) return; sfx.click(); cTier = +b.dataset.t; careerDraw() };
$('cEv').onclick = e => { const b = e.target.closest('[data-ev]'); if (!b) return; audio(); sfx.click(); startEv(cTier, +b.dataset.ev) };
function startEv(t, i) { const ev = EVENTS[t][i]; startMatch({mode: ev[1], arena: ARENAS.findIndex(a => a.id === ev[2]), n: ev[3], tier: t, diff: 1, ev: [t, i, ev[0]], boss: ev[4] ? {car: ev[4], title: ev[5], name: ev[0]} : null}) }

// ---------- quick match ----------
let qArc = 0;
function quick(arc) { qArc = arc ? 1 : 0; show('sQuick'); $('sQuick').querySelector('h2').innerHTML = qArc ? 'Arcade <b>' + CARS[aSel].name + '</b>' : 'Quick <b>Match</b>'; $('sQuick').querySelector('[data-go=garage]').classList.toggle('hide', !!qArc); quickDraw() }
function quickDraw() {
 const q = qArc ? S.aq : S.q, seg = (k, opts) => `<div class="seg">${opts.map(o => `<button data-q="${k}" data-v="${o[0]}" class="${q[k] == o[0] ? 'on' : ''}">${o[1]}${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>`;
 $('qBody').innerHTML = `<div class="full"><div class="ql">Mode</div>${seg('mode', Object.entries(MODES).map(([k, m]) => [k, m.n, m.d]))}</div>
 <div class="full"><div class="ql">Arena</div><div class="ar">${ARENAS.map((A, i) => `<button data-q="arena" data-v="${i}" class="${q.arena == i ? 'on' : ''}" style="--art:${artOf(A)}"><span>${A.name}</span></button>`).join('')}</div></div>
 <div><div class="ql">Opponents</div>${seg('n', [[3, '3'], [5, '5'], [7, '7']])}</div><div><div class="ql">Difficulty</div>${seg('diff', [[0, 'Easy'], [1, 'Normal'], [2, 'Hard']])}</div>`;
 $('qNote').textContent = (qArc ? 'Easier than Career. ' : '') + ARENAS[q.arena].blurb + (q.mode === 'survival' ? ' Opponents do not apply: they keep coming.' : '');
}
$('qBody').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; sfx.click(); const k = b.dataset.q; (qArc ? S.aq : S.q)[k] = k === 'mode' ? b.dataset.v : +b.dataset.v; save(); quickDraw() };
$('qGo').onclick = () => { audio(); sfx.click(); if (qArc) { const q = S.aq; startMatch({mode: q.mode, arena: q.arena, n: q.n, tier: clamp(q.diff, 0, 2), diff: q.diff, arcade: aSel}); return } const q = S.q; startMatch({mode: q.mode, arena: q.arena, n: q.n, tier: clamp(q.diff + (S.tier >= 2 ? 1 : 0), 0, 3), diff: q.diff}) };

// ---------- garage ----------
const YAW0 = -M.PI * .75;   // front three-quarter view: nose toward the viewer at 45°
let loSlot = 'hood', garOn = 0, gSel = 0, gTab = 'cars', gYaw = YAW0, gBack = 'title';
const gObj = i => { const u0 = S.up[i], cs = S.cos[i], ff = S.ff[i] && S.owned[i], u = lookCap(i, Object.assign({}, u0, visUp(u0, S.owned[i] ? S.sv[i] : sv0(), ff))); return {name: CARS[i].name, look: ff ? ffLook(i) : look(cs), up: {engine: u.engine, tires: u.tires, armor: u.armor, exhaust: u.exhaust, guns: u.guns, susp: u.susp}, vis: {tb: u.turbo}, gun: 'mini', lo: loOf(i), kit: null, idx: 7} };
const AU = {engine: 2, armor: 2, tires: 2, spikes: 1, exhaust: 2, susp: 2, guns: 2, rockets: 0, special: 2, turbo: 2};
const aObj = i => { const u = lookCap(i, visUp(AU, S.sv[i], S.ff[i])); return {name: CARS[i].name, look: S.ff[i] ? ffLook(i) : look(S.cos[i]), up: {engine: u.engine, tires: u.tires, armor: u.armor, exhaust: u.exhaust, guns: 2, susp: u.susp}, vis: {tb: 2}, gun: 'mini', lo: loOf(i), kit: null, idx: 7} };
const svHtml = i => `<span class="svg">${SVK.map((k, n) => `<span title="${k[2]}: grab ${k[0]} salvage in matches to fill this"><b style="color:${k[1]}">${k[0]} <small class="svn">${S.sv[i][n]}/100</small></b><i><u style="width:${S.sv[i][n]}%;background:${k[1]}"></u><em></em></i></span>`).join('')}</span>` + (!IS_PC && S.sv[i].some(v => v < 100) ? '<small class="svh">Grab salvage in matches to fill these bars</small>' : '') + (S.ff[i] ? `<b class="ffb" style="color:${spOf(i)[4]}">★ Final Form</b>` : '');
let RESO = null;   // phones and tablets: what the results page needs once the finished match is cleared for the garage
function garage(back) { gBack = back || (G && !G.demo ? 'res' : 'title'); if (!IS_PC && G && G.demo) { loadTok++; clearMatch() }
 if (!IS_PC && G && !G.demo) { RESO = {o: G.o, nextEv: G.nextEv}; loadTok++; clearMatch(); freeArena() }   // free the arena and cars while the garage is up   // phones and tablets: stop the match behind the menu while the garage's own 3D view is up (the title starts it again)
 gSel = S.car; gYaw = YAW0; gPage = -1; show('sGar'); garOn = 1; gTabDraw() }
$('gBack').onclick = () => { sfx.click(); garOn = 0; if (gBack === 'res' && (G || RESO)) { show('sRes') } else toTitle() };
$('gBody').addEventListener('input', e => { if (e.target.classList.contains('gearsR')) { S.set.gears = +e.target.value; const v = e.target.parentNode.querySelector('.gearV') || e.target.previousElementSibling.querySelector('.gearV'); if (v) v.textContent = e.target.value; return } if (e.target.id !== 'gRpm') return; S.set.rpmM = +e.target.value / 1000; $('gRpmV').textContent = (+e.target.value).toLocaleString('en-CA') + ($('gRpmV').closest('.rdial') ? ' RPM' : '') });
$('gBody').addEventListener('change', e => { if (e.target.id === 'gRpm' || e.target.classList.contains('gearsR')) save() });
$('gTabs').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b) return; sfx.click(); gTab = b.dataset.t; for (const x of $('gTabs').children) x.classList.toggle('on', x === b); gTabDraw() };
function statsDraw() {
 const i = gSel, p = phys(i, S.up[i], S.sv[i]), b = phys(i, up0()), row = (n, v, v0, mx) => `<div class="st">${n}<i><s style="left:${v0 / mx * 100}%;width:${M.max(0, (v - v0) / mx * 100)}%"></s><u style="width:${v0 / mx * 100}%"></u></i></div>`;
 $('gStats').innerHTML = row('Speed', p.vmax, b.vmax, 42) + row('Pull', p.acc, b.acc, 26) + row('Armour', p.hp, b.hp, 880) + row('Grip', p.grip, b.grip, 1.8) + row('Weight', p.mass, p.mass, 4200) + row('Recharge', 14 - spOf(i)[3] * p.sp, 14 - spOf(i)[3], 10);
 $('gName').innerHTML = `<span class="cls"${CARS[i].prem ? ' style="background:#ffb000;color:#16181b"' : ''}>${CARS[i].prem ? 'Premium' : CLASS(i)}</span>${CARS[i].name}`; $('gBlurb').innerHTML = CARS[i].blurb + `<br><b style="color:${spOf(i)[4]}">Special: ${spOf(i)[1]}</b> · ${spOf(i)[2]}`; $('gSv').innerHTML = svHtml(i) }
function gTabDraw() {
 statsDraw(); const i = gSel, own = S.owned[i], B = $('gBody');
 if (gTab === 'cars') {
  B.innerHTML = `<div class="cars" id="gCars"></div>
  <div class="gfoot"><div class="pager"><button id="gPrev" aria-label="Previous cars">◀</button><span id="gPg"></span><button id="gNext" aria-label="More cars">▶</button></div><p>${own ? (i === S.car ? 'This is the car you drive into the arena.' : 'You own this one. Take it out instead?') : `Costs ${fmt(CARS[i].price)}. You have ${fmt(S.money)}.`}</p>${own ? `<button class="btn ${i === S.car ? 'alt' : ''}" id="gUse" ${i === S.car ? 'disabled' : ''}>${i === S.car ? 'Driving' : 'Drive This'}</button>` : `<button class="btn gold" id="gBuy" ${S.money < CARS[i].price ? 'disabled' : ''}>Buy ${fmt(CARS[i].price)}</button>`}</div>`;
  carPage() }
 else if (gTab === 'wpn') {
  if (!own) { B.innerHTML = `<div class="mid"><p class="mut">Buy the ${CARS[i].name} first to arm it.</p></div>`; return }
  const sl = slotsOf(i), lo = loOf(i); if (!sl.includes(loSlot)) loSlot = 'hood';
  const tile = s => { const ok = sl.includes(s), w = ok && lo[s] ? WK[lo[s]] : null; return `<button class="lt ${ok ? '' : 'lock'} ${w ? 'full' : ''} ${s === loSlot ? 'sel' : ''}" data-ls="${s}" data-s="${s}" style="${w ? '--wc:' + w.col : ''}" ${ok ? '' : 'disabled'}>${SLOTN[s]}<small>${ok ? (w ? w.n : 'Empty') : 'Bigger cars'}</small></button>` };
  const own2 = k => WK[k].p === 0 || (S.wOwn || []).includes(k), list = WPN.filter(w => w.s === loSlot);
  const rows = (loSlot === 'hood' ? '' : `<button class="lw ${!lo[loSlot] ? 'on' : ''}" data-lw="" style="--wc:#555"><b>Nothing</b><span>Leave this mount empty.</span><em>${!lo[loSlot] ? 'Fitted' : 'Free'}</em></button>`) +
   list.map(w => { const on = lo[loSlot] === w.k, has = own2(w.k); const L = wLv(w.k), VL = S.wLook && S.wLook[w.k] != null ? M.min(S.wLook[w.k], L) : L, pips = `<i class="mk">${[0, 1, 2].map(q => `<s class="${q <= L ? 'on' : ''}${q === VL && L ? ' lk' : ''}" ${has && q <= L && L ? `data-wl="${w.k}" data-v="${q}" title="Show the ${MKN[q]} look"` : ''}></s>`).join('')}</i>`, upb = has && L < 2 ? `<u data-mk="${w.k}" class="${S.money < mkCost(w, L + 1) ? 'no' : ''}">Upgrade to ${MKN[L + 1]} · ${fmt(mkCost(w, L + 1))}</u>` : has ? '<u class="max">Mk III · maxed</u>' : ''; return `<button class="lw ${on ? 'on' : ''} ${!has && S.money < w.p ? 'no' : ''}" data-lw="${w.k}" style="--wc:${w.col}"><b>${w.n}${pips}</b><span>${w.d}</span><em>${on ? 'Fitted' : has ? 'Owned · fit it' : fmt(w.p)}</em>${upb}</button>` }).join('');
  B.innerHTML = `<div class="lo"><div class="lomap"><div class="lcar">${['bump', 'hood', 'roof', 'rear'].map(tile).join('')}</div></div><div class="lolist"><div class="lofin"><span>Weapon finish</span>${FINK.map(f => `<button data-lf="${f}" class="${lo.fin === f ? 'on' : ''}" title="${FINN[f]}" style="background:linear-gradient(135deg,${FINC[f]},#fff8 55%,${FINC[f]})"></button>`).join('')}<b>${FINN[lo.fin]}</b></div><div class="lofin losh"><span>Blast type</span>${BLK.map(b => `<button data-bl="${b}" class="${(S.set.blast || 'shock') === b ? 'on' : ''}" title="${BLN[b]}">${BLI[b]}</button>`).join('')}<b>${BLN[S.set.blast || 'shock']}</b></div>${'<!--'}<div class="lofin losh"><span>Shockwave heads</span>${SPH.map(h => `<button data-sh="${h}" class="${(S.set.sprH || 'mace') === h ? 'on' : ''}" title="${SPHN[h]}">${{mace: '✹', star: '✦', saw: '⚙', axe: '🪓', lance: '➤', pad: '●'}[h]}</button>`).join('')}<b>${SPHN[S.set.sprH || 'mace']}</b></div>${'-->'}<div class="lohd"><h4>${SLOTN[loSlot]}</h4><p>${SLOTD[loSlot]} Buy a weapon once and fit it to any car.</p></div><div class="lows">${rows}</div></div></div>` }
 else if (gTab === 'up') {
  if (!own) { B.innerHTML = `<div class="mid"><p class="mut">Buy the ${CARS[i].name} first to upgrade it.</p></div>`; return }
  const list = UPG.filter(u => u.k !== 'rockets'), u = S.up[i];
  const tiles = list.map(q => { const lv = u[q.k], mx = lv >= q.max, pr = price(q, lv, i); return `<div class="up"><div><h4>${q.n}</h4><p>${q.d}</p><div class="pips">${Array.from({length: q.max}, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</div>${LOOKK.includes(q.k) && lv > 0 ? (() => { const cur = S.uLook && S.uLook[i] && S.uLook[i][q.k] != null ? M.min(S.uLook[i][q.k], lv) : lv; return `<button class="ulk ${cur < lv ? 'old' : ''}" data-lk="${q.k}" data-v="${(cur + 1) % (lv + 1)}">Look: ${cur ? 'Level ' + cur : 'Stock'} ⟳</button>` })() : ''}</div><button class="btn ${mx ? 'alt' : ''}" data-u="${q.k}" ${mx || S.money < pr ? 'disabled' : ''}>${mx ? 'Maxed' : fmt(pr)}</button></div>` }).join('');
  const sp = spOf(i), guns = 0 ? `<div class="guns" style="grid-template-columns:1fr 1fr"><div class="gn on" style="cursor:default"><b>Twin Gatlings <i>✓</i></b><span>Every car runs two spinning Gatlings. Never overheats.</span></div><div class="gn" style="cursor:default;border-color:${sp[4]}"><b style="color:${sp[4]}">${sp[1]}</b><span>${sp[2]} Recharges in ${M.round(sp[3] * phys(i, u).sp)}s.</span></div></div>` : '';
  B.innerHTML = guns + `<div class="ups" style="grid-template-rows:repeat(${M.ceil(list.length / 2)},minmax(0,1fr))">${tiles}</div>` }
 else if (gTab === 'paint') {
  const cs = S.cos[i], sw = (k, arr) => `<div class="sw">${arr.map(c => `<button data-p="${k}" data-v="${c}" class="${cs[k] === c ? 'on' : ''}" style="background:${c === 'rainbow' ? 'linear-gradient(90deg,#f33,#fb0,#3f6,#39f,#c4f)' : c || '#2a2d33'}">${c ? '' : '✕'}</button>`).join('')}</div>`;
  const tur = !!(loOf(i).roof), ep = (k, v) => EPIC[k] && String(EPIC[k][0]) === String(v), blk = (k, v) => k === 'roof' && tur && v && v !== 'wing';   /* 0.14.28: a roof turret leaves room for the Wing only; the others show why they're off */
  const op = (k, arr) => `<div class="op">${arr.map(([v, n]) => `<button data-p="${k}" data-v="${v}" class="${String(cs[k]) === String(v) ? 'on' : ''}${ep(k, v) ? ' epic' : ''}${blk(k, v) ? ' blk' : ''}"${blk(k, v) ? ' title="Take the roof turret off in Loadout to fit this"' : ''}>${ep(k, v) ? '★ ' : ''}${n}${ep(k, v) && !epicOwn(k, v) ? `<i>${fmt(EPIC[k][1])}</i>` : ''}</button>`).join('')}</div>`;
  B.innerHTML = `<div class="pnt"><div class="prow"><span>Paint</span>${sw('paint', PAINT)}</div><div class="prow"><span>Finish</span>${op('fin', FINS)}</div><div class="prow"><span>Stripe</span>${op('stripe', STRIPES.map((n, k) => [k, n]))}</div>
   <div class="prow"><span>Rims</span>${op('rim', RIM)}</div><div class="prow"><span>Roof</span>${op('roof', ROOF).replace(/<\/div>$/, (tur ? '<em class="pnote">Roof turret fitted: only the Wing fits with it</em>' : '') + '</div>')}</div><div class="prow"><span>Front</span>${op('front', FRONT)}</div><div class="prow"><span>Decal</span>${op('decal', DECAL)}</div></div>
   <div class="gfoot"><p>Paint and parts are free. ★ Epic parts cost cash once, then fit every car.</p><button class="btn alt sm" id="gRst">Factory Paint</button></div>` }
}
$('gBody').onclick = e => {
 const t = e.target, i = gSel; audio();
 if (t.closest('#gPrev')) { sfx.click(); gPage--; carPage(); return } if (t.closest('#gNext')) { sfx.click(); gPage++; carPage(); return }
 const c = t.closest('[data-c]'); if (c) { sfx.click(); gSel = +c.dataset.c; gYaw = YAW0; gTabDraw(); return }
 if (t.closest('#gBuy')) { const p = CARS[i].price; if (S.money >= p) { S.money -= p; S.owned[i] = 1; S.car = i; save(); sfx.cash(); cashChips(); gTabDraw() } return }
 if (t.closest('#gUse')) { S.car = i; save(); sfx.click(); gTabDraw(); return }
 const lk = t.closest('[data-lk]'); if (lk) { const k = lk.dataset.lk, v = +lk.dataset.v; S.uLook = S.uLook || {}; const L = S.uLook[i] || (S.uLook[i] = {}); if (v >= S.up[i][k]) delete L[k]; else L[k] = v; save(); sfx.click(); gTabDraw(); return }
 const u = t.closest('[data-u]'); if (u) { const q = UPG.find(x => x.k === u.dataset.u), lv = S.up[i][q.k], pr = price(q, lv, i); if (lv < q.max && S.money >= pr) { S.money -= pr; S.up[i][q.k]++; if (S.uLook && S.uLook[i]) delete S.uLook[i][q.k]; save(); sfx.cash(); cashChips(); gTabDraw() } return }
 const g = 0 && t.closest('[data-g]'); if (g) { const k = g.dataset.g, gg = gunOf(k); if (!S.gunOwn.includes(k)) { if (S.money < gg.p) { sfx.click(); return } S.money -= gg.p; S.gunOwn.push(k); sfx.cash() } else sfx.click(); S.gun = k; save(); cashChips(); gTabDraw(); return }
 const ls = t.closest('[data-ls]'); if (ls && !ls.disabled) { sfx.click(); loSlot = ls.dataset.ls; gTabDraw(); return }
 const bl = t.closest('[data-bl]'); if (bl) { S.set.blast = bl.dataset.bl; save(); sfx.click(); gTabDraw(); return }
 const sh = t.closest('[data-sh]'); if (sh) { S.set.sprH = sh.dataset.sh; save(); sfx.click(); gTabDraw(); return }
 const lf = t.closest('[data-lf]'); if (lf) { if (!S.lo) S.lo = {}; (S.lo[i] || (S.lo[i] = lo0(i))).fin = lf.dataset.lf; save(); sfx.click(); gTabDraw(); return }
 const wl = t.closest('[data-wl]'); if (wl) { const k = wl.dataset.wl, v = +wl.dataset.v; S.wLook = S.wLook || {}; if (v >= wLv(k)) delete S.wLook[k]; else S.wLook[k] = v; save(); sfx.click(); gTabDraw(); return }
 const mk = t.closest('[data-mk]'); if (mk) { const k = mk.dataset.mk, w = WK[k], L = wLv(k); if (L >= 2) return; const cst = mkCost(w, L + 1); if (S.money < cst) { sfx.click(); return } S.money -= cst; (S.wLv = S.wLv || {})[k] = L + 1; if (S.wLook) delete S.wLook[k]; sfx.cash(); cashChips(); save(); gTabDraw(); return }
 const lw = t.closest('[data-lw]'); if (lw) { const k = lw.dataset.lw, w = WK[k]; if (!S.lo) S.lo = {}; const cur = S.lo[i] || (S.lo[i] = lo0(i));
  if (k && w.p > 0 && !(S.wOwn || []).includes(k)) { if (S.money < w.p) { sfx.click(); return } S.money -= w.p; (S.wOwn = S.wOwn || []).push(k); sfx.cash(); cashChips() } else sfx.click();
  if (k) cur[loSlot] = k; else if (loSlot === 'roof') cur.roof = null; else delete cur[loSlot]; save(); gTabDraw(); return }
 const p = t.closest('[data-p]'); if (p) { const k = p.dataset.p; let v = p.dataset.v; if (k === 'stripe') v = +v; if (p.classList.contains('blk')) { sfx.click(); p.animate([{transform: 'translateX(-4px)'}, {transform: 'translateX(4px)'}, {transform: 'none'}], 220); return }
  if (EPIC[k] && String(EPIC[k][0]) === String(v) && !epicOwn(k, v)) { const pr = EPIC[k][1]; if (S.money < pr) { sfx.click(); p.animate([{transform: 'translateX(-4px)'}, {transform: 'translateX(4px)'}, {transform: 'none'}], 220); return } S.money -= pr; (S.cosOwn = S.cosOwn || {})[k + ':' + v] = 1; sfx.cash(); cashChips() } else sfx.click();
  S.cos[i][k] = v; save(); gTabDraw(); return }
 if (t.closest('#gRst')) { S.cos[i] = cos0(i); save(); sfx.click(); gTabDraw() }
};
// the car list shows as many full-size tiles as fit, in pages, so nothing gets squashed or scrolled
let gPage = -1, gPer = 6;
function carPage() {
 const box = $('gCars'); if (!box) return; const r = box.getBoundingClientRect(), w = (ROT ? r.height : r.width) / UIS, h = (ROT ? r.width : r.height) / UIS, sh = $('app').classList.contains('short');
 const tw = sh ? 104 : 128, th = sh ? 74 : 96, cols = M.max(2, M.floor((w + 6) / (tw + 6))), rows = M.max(1, M.floor((h + 6) / (th + 6))); gPer = cols * rows;
 const pages = M.ceil(IDS.length / gPer); if (gPage < 0 || gPage >= pages) gPage = M.floor(M.max(0, IDS.indexOf(gSel)) / gPer); gPage = clamp(gPage, 0, pages - 1);
 box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; box.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`;
 const list = IDS.slice(gPage * gPer, gPage * gPer + gPer); W3.preload((IS_PC ? list.concat([gSel]) : [gSel]).map(i => CARS[i].name));   // only the page on show: the whole fleet is too much for an iPad
 box.innerHTML = list.map(k => { const c = CARS[k]; return `<button class="ct ${k === gSel ? 'on' : ''} ${S.owned[k] ? '' : 'lock'}" data-c="${k}"><canvas width="200" height="96" data-th="${k}"></canvas><b>${c.name}</b><em class="${S.owned[k] ? 'own' : ''}">${S.owned[k] ? (k === S.car ? 'Driving' : 'Owned') : fmt(c.price)}</em></button>` }).join('');
 $('gPg').textContent = (gPage + 1) + '/' + pages; $('gPrev').disabled = gPage === 0; $('gNext').disabled = gPage >= pages - 1; thumbs() }
addEventListener('resize', () => { if (garOn && gTab === 'cars') setTimeout(carPage, 120) });
let thumbQ = [];
function thumbs() { thumbQ = [...$('gBody').querySelectorAll('canvas[data-th]')]; if (!IS_PC) thumbStep() }   // flat cards draw at once, not on the next 3D frame
// garage and arcade thumbnails are drawn once and kept, so paging through the cars is instant
const THC = new Map(), thKey = (k, o) => k + '|' + JSON.stringify(o);
function thumbMake(k, o) { const c = document.createElement('canvas'); c.width = 200; c.height = 96; if (!W3.ready(o) || !W3.draw(c.getContext('2d'), 200, 96, o, {yaw: -2.4, fit: 1, bloom: false})) return null; THC.set(thKey(k, o), c); return c }
// phones and tablets draw one new thumbnail a frame (0.12.4), so the garage never has more than one extra car on the graphics card
// phones and tablets (0.12.5): flat drawn cards instead of 3D thumbnails, so the garage never puts more than the one car on show
// on the graphics card. 3D thumbnails crashed the iPad mini in the garage.
// phones and tablets (0.12.8): each card is a picture of the real car (shots/cars, rendered from its model ahead of time: the
// top half is the car, the bottom half marks where the paint goes), painted at run time in your colour. No 3D, so nothing on the graphics card
const CARIM = {};
function flatThumb(cvs, k) { const g = cvs.getContext('2d'), W = 200, H = 96, o = arcOn ? aObj(k) : gObj(k), lk = o.look || {}, col = lk.cos && lk.cos.fin === 'chrome' ? '#e9edf2' : lk.col || CARS[k].col || '#c8332a';
 let im = CARIM[k]; if (!im) { im = CARIM[k] = new Image(); im.onload = () => { for (const c of document.querySelectorAll('canvas[data-th="' + k + '"]')) try { flatThumb(c, k) } catch (e) {} }; im.src = 'shots/cars/' + W3.slug(CARS[k].name) + '.png' }
 const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a2d33'); bg.addColorStop(1, '#121316'); g.globalCompositeOperation = 'source-over'; g.fillStyle = bg; g.fillRect(0, 0, W, H);
 g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(100, 76, 70, 9, 0, 0, M.PI * 2); g.fill();
 if (!im.complete || !im.naturalWidth) return;
 const t = flatThumb.t || (flatThumb.t = document.createElement('canvas')); t.width = W; t.height = H; const tg = t.getContext('2d');
 tg.drawImage(im, 0, H, W, H, 0, 0, W, H); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, W, H);   // the paint, cut to the car's painted panels
 tg.globalCompositeOperation = 'multiply'; tg.drawImage(im, 0, 0, W, H, 0, 0, W, H); tg.globalCompositeOperation = 'destination-in'; tg.drawImage(im, 0, H, W, H, 0, 0, W, H);   // lit by the car's own shading
 g.drawImage(im, 0, 0, W, H, 0, 0, W, H); g.drawImage(t, 0, 0) }
function thumbStep(n = 0) { if (!IS_PC) { for (const cvs of thumbQ) try { flatThumb(cvs, +cvs.dataset.th) } catch (e) {} thumbQ = []; return }
 if (!thumbQ.length || !(garOn || arcOn)) return; const cvs = thumbQ[0], k = +cvs.dataset.th; const o = arcOn ? aObj(k) : gObj(k); let hit = THC.get(thKey(k, o)); if (!hit && (IS_PC || !n) && W3.ready(o)) { n++; hit = thumbMake(k, o) }
 if (hit) { const g2 = cvs.getContext('2d'); g2.clearRect(0, 0, 200, 96); g2.drawImage(hit, 0, 0); thumbQ.shift(); if (thumbQ.length) thumbStep(n) } else { thumbQ.push(thumbQ.shift()) } }
// start-up: everything loads behind the load screen (parts, skies, the cars on the first garage page with their thumbnails,
// the arena behind the menu), then the menu fades in ready to go. The rest of the cars load quietly afterwards.
async function bootLoad() {
 const nap = () => new Promise(r => setTimeout(r, 0)), t0 = performance.now(), lg = m => console.log('boot', m, ((performance.now() - t0) / 1000).toFixed(1) + 's');
 showLoad(.04, 'Loading weapons and parts', true); await W3.loadParts(); lg('parts');
 showLoad(.12, 'Loading skies', true); for (const n of new Set([...Object.values(ENVOF), 'night', 'sunset', 'city'])) { await envPre(n); await nap() } lg('skies');
 for (const a of ARENAS) { const im = new Image(); im.src = `shots/${a.id}.jpg?v=2` }
 // phones and tablets load only your own cars at start-up and draw no thumbnails yet (a garage page draws its own when you open it):
 // the start-up thumbnails were what ran the iPad mini out of graphics memory as the title screen came up
 const keep = [...new Set([S.car, S.arcSel ?? S.car, ...(IS_PC ? IDS.slice(0, 15) : []), ...IDS.filter(i => S.owned[i])])], N = keep.length;
 for (let j = 0; j < N; j++) { const k = keep[j]; showLoad(.2 + .6 * j / N, `Loading cars ${j + 1} of ${N}`, true);
  try { await W3.loadCar(CARS[k].name); if (IS_PC) { thumbMake(k, gObj(k)); thumbMake(k, aObj(k)) } } catch (e) {} await nap() }
 lg('cars');
 showLoad(.85, 'Building the arena', true); try { await demo() } catch (e) {} lg('arena');
 showLoad(1, 'Ready', true); try { RD.compile(SC, CAM) } catch (e) {} try { if (HI() && !COMP) { mkComp(); COMP.render() } } catch (e) {}   /* 0.16.1: the glow is built behind the load screen, so the first match does not hitch making it */ BOOT = 0; if (W3.autoSleep && !garOn && !arcOn) W3.sleep();   // tablets: let go of the thumbnail renderer's cars before play starts
 bgCars(IDS.filter(i => !keep.includes(i))) }
// the rest of the fleet: one car at a time while on the menus, never during a real match; keep the thumbnails, drop the models
// 0.16.1: each car waits for a quiet moment (the browser's idle time), never right after a menu move, and its two thumbnails are drawn
// on separate beats. Before, a car every 120 ms with both thumbnails at once made the title screen stutter on PC
let bgLast = 0; addEventListener('pointerdown', () => bgLast = performance.now(), {passive: true}); addEventListener('keydown', () => bgLast = performance.now());
const bgIdle = fn => { const go = () => (window.requestIdleCallback || (f => setTimeout(f, 1)))(d => { if (performance.now() - bgLast < 1200 || (GP.on && GP.dir) || (d && d.timeRemaining && d.timeRemaining() < 8 && !d.didTimeout)) setTimeout(go, 400); else fn() }, {timeout: 4000}); go() };
function bgCars(list) { if (!IS_PC) list.length = 0;   // phones and tablets: no background loading of the whole fleet on the title screen (the iPad mini ran out of memory there); a garage page loads its own cars when you open it
 if (!list.length) { if (W3.autoSleep && !garOn && !arcOn) W3.sleep(); return } if (G && !G.demo) return setTimeout(() => bgCars(list), 3000);
 const k = list.shift(), next = () => setTimeout(() => bgCars(list), 450);
 bgIdle(() => W3.loadCar(CARS[k].name).then(() => new Promise(r => bgIdle(() => { try { thumbMake(k, gObj(k)) } catch (e) {} bgIdle(() => { try { thumbMake(k, aObj(k)) } catch (e) {} if (k !== S.car && !S.owned[k]) W3.drop(CARS[k].name); r() }) }))).catch(() => {}).finally(next)) }
// drag to spin the car in the garage
for (const [id, ax] of [['gCv', 0], ['aCv', 1]]) { const h = $(id); if (!h) continue; let on = 0, lx = 0; h.addEventListener('pointerdown', e => { on = 1; lx = ROT ? e.clientY : e.clientX; try { h.setPointerCapture(e.pointerId) } catch (_) {} }); h.addEventListener('pointermove', e => { if (!on) return; const x = ROT ? e.clientY : e.clientX; if (ax) aYaw += (x - lx) * .012; else gYaw += (x - lx) * .012; lx = x }); for (const v of ['pointerup', 'pointercancel']) h.addEventListener(v, () => on = 0) }
let gT = 0, garSig = null;
function garDraw(dt) {
 if (!garOn && !arcOn) return; gT += dt; thumbStep(); const cvs = $(arcOn ? 'aCv' : 'gCv'), r = cvs.getBoundingClientRect(), d = M.min(1.5, window.devicePixelRatio || 1), w = M.round((ROT ? r.height : r.width) * d), h = M.round((ROT ? r.width : r.height) * d); if (w < 10 || h < 10) return;
 if (cvs.width !== w || cvs.height !== h) { cvs.width = w; cvs.height = h }
 const o = arcOn ? aObj(aSel) : gObj(gSel), yw = arcOn ? aYaw : gYaw;
 // phones and tablets: the car only changes when you pick, paint or turn it, so don't redraw an unchanged picture every frame
 if (!IS_PC) { let sig = null; try { sig = W3.keyOf(o) + '|' + yw.toFixed(3) + '|' + w + 'x' + h + '|' + arcOn } catch (e) {} if (sig && sig === garSig && !W3.asleep) { W3.touch && W3.touch(); return } garSig = null; const g2 = cvs.getContext('2d'); g2.clearRect(0, 0, w, h); if (W3.draw(g2, w, h, o, {yaw: yw, t: gT, zoom: .82, pit: .3})) { garSig = sig; return } g2.fillStyle = '#9aa3ad'; g2.font = '600 15px Chakra Petch'; g2.textAlign = 'center'; g2.fillText('Rolling it out of the shed…', w / 2, h / 2); return }
 const g2 = cvs.getContext('2d'); g2.clearRect(0, 0, w, h); if (!W3.draw(g2, w, h, o, {yaw: arcOn ? aYaw : gYaw, t: gT, zoom: .82, pit: .3})) { g2.fillStyle = '#9aa3ad'; g2.font = '600 15px Chakra Petch'; g2.textAlign = 'center'; g2.fillText('Rolling it out of the shed…', w / 2, h / 2) }
}

// ---------- arcade: every car, fully kitted, scores not cash ----------
let arcOn = 0, aSel = 0, aPage = -1, aYaw = YAW0;
function arcade() { if (!IS_PC && G && G.demo) { loadTok++; clearMatch() } aSel = S.arcSel ?? S.car; aYaw = YAW0; show('sArc'); arcOn = 1; arcDraw() }
function arcDraw() { const i = aSel, sp = spOf(i), p = phys(i, AU, S.sv[i]), row = (n, v, mx) => `<div class="st">${n}<i><u style="width:${clamp(v / mx, 0, 1) * 100}%"></u></i></div>`;
 $('aName').innerHTML = `<span class="cls"${CARS[i].prem ? ' style="background:#ffb000;color:#16181b"' : ''}>${CARS[i].prem ? 'Premium' : CLASS(i)}</span>${CARS[i].name}`; $('aBlurb').innerHTML = `<b style="color:${sp[4]}">${sp[1]}</b> · ${sp[2]}`; $('aSv').innerHTML = svHtml(i);
 $('aStats').innerHTML = row('Speed', p.vmax, 42) + row('Pull', p.acc, 26) + row('Armour', p.hp, 880) + row('Grip', p.grip, 1.8) + row('Weight', p.mass, 4200) + row('Recharge', 14 - sp[3] * p.sp, 10);
 const w = Object.values(S.arc).reduce((a, r) => a + (r.w ? 1 : 0), 0); $('aWins').textContent = `🏆 ${w} / ${IDS.length} cars have a win`; arcPage() }
function arcPage() { const box = $('aCars'), r = box.getBoundingClientRect(), w = (ROT ? r.height : r.width) / UIS, h = (ROT ? r.width : r.height) / UIS, sh = $('app').classList.contains('short');
 const tw = sh ? 104 : 128, th = sh ? 74 : 96, cols = M.max(2, M.floor((w + 6) / (tw + 6))), rows = M.max(1, M.floor((h + 6) / (th + 6))), per = cols * rows, pages = M.ceil(IDS.length / per);
 if (aPage < 0 || aPage >= pages) aPage = M.floor(M.max(0, IDS.indexOf(aSel)) / per); box.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; box.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`;
 W3.preload((IS_PC ? IDS.slice(aPage * per, aPage * per + per).concat([aSel]) : [aSel]).map(i => CARS[i].name));
 box.innerHTML = IDS.slice(aPage * per, aPage * per + per).map(k => { const rr = S.arc[k] || {}; return `<button class="ct ${k === aSel ? 'on' : ''}" data-a="${k}"><canvas width="200" height="96" data-th="${k}"></canvas><b>${CARS[k].name}</b><em class="own" style="color:${spOf(k)[4]}">${S.ff[k] ? '★ ' : ''}${rr.w ? '🏆 ' + rr.w + ' · ' : ''}${spOf(k)[5]}</em></button>` }).join('');
 $('aPg').textContent = (aPage + 1) + '/' + pages; $('aPrev').disabled = aPage === 0; $('aNext').disabled = aPage >= pages - 1; thumbQ = [...box.querySelectorAll('canvas[data-th]')]; if (!IS_PC) thumbStep() }
$('aCars').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; sfx.click(); aSel = +b.dataset.a; aYaw = YAW0; S.arcSel = aSel; save(); arcDraw() };
$('aPrev').onclick = () => { sfx.click(); aPage--; arcPage() }; $('aNext').onclick = () => { sfx.click(); aPage++; arcPage() };
$('aGo').onclick = () => { audio(); sfx.click(); quick(1) };
addEventListener('resize', () => { if (arcOn) setTimeout(arcPage, 120) });
{ const h = $('aCv'); let on = 0, lx = 0; h.addEventListener('pointerdown', e => { on = 1; lx = ROT ? e.clientY : e.clientX; try { h.setPointerCapture(e.pointerId) } catch (_) {} }); h.addEventListener('pointermove', e => { if (!on) return; const x = ROT ? e.clientY : e.clientX; aYaw += (x - lx) * .012; lx = x }); for (const v of ['pointerup', 'pointercancel']) h.addEventListener(v, () => on = 0) }
function arcResults(me, sv, place) {
 const rows = []; let tot = 0; const add = (t, v) => { if (v > 0) { rows.push([t, v]); tot += v } };
 if (sv) add('Waves survived: ' + M.max(0, G.wave - (me.alive ? 0 : 1)), 500 * G.wave); else add(ord(place) + ' place', [3000, 1500, 700][place - 1] || 200);
 add(G.wrecks + ' wreck' + (G.wrecks === 1 ? '' : 's'), G.wrecks * 250); add('Damage dealt: ' + M.round(G.dealt), M.round(G.dealt * 2)); add('Salvage: ' + (me.salv || 0), (me.salv || 0) * 10); add('Stunts', G.cashAir || 0);
 const r = S.arc[me.i] = S.arc[me.i] || {w: 0, best: 0}; if (place === 1) r.w++; const nb = tot > r.best; r.best = M.max(r.best, tot); save(); sfx.cash();
 const pl = $('rPlace'); pl.textContent = sv ? 'Wave ' + G.wave : ord(place); pl.className = 'place' + (place === 1 || (sv && G.wave >= 5) ? '' : ' bad');
 $('rHead').textContent = place === 1 ? 'Last car running' : sv ? 'They got you' : 'Wrecked'; $('rSub').textContent = 'Arcade · ' + CARS[me.i].name + ' · ' + G.arena.name + (nb ? ' · New best score' : '');
 const st = G.cars.slice().sort((a, b) => (b.alive - a.alive) || (b.deathT - a.deathT)).slice(0, 8);
 $('rStand').innerHTML = st.map((c, k) => `<li class="${c.me ? 'me' : ''}"><b>${k + 1}</b><span>${c.me ? 'You' : c.name} · ${CARS[c.i].name}</span><b>${c.wrecks} ✖</b></li>`).join('');
 $('rEarn').innerHTML = rows.map(x => `<tr><td>${x[0]}</td><td>${x[1].toLocaleString('en-CA')} pts</td></tr>`).join('') + `<tr class="tot"><td>Score</td><td>${tot.toLocaleString('en-CA')}</td></tr><tr><td class="mut">Best with this car</td><td>${r.best.toLocaleString('en-CA')}</td></tr>`;
 $('rNext').textContent = 'Pick Car'; show('sRes'); ffReveal(me.i); $('hud').classList.add('hide'); $('ctl').classList.add('hide'); engSet(0, 0, false) }

function ffReveal(i) { if (!G || !G.ffNew) return; G.ffNew = 0; setTimeout(() => modal(`<h2 style="color:${spOf(i)[4]}">Final Form</h2><p><b>${CARS[i].name}</b> is fully salvaged. It has rebuilt itself into its Final Form: lower, wider, and glowing. You will drive it from the next match on.</p>`), 900) }

// ---------- pause ----------
function pause() { if (!G || G.demo || G.ended || paused) return; paused = true; recHush(); $('pInfo').textContent = G.mode === 'city' ? 'Scrap City · ' + DIST[M.max(0, G.zone)] : MODES[G.mode].n + ' · ' + G.arena.name; $('sPause').classList.remove('hide'); engSet(0, 0, false); if (musEl) musEl.volume = .15 * mVol() }
function resume() { paused = false; $('sPause').classList.add('hide'); $('sModal').classList.add('hide'); if (musEl) musEl.volume = .4 * mVol() }
$('pauseB').onclick = () => { audio(); pause() }; $('pRes').onclick = () => { sfx.click(); resume() };
$('pRe').onclick = () => { sfx.click(); const o = G.o; paused = false; startMatch(o) };
$('pSet').onclick = () => { sfx.click(); settings() };
$('pQuit').onclick = () => { sfx.click(); if (G && !G.demo && G.mode === 'city' && (G.cityCash || 0) > 0) return cityHaul(); veil(() => { paused = false; $('sPause').classList.add('hide'); clearMatch(); toTitle() }) };
// 0.13.11 (Jacob, Dec 12: "count the money when you quit Scrap City to go to the garage"): leaving the city with money made shows
// the day's haul counting up, the bank landing with the cash sound, then Garage or Main Menu (Burnout's end-of-run tally)
function cityHaul() { const earned = G.cityCash || 0, wr = G.wrecks || 0, bank = S.money, from = bank - earned; save(); $('sPause').classList.add('hide');
 let d = $('haul'); if (!d) { d = document.createElement('div'); d.id = 'haul'; d.className = 'scr'; d.style.cssText = 'position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#05070bd9';
  d.innerHTML = `<div style="min-width:min(420px,86vw);padding:26px 28px;border-radius:14px;background:#0e1117;border:1px solid #ffffff1f;text-align:center;font-variant-numeric:tabular-nums">
   <div style="font-size:15px;letter-spacing:.04em;opacity:.75">Scrap City</div><h2 style="margin:4px 0 16px;font-size:30px">Today's Haul</h2>
   <div style="display:flex;justify-content:space-between;font-size:17px;margin:8px 0"><span>Earned Today</span><b id="hlE" style="color:#3ee07a">$0</b></div>
   <div style="display:flex;justify-content:space-between;font-size:17px;margin:8px 0"><span>Cars Wrecked</span><b id="hlW">0</b></div>
   <div style="display:flex;justify-content:space-between;font-size:22px;margin:16px 0 20px;padding-top:12px;border-top:1px solid #ffffff1f"><span>Bank</span><b id="hlB" style="color:#ffd23f">$0</b></div>
   <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn" id="hlG" style="min-height:48px;min-width:150px">Go To Garage</button><button class="btn alt" id="hlM" style="min-height:48px;min-width:150px">Main Menu</button></div></div>`;
  $('app').appendChild(d) }
 d.classList.remove('hide'); d.style.display = 'flex'; const T = M.min(2.2, .9 + earned / 20000), t0 = performance.now(); let tk = 0;
 const step = () => { if (!d.isConnected || d.style.display === 'none') return; const u = M.min(1, (performance.now() - t0) / (T * 1000)), e = 1 - (1 - u) ** 3;
  $('hlE').textContent = fmt(M.round(earned * e)); $('hlW').textContent = M.round(wr * M.min(1, u * 1.6)); $('hlB').textContent = fmt(M.round(from + earned * e));
  if (u < 1) { if (++tk % 5 === 0) try { sfx.click() } catch (e2) {} requestAnimationFrame(step) } else { try { sfx.cash() } catch (e2) {} $('hlB').animate([{transform: 'scale(1.25)'}, {transform: 'scale(1)'}], {duration: 320, easing: 'cubic-bezier(.2,1.6,.4,1)'}) } };
 requestAnimationFrame(step);
 const go = gar => { d.style.display = 'none'; sfx.click(); veil(() => { paused = false; clearMatch(); toTitle(); if (gar) garage('title') }) };
 $('hlG').onclick = () => go(1); $('hlM').onclick = () => go(0) }

// ---------- settings ----------
// Settings in four tabs (Controls, Camera, Sound, Display). The tab stays put while you change things.
// Volume and Music Volume are sliders; 0 turns that sound off (the old On/Off switches, which every sound path
// still checks, follow the sliders). Developer Mode is left out of the App Store build.
let setTab = 'controls';
const APPBUILD = (() => { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) } catch (e) { return false } })();
function settings() {
 const s = S.set; s.wx ??= 0; s.rpm ??= 1; s.rpmC ??= 0; s.rpmM ??= 6; s.vol ??= s.sound ? 1 : 0; s.mv ??= s.music ? 1 : 0; s.rmo ??= 2; s.ctl ??= 0;
 const seg = (k, opts) => `<div class="seg">${opts.map(([v, n]) => `<button data-s="${k}" data-v="${v}" class="${s[k] == v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
 const tabs = [['controls', 'Controls'], ['camera', 'Camera'], ['sound', 'Sound'], ['display', 'Display']];
 const W = '<div class="sl" style="grid-column:1/-1">';
 const dev = APPBUILD ? '' : `<div class="sl devs" style="grid-column:1/-1"><h4>Developer Mode</h4>${DEV ? `<div class="devg"><button data-dv="cash">+ $100,000</button><button data-dv="cars">Unlock All Cars</button><button data-dv="wpn">Unlock All Weapons</button><button data-dv="max">Max This Car</button><button data-dv="ff">Final Form</button><button data-dv="god" class="${s.dGod ? 'on' : ''}">No Damage: ${s.dGod ? 'On' : 'Off'}</button><button data-dv="cd" class="${s.dCd ? 'on' : ''}">No Cooldowns: ${s.dCd ? 'On' : 'Off'}</button><button data-dv="lock">Turn Off</button></div>` : `<div class="devg"><input id="devPw" type="password" autocomplete="off" placeholder="Password" aria-label="Password"><button data-dv="try">Unlock</button><span id="devMsg"></span></div>`}</div>
`;
 const body = {
  controls: `${W}<h4>Touch Controls</h4>${seg('ctl', [[0, 'Stick'], [1, 'Pedals'], [2, 'Auto Gas']])}</div><div class="sl"><h4>Touch Steering</h4>${seg('steer', [[0, 'Gentle'], [1, 'Normal'], [2, 'Sharp']])}</div><div class="sl"><h4>Button Size</h4>${seg('bsz', [[0, 'Small'], [1, 'Medium'], [2, 'Large']])}</div><div class="sl"><h4>Handling</h4>${seg('phys', [[2, 'Road'], [0, 'Arcade'], [1, 'Sim']])}</div><div class="sl"><h4>Aim Assist</h4>${seg('aim', [[1, 'Strong'], [0, 'Light']])}</div><div class="sl"><h4>Auto Fire: Hood</h4>${seg('afH', [[1, 'On'], [0, 'Off']])}</div><div class="sl"><h4>Auto Fire: Turret</h4>${seg('afR', [[1, 'On'], [0, 'Off']])}</div><div class="sl"><h4>Auto Fire: Rear</h4>${seg('afB', [[1, 'On'], [0, 'Off']])}</div>
 <p class="mut khint" style="font-size:13px;grid-column:1/-1">Keyboard: arrows or WASD drive, F fires the hood guns, Space or E fires the turret (or the special without one), Q rear weapon, G shockwave, Shift boost, X or Ctrl drift, B look back, C camera, P or Esc pause. Mouse: drag to swing the camera, wheel to zoom.</p>
 <p class="mut khint" style="font-size:13px;grid-column:1/-1">Controller: left stick steers, RT hood guns, A gas, LT brake and reverse (or the stick up and down), RB rear weapon (tap twice for the alternate), LB drift, B boost, X shockwave, Y turret or special, D-pad up changes the camera (or View / Back), D-pad down or L3 looks back, right stick swings and zooms the camera (R3 resets it), Menu / Start pause. In menus the D-pad or left stick moves, A or Start picks, B goes back, LB / RB switch tabs.</p>`,
  camera: `${W}<h4>Camera</h4>${seg('cam', [[0, 'Close'], [1, 'Normal'], [2, 'Far'], [3, 'Very Far'], [5, 'Cockpit']])}</div>${W}<h4>Camera Height</h4>${seg('camH', [[-1, 'Low'], [0, 'Normal'], [1.5, 'High'], [3.5, 'Overhead']])}</div>${W}<h4>Camera Zoom</h4>${seg('camZ', [[.7, 'Closer'], [1, 'Normal'], [1.35, 'Wider'], [1.8, 'Widest']])}<p style="margin:4px 0 0;font-size:13px;color:var(--mut)">${IS_PC ? 'In game: mouse wheel to zoom, drag to swing round and tilt. Double-click resets.' : 'In game: pinch to zoom, drag with two fingers to swing round and tilt. Pick Normal above to reset.'}</p></div><div class="sl"><h4>Screen Shake</h4>${seg('shake', [[1, 'Full'], [0, 'Soft']])}</div><div class="sl"><h4>Reduce Motion</h4>${seg('rmo', [[2, 'Auto'], [1, 'On'], [0, 'Off']])}</div>`,
  sound: `${W}<h4>Volume <b class="rpmv" id="volV">${M.round(s.vol * 100)}%</b></h4><input type="range" class="rng" id="volR" min="0" max="100" step="5" value="${M.round(s.vol * 100)}" aria-label="Volume"></div>${W}<h4>Music Volume <b class="rpmv" id="mvV">${M.round(s.mv * 100)}%</b></h4><input type="range" class="rng" id="mvR" min="0" max="100" step="5" value="${M.round(s.mv * 100)}" aria-label="Music volume"></div><div class="sl"><h4>Announcer</h4>${seg('voice', [[1, 'On'], [0, 'Off']])}</div>`,
  display: `<div class="sl"><h4>Graphics</h4>${seg('q', [[0, 'Auto'], [1, 'Fast'], [2, 'Pretty'], [3, 'Ultra']])}</div><div class="sl"><h4>Weather</h4>${seg('wx', [[0, 'Auto'], [1, 'Clear'], [2, 'Rain']])}</div><div class="sl"><h4>Frame Counter</h4>${seg('fps', [[1, 'On'], [0, 'Off']])}</div>${dev}`,
 };
 modal(`<h2>Settings</h2><div class="stabs" role="tablist">${tabs.map(([k, n]) => `<button data-stab="${k}" role="tab" aria-selected="${setTab === k}" class="${setTab === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="setg">${body[setTab] || body.controls}</div>`) }
// the sound sliders: master volume on the mix bus (and the announcer), music volume on the music player
function applyVol() { try { if (mg && ac) mg.gain.setTargetAtTime(.5 * (S.set.vol ?? 1), ac.currentTime, .03) } catch (e) {} if (musEl) musEl.volume = .4 * mVol() }
$('mBody').addEventListener('click', e => { const b = e.target.closest('[data-stab]'); if (!b) return; audio(); sfx.click(); setTab = b.dataset.stab; settings() });
$('mBody').addEventListener('input', e => { const id = e.target.id; if (id !== 'volR' && id !== 'mvR') return; const v = +e.target.value / 100, s = S.set, k = id === 'volR' ? 'sound' : 'music';
 if (id === 'volR') { s.vol = v; $('volV').textContent = e.target.value + '%' } else { s.mv = v; $('mvV').textContent = e.target.value + '%' }
 const was = s[k]; s[k] = v > 0 ? 1 : 0; if (was !== s[k]) { if (!s.sound || !s.music) { if (musEl) musEl.pause() } else { musK = ''; music(G && !G.demo ? 'race' : 'menu') } }
 applyVol() });
$('mBody').addEventListener('change', e => { if (e.target.id === 'volR' || e.target.id === 'mvR') { save(); if (e.target.id === 'volR') sfx.click() } });

// developer mode. The password is never in the code: only a random salt and a fingerprint of a key stretched from it
// (PBKDF2, 600,000 rounds of SHA-256). Unlocking keeps that key on this device; the game re-checks it on every start,
// so switching a setting in the save cannot turn developer mode on. Five wrong tries lock the box for a minute.
let DEV = 0, devFail = 0, devLockT = 0;
const DEVSALT = '46c13596a11cc3b5d900cc0fc41d71d0', DEVFP = 'ecc83bab7e4d09163334493ada9ff82caa4309e7734d469acf18536857ae6c84';
const hx = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), unhx = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
async function devKey(pw) { const C = crypto.subtle, k = await C.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await C.deriveBits({name: 'PBKDF2', salt: unhx(DEVSALT), iterations: 600000, hash: 'SHA-256'}, k, 256)) }
async function devOK(key) { return hx(await crypto.subtle.digest('SHA-256', key)) === DEVFP }
(async () => { try { delete S.set.dev; const k = localStorage.getItem('sd_dk'); if (k && /^[0-9a-f]{64}$/.test(k) && await devOK(unhx(k))) DEV = 1; else localStorage.removeItem('sd_dk') } catch (e) {} })();
$('mBody').addEventListener('click', async e => { const d = e.target.closest('[data-dv]'); if (!d) return; const k = d.dataset.dv, i = S.car; sfx.click();
 if (k === 'try') { const now = Date.now(), msg = $('devMsg'); if (now < devLockT) { msg.textContent = 'Try again in a minute.'; return } const v = ($('devPw').value || '').trim(); $('devPw').value = ''; if (!v) return; msg.textContent = 'Checking...';
  let key = null; try { key = await devKey(v) } catch (er) { msg.textContent = 'Not available in this browser.'; return } if (await devOK(key)) { DEV = 1; devFail = 0; try { localStorage.setItem('sd_dk', hx(key)) } catch (er) {} settings() } else { devFail++; if (devFail >= 5) { devFail = 0; devLockT = now + 60000 } msg.textContent = 'That is not it.' } return }
 if (!DEV) return;
 if (k === 'cash') { S.money += 100000; sfx.cash() } else if (k === 'cars') { S.owned = S.owned.map(() => 1) } else if (k === 'wpn') { S.wOwn = WPN.map(w => w.k) } else if (k === 'max') { for (const q of UPG) S.up[i][q.k] = q.max; S.wLv = S.wLv || {}; for (const w of WPN) S.wLv[w.k] = 2 } else if (k === 'ff') { S.sv[i] = [100, 100, 100, 100]; S.ff[i] = 1 } else if (k === 'god') S.set.dGod = S.set.dGod ? 0 : 1; else if (k === 'cd') S.set.dCd = S.set.dCd ? 0 : 1; else if (k === 'lock') { DEV = 0; S.set.dGod = 0; S.set.dCd = 0; try { localStorage.removeItem('sd_dk') } catch (er) {} }
 save(); try { cashChips() } catch (er) {} settings() });
$('mBody').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'devPw') { const b = document.querySelector('[data-dv=try]'); if (b) b.click() } });
$('mBody').addEventListener('input', e => { if (e.target.classList.contains('gearsR')) { S.set.gears = +e.target.value; $('gearMv').textContent = e.target.value; return } if (e.target.id !== 'rpmMr') return; S.set.rpmM = +e.target.value / 1000; $('rpmMv').textContent = (+e.target.value).toLocaleString('en-CA') + ' RPM' });
$('mBody').addEventListener('change', e => { if (e.target.id === 'rpmMr' || e.target.classList.contains('gearsR')) save() });
$('mBody').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s; S.set[k] = +b.dataset.v; save(); if (k === 'afH' || k === 'bsz' || k === 'ctl') { S.set.ctlSeen = 1; save(); stickLayout() } audio(); sfx.click(); if (k === 'music' || k === 'sound') { if (!S.set.music || !S.set.sound) { if (musEl) musEl.pause() } else { musK = ''; music(G && !G.demo ? 'race' : 'menu') } } if (k === 'q') { QL = 0; RS = 1; applyQ() } settings() });
const CAMN = ['Close', 'Normal', 'Far', 'Very Far', 'Hood', 'Cockpit'];
/* 0.14.11 (Jacob, Dec 12: "get rid of the hood views and replace them with the interior views"): Hood is out of the cycle; Very Far goes to Cockpit */
function camNext() { S.set.cam = S.set.cam >= 5 ? 0 : S.set.cam === 3 ? 5 : (S.set.cam + 1) % 6; save(); sfx.click(); sub('Camera: ' + CAMN[S.set.cam], 1) }
$('bCam').onclick = () => { audio(); camNext() };
// progress lives on each device. A save code carries it from one to another
$('tXfer').onclick = () => { audio(); let code = ''; try { code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))) } catch (e) {}
 modal(`<h2>Move Progress</h2><p class="mut" style="font-size:14px">Each device keeps its own progress. To carry it over: copy this code here, open the game on the other device, paste it in this same box and tap Load.</p><textarea id="xCode" spellcheck="false" style="width:100%;height:76px;background:#0b0c0e;color:#cfd4da;border:1px solid #ffffff33;font:12px monospace;padding:6px;user-select:text;-webkit-user-select:text;touch-action:auto">${code}</textarea><div style="display:flex;gap:8px"><button class="btn alt sm" id="xCopy" style="flex:1">Copy Code</button><button class="btn gold sm" id="xLoad" style="flex:1">Load Pasted Code</button></div><p id="xMsg" class="mut" style="font-size:13px;min-height:18px"></p>`);
 $('xCopy').onclick = () => { const t = $('xCode'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => $('xMsg').textContent = 'Copied.', () => { document.execCommand('copy'); $('xMsg').textContent = 'Copied.' }) } catch (e) { document.execCommand('copy'); $('xMsg').textContent = 'Copied.' } };
 $('xLoad').onclick = () => { try { const j = JSON.parse(decodeURIComponent(escape(atob($('xCode').value.trim())))); if (!j || !Array.isArray(j.owned) || !j.set) throw 0; localStorage.setItem(KEY, JSON.stringify(j)); $('xMsg').textContent = 'Loaded. Restarting…'; setTimeout(() => location.reload(), 700) } catch (e) { $('xMsg').textContent = 'That code did not work. Copy the whole thing and try again.' } } };
$('tCred').onclick = () => { audio(); modal(`<h2>Credits</h2><div class="cred"><p><b>Scrap Dome</b> was built from the Wreck Rally and Crumple Zone garages.</p>
 <p>Car models: low-poly cars by Daniel Zhabotinsky (Sketchfab, CC BY 4.0), "Fictional supercar - V12 Goblin" by ollitei (CC BY 4.0), Quaternius LowPoly Cars and Free Low Poly Vehicles Pack by Rgsdev (CC0), Scitizia Rally Fleet 64 by kayquer (CC0). Re-centred, repainted and fitted with the Wreck Rally weapon and upgrade kit.</p>
 <p>Announcer: Big Lou Mayhem, performed with Chatterbox TTS by Resemble AI (MIT), voice-matched to Kokoro by hexgrad (Apache 2.0, voice am_onyx), through an arena PA effect.</p><p>Music: Neon Riot, Scrap Reactor, Pursuit 160, Wreckage and Nitro Surge, original tracks made for Scrap Dome.</p>
 <p>Cockpit view: "Generic Sedan Car" and "Generic Sport Coupé Car" by mmcworks, "American pickup truck" by local.yany (Sketchfab, CC BY 4.0); leather and fabric textures from Poly Haven (CC0). Cut down to the cabin, phone-app screens replaced.</p>
 <p>Premium cars: "Sci - Fi Buggy" by tiyamakes and "Hover car" by Ihor SDK (Sketchfab, CC BY 4.0); FREE ConceptCar 050, 051 and Sci-Fi Vehicle 022 by Unity Fan (CC0). Wheels split out and repainted.</p>
 <p>Engine sound made from "Chevrolet Corvette Z06 - engine and exhaust sound" by Odonnell Chevy Buick, via Wikimedia Commons, CC BY 3.0 (changed: cut into loops, held to a steady pitch, levelled and filtered).</p>
 <p>Button icons: game-icons.net by Lorc, Delapouite, Felbrigg, John Colburn, Skoll and Guard13007, CC BY 3.0.</p>
 <p>Weapon models: Quaternius, CC0. Fire, smoke, explosion and spark effects: Kenney, CC0. Recorded crashes, gunfire and glass: Free-SFX collection and BigSoundBank by Joseph Sardin, CC0.</p>
 <p>Impact sounds by Kenney (kenney.nl), CC0. Ground textures from Poly Haven, CC0. Fonts: Teko and Chakra Petch, SIL Open Font License. three.js, MIT licence.</p>
 <p style="opacity:.75">Jakey Snakey Studios · Version ${VERSION}</p></div>`) };

// ---------- results ----------
function results() { $('tags').classList.add('hide');   // name tags stay off the results page
 if (!G) return; const me = G.me, sv = G.mode === 'survival', n = G.cars.length, place = sv ? 0 : (me.alive ? 1 : me.place || n), ev = G.o.ev, tier = G.tier;
 const rows = []; let tot = 0; const add = (t, v) => { if (v > 0) { rows.push([t, v]); tot += v } }, arc = G.o.arcade !== undefined;
 if (place === 1 && G.mode !== 'city') daily('win');
 if (arc) return arcResults(me, sv, place);
 if (sv) { const w = M.max(0, G.wave - (me.alive ? 0 : 1)); add('Waves survived: ' + w, G.cashWave || 0) }
 else if (ev) add(ord(place) + ' place', TIERS[tier].prize[place - 1] || 0);
 else add(ord(place) + ' place', M.round(([900, 450, 200][place - 1] || 0) * (1 + n * .12) * [.7, 1, 1.4][G.diff] / 10) * 10);
 add(G.wrecks + ' wreck' + (G.wrecks === 1 ? '' : 's'), M.round(G.wrecks * 150 * (1 + tier * .6)));
 add('Damage dealt: ' + M.round(G.dealt), M.round(G.dealt * 1.25 * (1 + tier * .3)));
 add('Salvage: ' + (me.salv || 0), (me.salv || 0) * 8); add('Stunts', G.cashAir || 0); add('Pickups', G.cashPick || 0); add('Smashed crates', G.cashProp || 0);
 S.money += tot; S.st.wrecks += G.wrecks; S.st.dmg += M.round(G.dealt); if (place === 1) S.st.wins++; if (sv) S.st.wave = M.max(S.st.wave, G.wave);
 let unlock = '', ban = null;
 if (ev) { const isB = !!EVENTS[ev[0]][ev[1]][4], k = evKey(ev[0], isB ? 'boss' : ev[1]); if (sv) { S.ev[k] = M.max(S.ev[k] || 0, G.wave - (me.alive ? 0 : 1)) } else S.ev[k] = M.min(S.ev[k] || 99, place);
  if (isB && place === 1) { S.money += TIERS[ev[0]].prize[0]; ban = ['boss', '☠ Boss beaten · +' + fmt(TIERS[ev[0]].prize[0])] }
  if (ev[0] === S.tier && isB && place === 1 && S.tier < 3) { S.tier++; ban = ['circ', '🏆 New circuit open: ' + TIERS[S.tier].n]; G.nextEv = [S.tier, 0] }
  else if (!isB && place === 1 && ev[1] < 4) { const nb = !!EVENTS[ev[0]][ev[1] + 1][4]; ban = ['next', nb ? '☠ The Boss is ready for you' : '✓ Round ' + (ev[1] + 2) + ' unlocked']; G.nextEv = [ev[0], ev[1] + 1] } }
 save(); sfx.cash();
 const pl = $('rPlace'); pl.textContent = sv ? 'Wave ' + G.wave : ord(place); pl.className = 'place' + (place === 1 || (sv && G.wave >= 5) ? '' : ' bad');
 $('rHead').textContent = sv ? (G.wave >= 5 ? 'Still standing, sort of' : 'They got you') : place === 1 ? 'Last car running' : place === 2 ? 'So close' : 'Wrecked';
 $('rSub').textContent = MODES[G.mode].n + ' · ' + G.arena.name + '';
 const st = G.cars.slice().sort((a, b) => (b.alive - a.alive) || (b.deathT - a.deathT)).slice(0, 8);
 $('rStand').innerHTML = sv ? `<li class="me"><b>W${G.wave}</b><span>Best wave ever</span><b>${S.st.wave}</b></li>` : st.map((c, k) => `<li class="${c.me ? 'me' : ''}"><b>${k + 1}</b><span>${c.me ? 'You' : c.name} · ${CARS[c.i].name}</span><b>${c.wrecks} ✖</b></li>`).join('');
 $('rEarn').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>+${fmt(r[1])}</td></tr>`).join('') + `<tr class="tot"><td>Total</td><td>${fmt(tot)}</td></tr><tr><td class="mut">Cash now</td><td>${fmt(S.money)}</td></tr>`;
 { const b2 = $('rBan'); b2.className = 'rban ' + (ban ? ban[0] : 'hide'); b2.textContent = ban ? ban[1] : '' }
 $('rNext').textContent = G.nextEv ? (G.nextEv[1] === 0 ? 'Next Circuit ▶' : EVENTS[G.nextEv[0]][G.nextEv[1]][4] ? 'Fight The Boss ▶' : 'Next Round ▶') : ev ? 'Career' : 'Menu'; $('rCar').classList.toggle('hide', !(ev && G.nextEv && G.nextEv[1] > 0)); show('sRes'); $('msg').style.opacity = 0; msgT = 0; { const r = $('sRes'); r.classList.remove('in'); void r.offsetWidth; r.classList.add('in'); [...r.querySelectorAll('.stand li, .earn tr')].forEach((e, k) => e.style.setProperty('--i', k)) } $('hud').classList.add('hide'); $('ctl').classList.add('hide'); engSet(0, 0, false);
 ffReveal(me.i);
}
$('rCar').onclick = () => { sfx.click(); const g = G || RESO, ev = g && g.o.ev; veil(() => { clearMatch(); toTitle(); if (ev) { cTier = M.min(S.tier, ev[0]); career() } }) };
$('rNext').onclick = () => { sfx.click(); const g = G || RESO, ev = g && g.o.ev, arc = g && g.o.arcade !== undefined, nx = g && g.nextEv; if (nx && nx[1] > 0) { startEv(nx[0], nx[1]); return } veil(() => { clearMatch(); if (arc) { toTitle(); arcade(); return } if (ev) { toTitle(); cTier = M.min(S.tier, ev[0] + (S.tier > ev[0] ? 1 : 0)); career() } else toTitle() }) };
$('rAgain').onclick = () => { sfx.click(); const g = G || RESO; if (g) startMatch(g.o) };
$('rGar').onclick = () => { sfx.click(); garage('res') };
new MutationObserver(() => $('rGar').classList.toggle('hide', !!(G && G.o.arcade !== undefined))).observe($('sRes'), {attributes: true});

// studio tools
if (window.JSSDEV) JSSDEV.setup({
  game: 'Scrap Dome', logo: '.logo',
  save: () => { save(); try { cashChips() } catch (e) {} },
  reset: () => { S.set.dGod = 0; S.set.dCd = 0 },
  actions: [
    { label: '+ $100,000', run: () => { S.money += 100000 }, done: 'Added $100,000.' },
    { label: '+ $1,000,000', run: () => { S.money += 1000000 }, done: 'Added $1,000,000.' },
    { label: 'Unlock All Cars', run: () => { S.owned = S.owned.map(() => 1) }, done: 'Every car is yours.' },
    { label: 'Unlock All Weapons', run: () => { S.wOwn = WPN.map(w => w.k) }, done: 'Every weapon unlocked.' },
    { label: 'Max This Car', run: () => { const i = S.car; for (const q of UPG) S.up[i][q.k] = q.max; S.wLv = S.wLv || {}; for (const w of WPN) S.wLv[w.k] = 2 }, done: 'Car maxed.' },
    { label: 'Final Form', run: () => { const i = S.car; S.sv[i] = [100, 100, 100, 100]; S.ff[i] = 1 }, done: 'Final Form unlocked.' },
    { label: 'No Damage', toggle: { get: () => !!S.set.dGod, set: v => { S.set.dGod = v ? 1 : 0 } } },
    { label: 'No Cooldowns', toggle: { get: () => !!S.set.dCd, set: v => { S.set.dCd = v ? 1 : 0 } } },
  ]
});

// ----- Jakey Snakey Control Kit (Dec 10): Scrap Dome's touch buttons as riveted steel plates; Turbo is the gold hero, Special takes the car's colour -----
// The kit only restyles: every button keeps its id, position, size, handlers, labels and counters
if (window.JSSCTL) JSSCTL.skin({ theme: 'scrap', buttons: {
  '#bFire': { icon: 'guns', pri: 1 }, '#bTurbo': { icon: 'turbo', alt: 1 }, '#bRk': { icon: 'rear' }, '#bSp': { icon: 'special' },
  '#bAoe': { icon: 'blast' }, '#bHb': { icon: 'drift', label: 'Drift' }, '#bMine': { icon: 'mine' }, '#bGas': { icon: 'boost', label: 'Gas', pri: 1 }, '#bBrk': { icon: 'brake', label: 'Brake' } } });
// first match after the control revamp: let the player pick a layout once (Settings can change it any time)
const needPick = () => !S.set.ctlSeen && !/showcase/.test(location.hash) && (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window);
function ctlPick(go) {
 const c = (n, k, d, rec) => `<button data-cp="${k}" class="${rec ? 'rec' : ''}">${rec ? '<i>Easiest</i>' : ''}<b>${n}</b><span>${d}</span></button>`;
 modal(`<div id="cpick"><h2>Pick Your Controls</h2><p class="mut" style="font-size:14px">You can change this any time in Settings.</p><div class="cp">${c('Auto Gas', 2, 'The car drives itself. Steer with the stick, hold Brake to slow down or back up.', 1)}${c('Pedals', 1, 'Steer with the stick. Hold Gas to go, Brake to stop or reverse.')}${c('Stick', 0, 'One stick does it all: push up to drive, down to reverse, sideways to steer.')}</div></div>`);
 $('mClose').style.display = 'none';
 const h = e => { const b = e.target.closest('[data-cp]'); if (!b) return; $('mBody').removeEventListener('click', h); $('mClose').style.display = ''; S.set.ctl = +b.dataset.cp; S.set.ctlSeen = 1; save(); try { stickLayout() } catch (er) {} $('sModal').classList.add('hide'); sfx.click(); go() }; $('mBody').addEventListener('click', h) }
