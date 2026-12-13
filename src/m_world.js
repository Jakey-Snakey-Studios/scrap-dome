// ---------- world and terrain life ----------
// Arena hazards (flame grates, saw pillars, mud pits), the crowd cheering big wrecks with camera flashes in the stands,
// rain and lightning, wet roads that slide, spray off the tyres, speed lines and wind at high speed.

// ===== recorded sounds for the world (CC0, BigSoundBank via free-sfx-download): crowd, horn, thunder, rain, wind, glass, metal, concrete, fire =====
const REC = {b: {}, loading: 0, loops: {}};
function recLoad() { if (REC.loading || !ac) return; REC.loading = 1; for (const k of ['cheer', 'honk', 'thunder', 'glass', 'clang', 'concrete', 'flame', 'rain', 'wind'])
 fetch('assets/sfx/' + k + '.mp3').then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => dec().decodeAudioData(a, ok, no))).then(b => { REC.b[k] = b }).catch(() => {}) }
function recPlay(k, v = .7, rate = 1) { if (!ac || !S.set.sound) return; recLoad(); const b = REC.b[k]; if (!b) return; try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(sfxG); s.start() } catch (e) {} }
function recLoop(k, v) { if (!ac) return; recLoad(); let L = REC.loops[k]; if (!L) { const b = REC.b[k]; if (!b) return; try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(sfxG); s.start(); L = REC.loops[k] = {s, g} } catch (e) { return } }
 L.g.gain.setTargetAtTime(S.set.sound ? v : 0, ac.currentTime, .4) }
function recHush() { if (!ac) return; for (const k in REC.loops) REC.loops[k].g.gain.setTargetAtTime(0, ac.currentTime, .15) }
// distance falloff for a sound at x,z
const recVol = (x, z, v, far = 60) => v * M.max(0, 1 - M.sqrt(camDist2(x, z)) / far);

// ===== arena hazards =====
const HZ = {list: [], stat: []};
const hzM = {grate: new THREE.MeshStandardMaterial({color: '#2a2d31', metalness: .8, roughness: .4}), steel: new THREE.MeshStandardMaterial({color: '#8d939b', metalness: .9, roughness: .3}),
 mud: new THREE.MeshStandardMaterial({color: '#4a3622', roughness: 1, transparent: true, opacity: .92})};
const hzSawGeo = (() => { const s = new THREE.Shape(), n = 16, R = 1.9, r = 1.55; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r : R; i ? s.lineTo(M.cos(a) * rr, M.sin(a) * rr) : s.moveTo(rr, 0) } const h = new THREE.Path(); h.absarc(0, 0, .35, 0, TAU, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, {depth: .12, bevelEnabled: false}).rotateX(M.PI / 2) })();
function hzClear() { for (const h of HZ.list) if (h.g) ARG && ARG.remove(h.g); HZ.list.length = 0; if (HZ.wim) { for (const m of HZ.wim) { ARG && ARG.remove(m); m.dispose() } HZ.wim = null } for (const o of HZ.stat) { const i = STAT.indexOf(o); if (i >= 0) STAT.splice(i, 1) } HZ.stat.length = 0 }
function hzSpot(minR, maxR) { for (let t = 0; t < 60; t++) { const a = rnd(TAU), r = rnd(minR, maxR) * (ext() - (AR.bank || 0)), x = M.cos(a) * r, z = M.sin(a) * r;
  if (inLava(x, z) || (AR.ramps && hRamp(x, z) > 0) || STAT.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + 5) ** 2) || HZ.list.some(h => (h.x - x) ** 2 + (h.z - z) ** 2 < 100) || PU.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < 25)) continue; return {x, z} } return null }
const HZBARS = mergeGeometries([0, 1, 2, 3].map(k => new THREE.BoxGeometry(3.6, .06, .14).rotateY(k * M.PI / 4)));
const HZRUB = (() => { const parts = [[-.65, .2, .1, .9, .4, .8, .3], [.45, .16, -.15, .8, .32, .7, -.5], [.05, .45, .25, .7, .35, .55, .9], [.85, .12, .3, .45, .24, .4, .2], [-.2, .1, -.38, .5, .2, .35, 1.4]];
 return mergeGeometries(parts.map(([x, y, z, w, h, d, r]) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(r * .35); g.rotateY(r); g.translate(x, y, z); return g })) })();
function hzWallBreak(h, c) { if (!HZ.wim) return; const [blk, str, rub] = HZ.wim, o = new THREE.Object3D(), y = hgt(h.x, h.z); o.scale.set(0, 0, 0); o.updateMatrix(); blk.setMatrixAt(h.ix, o.matrix); str.setMatrixAt(h.ix, o.matrix);
 o.scale.set(1, 1, 1); o.position.set(h.x + c.vx * .03, y, h.z + c.vz * .03); o.rotation.set(0, -h.a + rnd(-.4, .4), 0); o.updateMatrix(); rub.setMatrixAt(h.ix, o.matrix); for (const m of HZ.wim) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere() }
 debris(c, h.x, .8, h.z, 6, '#b9b4aa', .28) }
/* 0.14.21: mud pits get a ragged soft edge and a wet sheen, and match their arena (they were one hard-edged brown disc everywhere, which read
   as a stain on the Neon Dome grid and the Night Lot tarmac). The slowing is unchanged */
let MUDA = null; const MUDM = {}, MUDC = {junk: ['#2e1d10', .45, .6], lot: ['#050607', .1, .9], lava: ['#100806', .4, .4], neon: ['#12041c', .5, .2, '#ff2fd0']};
function mudMat() { const id = AR.id in MUDC ? AR.id : 'junk'; if (MUDM[id]) return MUDM[id];
 if (!MUDA) MUDA = cvTex(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.2)';   /* soft edge: the ragged shape drawn 8 times from a little bigger to a little smaller (no canvas blur: old Safari has none) */
  for (let s = 0; s < 8; s++) { const k = 1.12 - s * .04; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * M.PI * 2, rr = w * k * (.36 + .03 * M.sin(a * 2 + 1) + .022 * M.sin(a * 5 + 2) + .012 * M.sin(a * 11)); g.lineTo(w / 2 + M.cos(a) * rr, h / 2 + M.sin(a) * rr) } g.fill() } });
 const [col, rough, env, glow] = MUDC[id]; return MUDM[id] = new THREE.MeshStandardMaterial({color: col, roughness: rough, metalness: 0, transparent: true, opacity: 1, alphaMap: MUDA, depthWrite: false, envMap: SC.environment || null, envMapIntensity: env, emissive: glow || '#000', emissiveIntensity: glow ? .13 : 0}) }   /* own envMap so the sheen strength applies; Neon Dome: a faint magenta ooze, readable on the black grid */
function hazBuild() { hzClear(); if (!ARG || AR.shape === 'city') return;
 const tier = (G && G.tier) || 0, nJ = 2 + (tier >= 1 ? 1 : 0), nS = 1 + (tier >= 2 ? 1 : 0), nM = AR.ice ? 0 : 2;
 for (let i = 0; i < nJ; i++) { const s = hzSpot(.2, .62); if (!s) continue; const g = new THREE.Group(), base = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, .14, 24), hzM.grate); base.position.y = .07; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, .09, 6, 32).rotateX(M.PI / 2), em('#ff7a1a', 1)); ring.position.y = .16; g.add(ring);
  { const b = new THREE.Mesh(HZBARS, hzM.steel); b.position.y = .16; g.add(b) }   /* the four grate bars are one shape (Dec 12) */
  g.position.set(s.x, hgt(s.x, s.z), s.z); ARG.add(g); HZ.list.push({k: 'jet', x: s.x, z: s.z, g, ring, ph: i * 2.3, on: 0}) }
 for (let i = 0; i < nS; i++) { const s = hzSpot(.25, .55); if (!s) continue; const g = new THREE.Group(), post = new THREE.Mesh(new THREE.CylinderGeometry(.55, .7, 2.6, 16), hzM.steel); post.position.y = 1.3; g.add(post);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .25, 16), em('#ff3b2e', 1.6)); cap.position.y = 2.7; g.add(cap);
  const saw = new THREE.Mesh(hzSawGeo, hzM.steel); saw.position.y = .95; g.add(saw);
  g.position.set(s.x, hgt(s.x, s.z), s.z); g.traverse(n => { if (n.isMesh) n.castShadow = true }); ARG.add(g); const st = {x: s.x, z: s.z, r: .8, h: 2.8}; STAT.push(st); HZ.stat.push(st); HZ.list.push({k: 'saw', x: s.x, z: s.z, g, saw}) }
 // breakable barricades: rows of concrete blocks that open new lines when you ram through them
 const bm = new THREE.MeshStandardMaterial({color: '#b9b4aa', roughness: .9}), bs = new THREE.MeshStandardMaterial({color: '#e0a020', roughness: .7}), bg = new THREE.BoxGeometry(2.3, 1.1, 1), sg = new THREE.BoxGeometry(2.32, .18, 1.02);
 // (Dec 12) all barricade blocks draw as one instanced mesh, the stripes as another; a smash swaps the block for pre-broken rubble (a third instanced mesh) plus pooled dust, no physics bodies
 const walls = [];
 for (let w = 0; w < 2; w++) { const s = hzSpot(.2, .5); if (!s) continue; const a = rnd(TAU), ca = M.cos(a), sa = M.sin(a);
  for (let b = -2; b <= 2; b++) { const x = s.x + ca * b * 2.4, z = s.z + sa * b * 2.4; if (inLava(x, z)) continue;
   const so = {x, z, r: 1.05, h: 1.1}; STAT.push(so); HZ.stat.push(so); const h = {k: 'wall', x, z, g: null, so, a, ix: walls.length}; HZ.list.push(h); walls.push(h) } }
 if (walls.length) { const n = walls.length, blk = new THREE.InstancedMesh(bg, bm, n), str = new THREE.InstancedMesh(sg, bs, n), rub = new THREE.InstancedMesh(HZRUB, bm, n), o = new THREE.Object3D();
  for (const im of [blk, str, rub]) { im.castShadow = true; im.receiveShadow = true; ARG.add(im) }
  walls.forEach((h, i) => { const y = hgt(h.x, h.z); o.rotation.set(0, -h.a, 0); o.scale.set(1, 1, 1); o.position.set(h.x, y + .55, h.z); o.updateMatrix(); blk.setMatrixAt(i, o.matrix); o.position.y = y + .8; o.updateMatrix(); str.setMatrixAt(i, o.matrix); o.scale.set(0, 0, 0); o.updateMatrix(); rub.setMatrixAt(i, o.matrix) });
  HZ.wim = [blk, str, rub] }
 for (let i = 0; i < nM; i++) { const s = hzSpot(.15, .6); if (!s) continue; const r = rnd(5, 7), m = new THREE.Mesh(new THREE.CircleGeometry(r * 1.3, 28).rotateX(-M.PI / 2), mudMat()); m.position.set(s.x, hgt(s.x, s.z) + .04, s.z); m.receiveShadow = true; m.renderOrder = -1; ARG.add(m); HZ.list.push({k: 'mud', x: s.x, z: s.z, r, g: m}) } }

function hazStep(dt) { if (!HZ.list.length || !G || G.state !== 'run') return;
 for (const h of HZ.list) {
  if (h.k === 'jet') { const cyc = (G.t + h.ph) % 7, warn = cyc > 4.2 && cyc < 5, on = cyc >= 5; h.ring.material.emissiveIntensity = on ? 4 : warn ? 1.5 + 1.5 * M.sin(G.t * 30) : .6;
   if (on) { if (!h.on) { h.on = 1; recPlay('flame', recVol(h.x, h.z, .7)) } for (let n = 0; n < 3; n++) fire(h.x + rnd(-.7, .7), hgt(h.x, h.z) + .3 + rnd(0, 3.5), h.z + rnd(-.7, .7), 1.5); if (M.random() < .3) lightAt(h.x, 2.5, h.z, '#ff8a2a', 30, .12, 'hz' + h.x);
    for (const c of G.cars) if (c.alive && !c.air && (c.x - h.x) ** 2 + (c.z - h.z) ** 2 < 2.4 * 2.4) { hurt(c, 32 * dt, null, 'fire'); if (c.fireT !== undefined) c.burnT = M.max(c.burnT || 0, 1.5); if (c.me && G.t - (h.said || -9) > 2) { h.said = G.t; say('FLAME GRATE!', .7, 'bad') } } }
   else h.on = 0 }
  else if (h.k === 'saw') { h.saw.rotation.y += dt * 14;
   for (const c of G.cars) { if (!c.alive) continue; const dx = c.x - h.x, dz = c.z - h.z, d = M.hypot(dx, dz); if (d < 2.6 + c.Wd * .5) { hurt(c, 26 * dt, null, 'saw'); c.vx += dx / (d || 1) * 9 * dt * 6; c.vz += dz / (d || 1) * 9 * dt * 6; if (M.random() < .6) sparks(h.x + dx / (d || 1) * 1.9, 1, h.z + dz / (d || 1) * 1.9, 3, -dx / (d || 1), -dz / (d || 1)); if (c.me && G.t - (h.said || -9) > 1.5) { h.said = G.t; fx('wheel', .6); cam.sh = M.max(cam.sh, .4) } } } }
  else if (h.k === 'wall') { if (h.broken) continue; for (const c of G.cars) { if (!c.alive) continue; const v = M.hypot(c.vx, c.vz); if (v < 11 || (c.x - h.x) ** 2 + (c.z - h.z) ** 2 > 2.4 * 2.4) continue;
    h.broken = 1; hzWallBreak(h, c); const i = STAT.indexOf(h.so); if (i >= 0) STAT.splice(i, 1); c.vx *= .72; c.vz *= .72; for (let n = 0; n < 4; n++) smoke(h.x + rnd(-1, 1), .8, h.z + rnd(-1, 1), 0, 1.2); sparks(h.x, .8, h.z, 10, 0, 0);
    for (let n = 0; n < 18; n++) PADD.add(h.x + rnd(-1, 1), rnd(.4, 1.2), h.z + rnd(-1, 1), c.vx * .4 + rnd(-4, 4), rnd(3, 8), c.vz * .4 + rnd(-4, 4), rnd(.8, 1.4), rnd(.18, .32), 0, .72, .7, .66, 1, 16, .4);
    if (camDist2(h.x, h.z) < 60 * 60) { fx('thud', .8); recPlay('concrete', recVol(h.x, h.z, .9), rnd(.85, 1.05)) } if (c.me) { popTxt(c, 'SMASHED THROUGH', '#e0a020'); cam.sh = M.max(cam.sh, .5) } break } }
  else if (h.k === 'mud') { for (const c of G.cars) { if (!c.alive || c.air || (c.hover > 0)) continue; if ((c.x - h.x) ** 2 + (c.z - h.z) ** 2 < h.r * h.r) { const k = 1 - M.min(.9, 2.2 * dt); c.vx *= k; c.vz *= k; const v = M.hypot(c.vx, c.vz); if (v > 3 && M.random() < .5) PSMK.add(c.x + rnd(-1, 1), .4, c.z + rnd(-1, 1), rnd(-2, 2), rnd(2, 4), rnd(-2, 2), .9, .5, 0, .29, .21, .13, .5, 1.2, 1); if (c.me && G.t - (h.said || -9) > 4) { h.said = G.t; popTxt(c, 'MUD', '#a07a4a') } } } } } }

// ===== crowd: cheers and camera flashes when a car is wrecked =====
const CROWD = {fl: [], n: 0, alive: new Set()};
const flashMat = new THREE.SpriteMaterial({map: glowTex, color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false});
function crowdBuild() { for (const s of CROWD.fl) ARG && ARG.remove(s.s); CROWD.fl.length = 0; CROWD.alive = new Set(); if (!ARG || AR.shape === 'city') return;
 const n = IS_PHONE ? 24 : 48, R = ext() + 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.05, .05), s = new THREE.Sprite(flashMat.clone()); s.scale.set(2.4, 2.4, 1); s.material.opacity = 0; s.visible = false;
  s.position.set(M.cos(a) * R * (AR.shape === 'circle' ? 1 : 1), (AR.bh || 6) + rnd(3, 9), M.sin(a) * R); ARG.add(s); CROWD.fl.push({s, t: 0}) } }
function cheer(big) { recPlay('cheer', big ? .75 : .5, rnd(.95, 1.05)); CROWD.n = big ? 26 : 14 }
function crowdStep(dt) { if (!G || AR.shape === 'city') return;
 // a car that was alive last frame and isn't now: the crowd goes wild
 for (const c of G.cars) { if (c.alive) CROWD.alive.add(c); else if (CROWD.alive.has(c)) { CROWD.alive.delete(c); if (G.state === 'run') { cheer(c.boss || c.me); if (c.lastHit && c.lastHit.by === G.me && !c.me && M.random() < .7) feed(`<b style="color:#ffd23f">📢 ${pick(CALLS)}</b>`) } } }
 if (CROWD.n > 0 && CROWD.fl.length) { if (M.random() < .5) { CROWD.n--; const f = pick(CROWD.fl); f.t = .12 } }
 for (const f of CROWD.fl) { if (f.t > 0) { f.t -= dt; f.s.material.opacity = f.t > 0 ? 1 : 0; f.s.visible = f.t > 0 } } }

// ===== weather: rain, lightning, wet roads =====
const WX = {on: 0, amt: 0, lines: null, n: 0, pos: null, vel: null, next: 0, flash: 0, bolt: 0, ok: false};
function wxMode() { return S.set.wx ?? 0 }   // 0 auto, 1 clear, 2 rain
function wxInit() { if (WX.lines) return; WX.n = IS_PHONE ? 700 : IS_PC ? 2200 : 1400; const g = new THREE.BufferGeometry(); WX.pos = new Float32Array(WX.n * 6); g.setAttribute('position', new THREE.BufferAttribute(WX.pos, 3));
 WX.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: '#bcd4ff', transparent: true, opacity: .0, depthWrite: false, toneMapped: false})); WX.lines.frustumCulled = false; SC.add(WX.lines);
 for (let i = 0; i < WX.n; i++) wxDrop(i, true) }
function wxDrop(i, any) { const cx = CAM.position.x, cy = CAM.position.y, cz = CAM.position.z, x = cx + rnd(-30, 30), z = cz + rnd(-30, 30), y = any ? cy + rnd(-8, 22) : cy + rnd(14, 22), o = i * 6, L = .9;
 WX.pos[o] = x; WX.pos[o + 1] = y; WX.pos[o + 2] = z; WX.pos[o + 3] = x + .12; WX.pos[o + 4] = y - L; WX.pos[o + 5] = z + .05 }
function wxStep(dt) { if (!G) return; const mode = wxMode(), arena = AR.shape !== 'city';
 // auto: Scrap City rains on and off (a few minutes each), arenas stay dry unless the arena is a night one
 if (mode === 0) { if (G.t > WX.next) { WX.next = G.t + rnd(70, 160); WX.on = arena ? (AR.night && M.random() < .4 ? 1 : 0) : (M.random() < .55 ? 1 : 0); if (WX.on && G.state === 'run' && !G.demo) sub(arena ? 'Rain over the arena · it gets slippery' : 'Rain rolling in · roads get slippery', 2.4) } }
 else WX.on = mode === 2 ? 1 : 0;
 WX.amt += ((WX.on ? 1 : 0) - WX.amt) * M.min(1, dt * .35); G.wet = WX.amt;
 if (ac) recLoop('rain', WX.amt * (AR.shape === 'city' ? .5 : .4));
 if (WX.amt < .02) { if (WX.lines) WX.lines.visible = false; return }
 wxInit(); WX.lines.visible = true; WX.lines.material.opacity = .42 * WX.amt;
 const fall = 26 * dt, wind = 3 * dt, cy = CAM.position.y, cx = CAM.position.x, cz = CAM.position.z, P = WX.pos;
 for (let i = 0; i < WX.n; i++) { const o = i * 6; P[o + 1] -= fall; P[o + 4] -= fall; P[o] += wind; P[o + 3] += wind;
  if (P[o + 4] < cy - 9 || M.abs(P[o] - cx) > 32 || M.abs(P[o + 2] - cz) > 32) wxDrop(i, false) }
 WX.lines.geometry.attributes.position.needsUpdate = true;
 // spray off your tyres on a wet road
 const me = G.me; if (me && me.alive && !me.air) { const v = M.hypot(me.vx, me.vz); if (v > 9 && M.random() < WX.amt * .8) { const b = fwd(me, _f); PSMK.add(me.x - b.x * me.L * .5 + rnd(-.8, .8), .35, me.z - b.z * me.L * .5 + rnd(-.8, .8), -b.x * v * .2 + rnd(-1, 1), rnd(1, 2.5), -b.z * v * .2 + rnd(-1, 1), .8, .5, 0, .8, .85, .9, .35, 1.4, 1) } }
 // lightning: two quick flashes and a roll of thunder a moment later
 if (WX.amt > .7 && G.t > WX.bolt) { WX.bolt = G.t + rnd(14, 34); WX.flash = .55; if (ac && S.set.sound) { setTimeout(() => recPlay('thunder', .85, rnd(.85, 1.05)), 500 + rnd(0, 900)) } }
 if (WX.flash > 0) { WX.flash -= dt; const k = WX.flash > .4 ? 1 : WX.flash > .3 ? 0 : WX.flash > .15 ? .7 : 0; HEMI.intensity = (HEMI.userData.i0 ?? (HEMI.userData.i0 = HEMI.intensity)) * (1 + k * 2.2); if (WX.flash <= 0) HEMI.intensity = HEMI.userData.i0 }
 else if (HEMI.userData.i0 != null) { HEMI.intensity = HEMI.userData.i0; delete HEMI.userData.i0 } }


// ===== Scrap City life: traffic that honks and dodges, shop glass that shatters, districts with their own air =====
const DFOG = ['#3a2a22', '#1a2236', '#1e2a24', '#14262e', '#2a2218', '#2c1636'];   // Rustworks rust, Downtown steel blue, Maple green, Docks sea teal, Old Town amber, Neon Strip violet
function cityLife(dt) { if (!G || G.mode !== 'city' || G.state !== 'run') return; const me = G.me; if (!me || !me.alive) return;
 const v = M.hypot(me.vx, me.vz), f = fwd(me, _f);
 // honk and swerve: a car in your path when you come in fast
 if (v > 14) for (const c of G.cars) { if (!c.alive || !c.civ || c.mad) continue; const dx = c.x - me.x, dz = c.z - me.z, d = M.hypot(dx, dz); if (d > 16 || d < 2) continue; const ahead = (dx * f.x + dz * f.z) / d; if (ahead < .7) continue;
  if (G.t - (c.honkT || -9) > 3) { c.honkT = G.t; if (camDist2(c.x, c.z) < 40 * 40) recPlay('honk', recVol(c.x, c.z, .55, 40), rnd(.9, 1.1)) }
  const side = (dx * -f.z + dz * f.x) >= 0 ? 1 : -1; c.dodge = .6; c.dodgeS = side }
 for (const c of G.cars) if (c.dodge > 0) { c.dodge -= dt; const fz = fwd(me, _f); c.vx += -fz.z * c.dodgeS * 9 * dt; c.vz += fz.x * c.dodgeS * 9 * dt }
 // slam a shop front: glass everywhere
 if (v > 12 && citySdf(me.x, me.z) < 1.4 && G.t - (G.glassT || -9) > .8 && (() => { const e = .3, nx = citySdf(me.x + e, me.z) - citySdf(me.x - e, me.z), nz = citySdf(me.x, me.z + e) - citySdf(me.x, me.z - e), l = M.hypot(nx, nz) || 1; return (me.vx * nx + me.vz * nz) / l < -6 })()) { G.glassT = G.t; for (let n = 0; n < 26; n++) PADD.add(me.x + f.x * 2 + rnd(-1.5, 1.5), rnd(.6, 2.4), me.z + f.z * 2 + rnd(-1.5, 1.5), rnd(-5, 5) - f.x * 3, rnd(2, 6), rnd(-5, 5) - f.z * 3, rnd(.6, 1.1), rnd(.08, .16), 0, .75, .9, 1, 1, 14, .6); recPlay('glass', .75, rnd(.9, 1.1)); cityCombo(15, 'SHOP FRONT') }
 // clip a lamp post: it folds over instead of stopping you
 const LP = CT && CT.lampPts; if (LP && v > 7) for (let n = 0; n < LP.length; n++) { const q = LP[n]; if (q.bent || (q.x - me.x) ** 2 + (q.z - me.z) ** 2 > 1.6 * 1.6) continue; q.bent = 1;
  const o = _lo, ang = M.atan2(me.vx, me.vz); o.position.set(q.x, KERB, q.z); o.rotation.set(0, ang, 0); o.rotateX(1.05); o.translateY(3.5); o.updateMatrix(); CT.lampPole.setMatrixAt(n, o.matrix); CT.lampPole.instanceMatrix.needsUpdate = true;
  sparks(q.x, 1, q.z, 10, -me.vx / v, -me.vz / v); recPlay('clang', .7, rnd(.9, 1.15)); me.vx *= .93; me.vz *= .93; cityCombo(20, 'LAMP POST') }
 // each district tints the night air its own colour
 if (SC.fog) { const z = G.zone >= 0 && G.zone <= 5 ? G.zone : 1, tc = _wc.set(DFOG[z]); SC.fog.color.lerp(tc, M.min(1, dt * .6)) } }
const _wc = new THREE.Color(), _lo = new THREE.Object3D();

// ===== night arenas: searchlights sweep the floor =====
const SPOT = {l: []};
function spotBuild() { for (const s of SPOT.l) ARG && ARG.remove(s.g); SPOT.l.length = 0; if (!ARG || AR.shape === 'city' || !AR.night) return;
 const R = ext() + 6, cols = ['#9fd8ff', '#ffe0a0', '#ff9ad8', '#a0ffc8'];
 for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, g = new THREE.Group(), cone = new THREE.Mesh(new THREE.ConeGeometry(7, 46, 24, 1, true), new THREE.MeshBasicMaterial({map: beamTex, color: cols[i], transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}));
  cone.position.y = -23; const pivot = new THREE.Group(); pivot.add(cone); g.add(pivot); g.position.set(M.cos(a) * R, (AR.bh || 6) + 16, M.sin(a) * R); ARG.add(g); SPOT.l.push({g, pivot, a, ph: i * 1.7}) } }
function spotStep() { for (const s of SPOT.l) { const t = G.t * .35 + s.ph; s.g.rotation.y = -s.a + M.PI / 2 + M.sin(t) * .6; s.pivot.rotation.x = .55 + M.sin(t * 1.3) * .25 } }

// ===== the commentator: one line in the feed for your takedowns =====
const CALLS = ['WHAT A HIT!', 'Send that one to the scrapyard!', 'Lights out!', 'That car is now modern art.', 'Somebody call a tow truck!', 'Bodywork? What bodywork?', 'Flattened!', 'The crowd loves it!', 'Folded like a lawn chair!', 'That is going on the highlight reel!'];

// ===== speed lines and wind =====
let SPL = null;
function splInit() { SPL = document.createElement('canvas'); SPL.id = 'spl'; const w = 512, h = 512; SPL.width = w; SPL.height = h; const g = SPL.getContext('2d'); g.translate(w / 2, h / 2);
 for (let i = 0; i < 90; i++) { const a = rnd(TAU), r0 = rnd(150, 230), r1 = r0 + rnd(40, 110); g.strokeStyle = `rgba(255,255,255,${rnd(.15, .5)})`; g.lineWidth = rnd(.6, 2); g.beginPath(); g.moveTo(M.cos(a) * r0, M.sin(a) * r0); g.lineTo(M.cos(a) * r1, M.sin(a) * r1); g.stroke() }
 document.getElementById('app').appendChild(SPL) }
function speedFx(dt) { const me = G && G.me; let k = 0; if (me && me.alive && G.state === 'run' && !G.demo) { const kmh = M.hypot(me.vx, me.vz) * 3.6; k = clamp((kmh - 170) / 140, 0, 1) }
 if (!SPL && k > 0) splInit(); if (SPL) { const o = (k * .55).toFixed(2); if (SPL._o !== o) { SPL._o = o; SPL.style.opacity = o } if (k > 0) SPL.style.transform = `scale(${(1.05 + .05 * M.sin(G.t * 40)).toFixed(3)}) rotate(${(G.t * 20 % 360).toFixed(0)}deg)` }
 if (ac) recLoop('wind', k * .5 + (G && G.wet ? G.wet * .08 : 0)) }

// dust kicked up behind cars on dirt floors (not when it's raining)
function dustStep() { if (!G || G.state !== 'run' || AR.shape === 'city' || AR.ice || (G.wet || 0) > .3 || !/ground|dirt|sand|mud/.test(AR.tex || '')) return; const tc = new THREE.Color(AR.tint || '#c8a070');
 for (const c of G.cars) { if (!c.alive || c.air) continue; const v = M.hypot(c.vx, c.vz); if (v < 10 || M.random() > (c.me ? .7 : .35) || camDist2(c.x, c.z) > 70 * 70) continue; const b = fwd(c, _f);
  PSMK.add(c.x - b.x * c.L * .55 + rnd(-.8, .8), .3, c.z - b.z * c.L * .55 + rnd(-.8, .8), -b.x * v * .15 + rnd(-1, 1), rnd(.6, 1.6), -b.z * v * .15 + rnd(-1, 1), rnd(.9, 1.6), rnd(.8, 1.3), 2.2, tc.r * .9, tc.g * .85, tc.b * .8, .28, -.1, .8) } }
function worldStep(dt) { if (!G) return; hazStep(dt); crowdStep(dt); wxStep(dt); speedFx(dt); dustStep(); cityLife(dt); dailyStep(dt); if (SPOT.l.length) spotStep() }
