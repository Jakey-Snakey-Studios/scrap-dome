// ---------- Scrap City side jobs ----------
// Three glowing job beacons sit around town. Drive into one to start it:
//   Sprint: race through a chain of neon gates before the clock runs out
//   Hit Job: a marked car is out there; wreck it before it gets away
//   Smash Spree: wreck a set number of street props against the clock
// Each pays cash and boost, then a new beacon of that kind turns up somewhere else.
const JOBK = {
 sprint: {n: 'Sprint', col: '#2fe0ff', d: 'Hit every gate before time runs out'},
 hit: {n: 'Hit Job', col: '#ff3b2e', d: 'Wreck the marked car'},
 smash: {n: 'Smash Spree', col: '#ffb020', d: 'Smash street props'}
};
const JB = {geoBeam: new THREE.CylinderGeometry(2.2, 2.6, 34, 20, 1, true), geoRing: new THREE.TorusGeometry(2.8, .18, 8, 40).rotateX(M.PI / 2), geoGate: new THREE.TorusGeometry(5.5, .55, 10, 44)};
function jobMat(col, o = .55) { return new THREE.MeshBasicMaterial({map: beamTex, color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}) }
function jobBeacon(k, x, z) {
 const col = JOBK[k].col, g = new THREE.Group(), beam = new THREE.Mesh(JB.geoBeam, jobMat(col)); beam.position.y = 17; g.add(beam);
 const ring = new THREE.Mesh(JB.geoRing, em(col, 2.6)); ring.position.y = .25; g.add(ring);
 const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .6, toneMapped: false})); halo.scale.set(9, 9, 1); halo.position.y = 2; g.add(halo);
 g.position.set(x, hgt(x, z), z); ARG.add(g); return {k, x, z, g, ring} }
function jobGate(x, z, h) {
 const col = JOBK.sprint.col, g = new THREE.Group(), r = new THREE.Mesh(JB.geoGate, em(col, 3)); r.position.y = 5.8; g.add(r); const bm = new THREE.Mesh(JB.geoBeam, jobMat(col, .4)); bm.scale.set(.45, 1, .45); bm.position.y = 17; g.add(bm);
 const fill = new THREE.Mesh(new THREE.CircleGeometry(5.2, 32), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false})); fill.position.y = 5.8; g.add(fill);
 g.position.set(x, hgt(x, z), z); g.rotation.y = h; ARG.add(g); return g }
function jobKill(o) { if (!o) return; ARG && ARG.remove(o); o.traverse(n => { if (n.isMesh || n.isSprite) n.material.dispose() }) }

function jobsInit() { G.job = {b: [], cur: null, cool: 0, done: 0}; for (const k of ['sprint', 'hit', 'smash']) jobPlace(k) }
function jobPlace(k) { const s = citySpot(70, 220) || citySpot(40, 300); if (!s) return; G.job.b.push(jobBeacon(k, s.x, s.z)) }

function jobStart(b) {
 const J = G.job, me = G.me;
 // a hit job needs a car to hunt: the nearest one at least 40 m off, else any car not right beside you
 let tg = null; if (b.k === 'hit') { const cand = G.cars.filter(c => c.alive && !c.me && !c.cop && M.hypot(c.x - me.x, c.z - me.z) > 15).sort((a, q) => M.hypot(a.x - me.x, a.z - me.z) - M.hypot(q.x - me.x, q.z - me.z)); tg = cand.find(c => M.hypot(c.x - me.x, c.z - me.z) > 40) || cand[0]; if (!tg) { J.cool = 3; sub('No one to hunt yet. Try again in a moment'); return } }
 J.b.splice(J.b.indexOf(b), 1); jobKill(b.g); sfx.rank && sfx.rank();
 const j = {k: b.k, t: 0, lim: 0, n: 0, need: 0, gate: null, tgt: null, mark: null};
 if (b.k === 'sprint') { j.need = 6; j.lim = 16; jobNextGate(j) }
 else if (b.k === 'hit') {
  const t = tg; j.tgt = t; t.hitTgt = 1; t.mad = 1; j.lim = 60; j.need = 1;
  const mk = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.8, 4).rotateX(M.PI), em(JOBK.hit.col, 3)); const bm = new THREE.Mesh(new THREE.CylinderGeometry(.5, .8, 22, 12, 1, true), jobMat(JOBK.hit.col, .5)); bm.position.y = 12;
  j.mark = new THREE.Group(); j.mark.add(mk, bm); ARG.add(j.mark) }
 else { j.need = 12; j.lim = 45; j.n0 = G.jobSmash = 0 }
 J.cur = j; say(JOBK[b.k].n.toUpperCase(), 1.6, 'good'); sub(JOBK[b.k].d + (j.k === 'smash' ? ': ' + j.need : ''), 2.6); jobHud() }

function jobNextGate(j) {
 jobKill(j.gate); j.gate = null; const me = G.me;
 // next gate somewhere ahead-ish on the road network, 45 to 110 m away
 let s = null; for (let t = 0; t < 12 && !s; t++) { const q = citySpot(45, 110); if (!q) continue; const fx = M.sin(me.h), fz = M.cos(me.h), dx = q.x - me.x, dz = q.z - me.z; if ((dx * fx + dz * fz) / M.hypot(dx, dz) > -.3 || t > 8) s = q }
 if (!s) s = citySpot(30, 200); if (!s) return; j.gx = s.x; j.gz = s.z; j.gate = jobGate(s.x, s.z, M.atan2(s.x - me.x, s.z - me.z)) }

function jobEnd(ok) {
 const J = G.job, j = J.cur; if (!j) return; jobKill(j.gate); jobKill(j.mark); if (j.tgt) j.tgt.hitTgt = 0;
 if (ok) { const left = M.max(0, j.lim - j.t), pay = {sprint: 450, hit: 650, smash: 400}[j.k] + M.round(left) * 15; cityPay(pay, JOBK[j.k].n + ' done'); (announce('job done'), say)('JOB DONE +' + fmt(pay), 2, 'good'); cityCombo(300, ''); J.done++; S.jobs = (S.jobs || 0) + 1; daily('job'); sfx.cash && sfx.cash() }
 else { say(j.k === 'hit' && j.tgt && j.tgt.alive ? 'THEY GOT AWAY' : 'OUT OF TIME', 1.8, 'bad') }
 J.cur = null; J.cool = 4; jobPlace(j.k); $('job').classList.add('hide') }

function jobStep(dt) {
 const J = G.job, me = G.me; if (!J || !me) return;
 for (const b of J.b) { b.ring.rotation.y += dt * 1.5; b.g.children[0].material.opacity = .45 + .15 * M.sin(G.t * 3 + b.x) }
 if (J.cool > 0) J.cool -= dt;
 const j = J.cur;
 if (!j) { if (J.cool <= 0 && me.alive) for (const b of J.b) if ((b.x - me.x) ** 2 + (b.z - me.z) ** 2 < 4.2 * 4.2) { jobStart(b); break } return }
 if (!me.alive) return jobEnd(false);
 j.t += dt;
 if (j.k === 'sprint') {
  if (j.gate) { j.gate.children[0].rotation.z += dt; if ((j.gx - me.x) ** 2 + (j.gz - me.z) ** 2 < 6.5 * 6.5) { j.n++; sfx.pick && sfx.pick(); popTxt(me, 'GATE ' + j.n + '/' + j.need, JOBK.sprint.col); if (j.n >= j.need) return jobEnd(true); j.lim += 9; jobNextGate(j) } } }
 else if (j.k === 'hit') { const t = j.tgt; if (!t.alive) return jobEnd(true); j.mark.position.set(t.x, (t.y || 0) + 3.4 + .3 * M.sin(G.t * 5), t.z); j.mark.rotation.y += dt * 3;
  if (t.civ && G.t % 2 < dt) t.mad = 1 }
 else if (j.k === 'smash') { j.n = G.jobSmash || 0; if (j.n >= j.need) return jobEnd(true) }
 if (j.t >= j.lim) return jobEnd(false);
 jobHud() }

function jobHud() { const j = G.job && G.job.cur, el = $('job'); if (!j) { el.classList.add('hide'); return } el.classList.remove('hide'); el.style.setProperty('--jc', JOBK[j.k].col);
 const left = M.max(0, j.lim - j.t), tx = JOBK[j.k].n + '|' + (j.k === 'hit' ? 'Wreck the marked car' : (j.k === 'sprint' ? 'Gate ' : 'Smashed ') + j.n + '/' + j.need) + '|' + M.ceil(left);
 if (el._t !== tx) { el._t = tx; const [a, b, c] = tx.split('|'); el.innerHTML = `<b>${a}</b><span>${b}</span><i class="${left < 6 ? 'lo' : ''}">${c}s</i>` } }

// minimap: job beacons, the next gate and the hit target, with an edge arrow when off the map
function jobMini(g, me, s) { const J = G.job; if (!J) return; const pts = [];
 if (!J.cur) for (const b of J.b) pts.push([b.x, b.z, JOBK[b.k].col, 3.4]);
 else if (J.cur.k === 'sprint' && J.cur.gate) pts.push([J.cur.gx, J.cur.gz, JOBK.sprint.col, 4]);
 else if (J.cur.k === 'hit' && J.cur.tgt) pts.push([J.cur.tgt.x, J.cur.tgt.z, JOBK.hit.col, 4]);
 for (const [px, pz, col, r] of pts) { let x = 62 + (px - me.x) * s, y = 62 + (pz - me.z) * s; const out = x < 6 || y < 6 || x > 118 || y > 118;
  if (out) { const a = M.atan2(y - 62, x - 62); x = 62 + M.cos(a) * 56; y = 62 + M.sin(a) * 56; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(6, 0); g.lineTo(-4, 4); g.lineTo(-4, -4); g.fill(); g.restore() }
  else { g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke() } } }
