// ================= SMASH ZONES (0.14.0) =================
// Jacob, Dec 12: "We added destructible environment to this at some point but I guess it didn't get pushed through."
// The destruction he remembers is Wreck Rally's Smash Zones (0.9.3 and 0.9.4, a 2D game). This is the same design rebuilt in 3D for Scrap City:
//  1. FROZEN UNTIL HIT: every intact fence panel, brick wall, crate, tyre stack and market stall is one instance in a shared mesh per kind,
//     with a box collider in a grid. They cost nothing until something touches them.
//  2. A CAP ON MOVING PIECES: a broken piece throws real chunks (planks, bricks, tyres, cloth). At most SZ.MOVE fly at once; the oldest
//     settle early, and settled chunks stay on the ground as rubble. When the pool is full, the oldest rubble is reused.
//  3. CARS PLOUGH THROUGH: light pieces break at any real speed, brick walls only when you hit them hard; each one costs a little speed.
//     Bullets chip pieces down and explosions smash everything nearby (28 pieces at most per blast).
//  Park trees come down too: ram one hard, shoot it enough, or blow it up.
//  ?smash=0 in the address turns Smash Zones off on that device, ?smash=1 turns them back on.

// 0.14.31 (iPad Graphics Reset in Scrap City): phones and tablets share the light limits. IS_PHONE is false on the iPad,
// so 0.14.29's new smashables gave it the full PC amount (graphics memory about 240 MB of its 250 MB budget).
const SZ_LITE = !IS_PC;
const SZ = {on: true, live: 0, pcs: [], grid: new Map(), im: {}, ch: [], chI: 0, nMove: 0, trees: null, fall: [], arg: null, n: 0, kick: 0,
 CELL: 8, CHN: SZ_LITE ? 480 : 900, MOVE: SZ_LITE ? 90 : 160, CAPB: 28};
try { const q = location.search.match(/[?&]smash=([01])/); if (q) localStorage.setItem('sd_smash', q[1]); SZ.on = localStorage.getItem('sd_smash') !== '0' } catch (e) {}

// what each kind is made of. hl/hw/h: half length, half width, height (metres). m: mass. brk: the speed it takes to break it.
// hp: what bullets must chew through. bits: the chunks it breaks into: [count, [length, height, width], colours]
const SZK = {
 fence: {hl: 1.2, hw: .1, h: 1.35, m: 35, brk: 2.5, hp: 14, snd: 'thud', bits: [[8, [.8, .04, .16], ['#8a5f3a', '#7a5232', '#9a6c44']], [2, [.1, 1.3, .1], ['#5e4028']]]},
 brick: {hl: 1, hw: .16, h: 1.15, m: 420, brk: 7, hp: 45, snd: 'wall', dust: 5, bits: [[12, [.24, .08, .12], ['#9a4a32', '#8a3f2a', '#a8583c', '#7c3a28']], [4, [.42, .2, .3], ['#8e4630', '#a05038']]]},
 crate: {hl: .6, hw: .6, h: 1.2, m: 45, brk: 2, hp: 14, snd: 'thud', bits: [[7, [1.1, .05, .2], ['#9a6a3a', '#8a5a2e', '#a8784a']], [2, [.12, 1.1, .12], ['#5a3a1e']]]},
 tyres: {hl: .45, hw: .45, h: .75, m: 40, brk: 2.5, hp: 22, snd: 'thud', bits: [[3, [.7, .24, .7], ['#1c1c1e', '#252528']]]},
 stall: {hl: 1.1, hw: .55, h: 2.1, m: 60, brk: 2.5, hp: 14, snd: 'thud', bits: [[4, [.07, .95, .07], ['#6a4a2e']], [2, [1.2, .05, .55], ['#9a7048']], [4, [.55, .02, .5], ['#c0392b', '#e8e0d0', '#2a7ab0', '#e0a020']]]},
 /* 0.14.29 (Jacob: "add more variants of destructable items"): pavement and yard pieces. Same rules: frozen until hit, one draw call per kind */
 cafe: {hl: .9, hw: .5, h: 2.5, m: 30, brk: 2, hp: 10, snd: 'thud', bits: [[4, [.6, .03, .5], ['#c0392b', '#f2e8d8']], [6, [.05, .5, .05], ['#2a2d33']], [2, [.45, .04, .45], ['#d8d0c0']]]},
 phone: {hl: .45, hw: .45, h: 2.3, m: 140, brk: 3.5, hp: 20, snd: 'thud', glass: 1, bits: [[10, [.22, .02, .22], ['#cfeaf5', '#a9cfe0']], [4, [.08, 1.1, .08], ['#a8201a']], [1, [.9, .08, .9], ['#a8201a']]]},
 busstop: {hl: 1.6, hw: .6, h: 2.35, m: 180, brk: 4, hp: 30, snd: 'thud', glass: 1, bits: [[14, [.3, .02, .3], ['#cfeaf5', '#a9cfe0']], [3, [1.1, .06, .6], ['#2a2d33']], [4, [.07, 1.2, .07], ['#2a2d33']], [2, [.6, .05, .4], ['#9a6a3a', '#e8c040']]]},
 dumpster: {hl: .98, hw: .6, h: 1.25, m: 350, brk: 6, hp: 45, snd: 'wall', dust: 3, bits: [[3, [.9, .06, .6], ['#2f6a3e', '#1f4a2a']], [6, [.32, .28, .32], ['#16181b', '#22252a']], [5, [.2, .05, .15], ['#e8e0d0', '#9a7048']]]},
 pallet: {hl: .6, hw: .5, h: .45, m: 30, brk: 1.5, hp: 8, snd: 'thud', bits: [[8, [1.1, .03, .16], ['#b08a5a', '#a07a4a']]]},
 barrier: {hl: .9, hw: .25, h: 1.05, m: 15, brk: 1.5, hp: 6, snd: 'thud', bits: [[4, [.6, .2, .05], ['#e8641a', '#f2f2f2']], [2, [.06, .9, .06], ['#e8641a']]]},
 produce: {hl: .95, hw: .4, h: 1.9, m: 35, brk: 1.8, hp: 8, snd: 'thud', bits: [[10, [.14, .14, .14], ['#e0a020', '#c0392b', '#5a9a3a', '#f0b830']], [3, [.55, .03, .55], ['#9a7048']], [1, [1.2, .03, .7], ['#2a7ab0']]]},
 /* round pieces that topple instead of shattering: park and street trees, every street lamp and every traffic-signal mast */
 tree: {round: 1, m: 300, brk: 9, hp: 35}, lamp: {round: 1, m: 90, brk: 6, hp: 22}, mast: {round: 1, m: 400, brk: 11, hp: 70}};
const SZL = {tree: ['TIMBER', 40], lamp: ['LAMP POST', 20], mast: ['RED LIGHT', 35], brick: ['WALL', 15], stall: ['MARKET STALL', 8], cafe: ['CAFE CRASH', 12], phone: ['WRONG NUMBER', 15], busstop: ['MISSED THE BUS', 25], dumpster: ['DUMPSTER', 15], pallet: ['SMASH', 6], barrier: ['ROAD WORKS', 8], produce: ['FIVE A DAY', 10]};

// ---------- the intact pieces' shapes (vertex coloured, so each kind is one draw call for the whole city) ----------
function szGeo(k) {
 const B = (sx, sy, sz, x, y, z, c, ry) => { const g = new THREE.BoxGeometry(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); return [g, c] };
 if (k === 'fence') { const p = [B(.1, 1.35, .1, -1.15, .675, 0, '#5e4028'), B(.1, 1.35, .1, 1.15, .675, 0, '#5e4028'), B(2.4, .08, .05, 0, .35, -.05, '#6a4a2e'), B(2.4, .08, .05, 0, 1.05, -.05, '#6a4a2e')];
  for (let i = 0; i < 9; i++) p.push(B(.24, 1.2 + (i % 3) * .05, .03, -1.04 + i * .26, .62, .01, ['#8a5f3a', '#7a5232', '#9a6c44'][i % 3])); return vcG(p) }
 if (k === 'brick') { const p = []; for (let r = 0; r < 7; r++) { const o = r % 2 ? .12 : 0, n = r === 6 ? 5 : 8; for (let i = 0; i < n; i++) { const x = -1 + o + i * .25 + .12; if (x > .98) continue; p.push(B(.235, .15, .3, x, .08 + r * .16, 0, ['#9a4a32', '#8a3f2a', '#a8583c', '#934530'][(r * 3 + i) % 4])) } } p.push(B(2, .02, .26, 0, .01, 0, '#b8b0a0')); return vcG(p) }
 if (k === 'crate') return vcG([B(1.16, 1.16, 1.16, 0, .6, 0, '#9a6a3a'), B(1.2, .12, 1.2, 0, .06, 0, '#5a3a1e'), B(1.2, .12, 1.2, 0, 1.14, 0, '#5a3a1e'), B(.12, 1.2, .12, .54, .6, .54, '#5a3a1e'), B(.12, 1.2, .12, -.54, .6, .54, '#5a3a1e'), B(.12, 1.2, .12, .54, .6, -.54, '#5a3a1e'), B(.12, 1.2, .12, -.54, .6, -.54, '#5a3a1e'), ...[.59, -.59].map(z => [new THREE.BoxGeometry(1.45, .1, .03).rotateZ(z > 0 ? .78 : -.78).translate(0, .6, z), '#5a3a1e']), ...[.59, -.59].map(x => [new THREE.BoxGeometry(.03, .1, 1.45).rotateX(x > 0 ? .78 : -.78).translate(x, .6, 0), '#5a3a1e'])]);
 if (k === 'tyres') { const p = []; for (let i = 0; i < 3; i++) { const g = new THREE.TorusGeometry(.33, .13, 8, 16).rotateX(M.PI / 2).translate(0, .13 + i * .25, 0); p.push([g, i % 2 ? '#252528' : '#1c1c1e']) } return vcG(p) }
 if (k === 'stall') { const p = [B(2.2, .08, 1.1, 0, .9, 0, '#9a7048'), B(2.1, .5, 1, 0, .6, 0, '#6a4a2e')]; for (const [x, z] of [[-1.05, -.5], [1.05, -.5], [-1.05, .5], [1.05, .5]]) p.push(B(.07, 2.1, .07, x, 1.05, z, '#5a3e26'));
  for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(.56, .04, 1.3).rotateX(-.22).translate(-.84 + i * .56, 2.12, 0); p.push([g, i % 2 ? '#e8e0d0' : '#c0392b']) }
  for (let i = 0; i < 5; i++) p.push(B(.3, .22, .3, -.8 + i * .4, 1.05, -.1 + (i % 2) * .2, ['#e0a020', '#5a9a3a', '#c84a2a', '#e8c040', '#8a4ab0'][i])); return vcG(p) }
 if (k === 'cafe') { const p = [[new THREE.CylinderGeometry(.42, .42, .04, 12).translate(0, .74, 0), '#d8d0c0'], [new THREE.CylinderGeometry(.03, .03, .72, 5).translate(0, .37, 0), '#2a2d33'], [new THREE.CylinderGeometry(.22, .22, .03, 8).translate(0, .015, 0), '#2a2d33'], [new THREE.CylinderGeometry(.022, .022, 1.6, 5).translate(0, 1.55, 0), '#d8d0c0']];
  for (let i = 0; i < 8; i++) p.push([new THREE.ConeGeometry(1.15, .38, 2, 1, true, i * M.PI / 4, M.PI / 4).translate(0, 2.3, 0), i % 2 ? '#f2e8d8' : '#c0392b']);
  for (const s of [-1, 1]) p.push(B(.38, .04, .38, s * .68, .45, 0, '#2a2d33'), B(.04, .42, .38, s * .87, .68, 0, '#2a2d33'), B(.34, .45, .03, s * .68, .22, .17, '#2a2d33'), B(.34, .45, .03, s * .68, .22, -.17, '#2a2d33')); return vcG(p) }
 if (k === 'phone') { const p = [B(.9, .08, .9, 0, 2.26, 0, '#a8201a'), B(.9, .1, .9, 0, .05, 0, '#7a1812'), B(.7, .14, .02, 0, 2.12, .455, '#f2f2f2'), B(.22, .32, .1, 0, 1.4, -.36, '#22252a')];
  for (const [x, z] of [[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]]) p.push(B(.07, 2.2, .07, x, 1.1, z, '#a8201a'));
  for (const [w, d, x, z] of [[.78, .02, 0, -.43], [.02, .78, -.43, 0], [.02, .78, .43, 0], [.78, .02, 0, .43]]) p.push(B(w, 1.6, d, x, 1.15, z, '#a9cfe0'));
  for (let i = 0; i < 4; i++) p.push(B(.8, .03, .03, 0, .55 + i * .45, .445, '#a8201a')); return vcG(p) }
 if (k === 'busstop') { const p = [B(3.2, .08, 1.35, 0, 2.3, 0, '#2a2d33'), B(3.2, .12, .02, 0, 2.2, .68, '#c0392b'), B(3.0, 1.9, .03, 0, 1.2, -.55, '#a9cfe0'), B(.03, 1.9, .95, -1.5, 1.2, -.05, '#a9cfe0'), B(.05, 1.4, .9, 1.52, 1.25, -.05, '#e8c040'), B(.07, 1.5, 1.0, 1.52, 1.25, -.05, '#16181b'),
   B(2.2, .06, .4, 0, .48, -.3, '#9a6a3a'), B(.05, .46, .3, -1, .23, -.3, '#2a2d33'), B(.05, .46, .3, 1, .23, -.3, '#2a2d33')];
  for (const [x, z] of [[-1.55, -.6], [1.55, -.6], [-1.55, .55], [1.55, .55]]) p.push(B(.07, 2.3, .07, x, 1.15, z, '#2a2d33')); return vcG(p) }
 if (k === 'dumpster') { const p = [B(1.9, 1.0, 1.15, 0, .62, 0, '#2f6a3e'), B(1.96, .06, 1.2, 0, 1.13, 0, '#1f4a2a'), [new THREE.BoxGeometry(1.0, .05, 1.2).rotateZ(.12).translate(-.47, 1.2, 0), '#22252a'], [new THREE.BoxGeometry(1.0, .05, 1.2).rotateZ(-.12).translate(.47, 1.2, 0), '#22252a'], B(1.95, .1, .05, 0, .9, .6, '#1f4a2a'), B(1.95, .1, .05, 0, .9, -.6, '#1f4a2a'), B(.6, .28, .02, 0, .62, .585, '#e8e0d0')];
  for (const [x, z] of [[-.8, -.45], [.8, -.45], [-.8, .45], [.8, .45]]) p.push([new THREE.CylinderGeometry(.07, .07, .06, 8).rotateX(M.PI / 2).translate(x, .07, z), '#16181b']); return vcG(p) }
 if (k === 'pallet') { const p = []; for (let l = 0; l < 3; l++) { const y = l * .15; for (let i = 0; i < 5; i++) p.push(B(1.2, .025, .16, 0, y + .135, -.4 + i * .2, ['#b08a5a', '#a07a4a', '#c09a6a'][(i + l) % 3])); for (const z of [-.42, 0, .42]) p.push(B(1.2, .1, .1, 0, y + .06, z, '#8a6a42')) } return vcG(p) }
 if (k === 'barrier') { const p = []; for (let i = 0; i < 6; i++) p.push(B(.3, .22, .05, -.75 + i * .3, .85, 0, i % 2 ? '#f2f2f2' : '#e8641a'));
  for (const x of [-.8, .8]) p.push([new THREE.BoxGeometry(.06, 1.0, .06).rotateX(.25).translate(x, .48, .12), '#e8641a'], [new THREE.BoxGeometry(.06, 1.0, .06).rotateX(-.25).translate(x, .48, -.12), '#e8641a']);
  p.push(B(.12, .12, .12, -.8, 1.02, 0, '#ffb020')); return vcG(p) }
 if (k === 'produce') { const p = [B(1.8, .6, .7, 0, .3, 0, '#6a4a2e'), B(.05, 1.25, .05, -.88, 1.2, .3, '#5a3e26'), B(.05, 1.25, .05, .88, 1.2, .3, '#5a3e26'), B(.05, 1.9, .05, -.88, .95, -.3, '#5a3e26'), B(.05, 1.9, .05, .88, .95, -.3, '#5a3e26')];
  for (let i = 0; i < 4; i++) p.push([new THREE.BoxGeometry(.48, .03, .9).rotateX(.32).translate(-.72 + i * .48, 1.86, 0), i % 2 ? '#f2f2f2' : '#2a7ab0']);
  for (let i = 0; i < 3; i++) { const x = -.6 + i * .6, fc = [['#e0a020', '#f0b830'], ['#c0392b', '#a82a20'], ['#5a9a3a', '#7ab040']][i]; p.push([new THREE.BoxGeometry(.56, .18, .6).rotateX(.22).translate(x, .7, .02), '#9a7048']);
   for (let j = 0; j < 6; j++) p.push([new THREE.OctahedronGeometry(.09, 0).translate(x - .18 + (j % 3) * .18, .84 - (j / 3 | 0) * .06, -.1 + (j / 3 | 0) * .2), fc[j % 2]]) } return vcG(p) } }

// ---------- building the zones: called once per Scrap City build, seeded per block so a block always looks the same ----------
function szBuild(T) {
 SZ.live = 0; SZ.pcs.length = 0; SZ.grid.clear(); SZ.ch.length = 0; SZ.chI = 0; SZ.nMove = 0; SZ.fall.length = 0; SZ.im = {}; SZ.n = 0; SZ.arg = ARG; SZ.trees = T.trees || null;
 if (!SZ.on) return;
 const L = {fence: [], brick: [], crate: [], tyres: [], stall: [], cafe: [], phone: [], busstop: [], dumpster: [], pallet: [], barrier: [], produce: []}, cap = SZ_LITE ? 520 : 900;
 const put = (k, x, z, a, y = 0) => { if (sdf(x, z) < 3) return; L[k].push({k, x, z, a, y}) };
 for (const b of T.blocks) {
  if (!['vacant', 'site', 'junk', 'plaza'].includes(b.kind)) continue;
  let sd = (b.seed * 7 + 11) % 2147483647 || 1; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rn = (a, c) => a + r() * (c - a);
  const x0 = b.x0 + T.SW + 1.2, x1 = b.x1 - T.SW - 1.2, z0 = b.z0 + T.SW + 1.2, z1 = b.z1 - T.SW - 1.2; if (x1 - x0 < 8 || z1 - z0 < 8) continue;
  // a run of panels along one edge, with gaps so there is always a way in
  const run = (k, ax, az, bx, bz, step, gap) => { const len = M.hypot(bx - ax, bz - az), n = M.floor(len / step), a = M.atan2(-(bz - az), bx - ax); for (let i = 0; i < n; i++) { if (r() < gap) continue; const t = (i + .5) / n; put(k, ax + (bx - ax) * t, az + (bz - az) * t, a) } };
  const pile = (k, n, gx0, gz0, gx1, gz1) => { for (let i = 0; i < n; i++) { const x = rn(gx0, gx1), z = rn(gz0, gz1); put(k, x, z, rn(0, TAU)); if (k === 'crate' && r() < .45) put(k, x + rn(-.1, .1), z + rn(-.1, .1), rn(0, TAU), 1.2) } };
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  /* plazas: one market row of up to 6 stalls near the middle, so the square stays open to drive across */
  if (b.kind === 'plaza') { const z = cz + rn(-4, 4), n = M.min(6, M.floor((x1 - x0 - 4) / 3.2)), xs = cx - (n - 1) * 1.6; for (let i = 0; i < n; i++) if (r() < .8) put('stall', xs + i * 3.2, z, 0); continue }
  const fk = b.kind === 'site' ? (r() < .5 ? 'fence' : 'brick') : 'fence';
  run(fk, x0, z0, x1, z0, fk === 'brick' ? 2 : 2.4, .3); run(fk, x0, z1, x1, z1, fk === 'brick' ? 2 : 2.4, .3);
  if (r() < .6) run('fence', x0, z0, x0, z1, 2.4, .35); if (r() < .6) run('fence', x1, z0, x1, z1, 2.4, .35);
  if (b.kind === 'site') { for (let w = 0; w < 3; w++) { const wx = rn(x0 + 4, x1 - 4), wz = rn(z0 + 4, z1 - 4), horiz = r() < .5, n = 2 + (r() * 3 | 0); for (let i = 0; i < n; i++) put('brick', wx + (horiz ? i * 2 : 0), wz + (horiz ? 0 : i * 2), horiz ? 0 : M.PI / 2) } pile('crate', 5, cx - 6, cz - 6, cx + 6, cz + 6) }
  if (b.kind === 'junk') { pile('tyres', 7, x0 + 2, z0 + 2, x1 - 2, z1 - 2); pile('crate', 4, x0 + 2, z0 + 2, x1 - 2, z1 - 2); const wx = rn(x0 + 4, x1 - 6), wz = rn(z0 + 4, z1 - 4); for (let i = 0; i < 3; i++) if (r() < .8) put('brick', wx + i * 2, wz, 0) }
  if (b.kind === 'vacant') { pile('crate', 4, x0 + 2, z0 + 2, x1 - 2, z1 - 2); pile('tyres', 3, x0 + 2, z0 + 2, x1 - 2, z1 - 2) }
  if (b.kind === 'site' || b.kind === 'junk' || b.kind === 'vacant') { pile('pallet', b.kind === 'site' ? 5 : 3, x0 + 2, z0 + 2, x1 - 2, z1 - 2); if (r() < .7) put('dumpster', x0 + 2.5, z0 + 2, 0) }
  if (b.kind === 'site') { run('barrier', b.x0, b.z0 + 1.3, b.x1, b.z0 + 1.3, 2.2, .35); run('barrier', b.x0, b.z1 - 1.3, b.x1, b.z1 - 1.3, 2.2, .35) } }
 /* 0.14.29: yards, car parks and gas stations get dumpsters; the shopping streets get pavement pieces (cafe tables, fruit stands outside the grocers, phone boxes, bus shelters) */
 const SW = [], stp = T.trees ? T.trees.pts.filter(p => p.street) : [];
 for (const b of T.blocks) { let sd = (b.seed * 13 + 5) % 2147483647 || 1; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  if (b.kind === 'yard' || b.kind === 'lot' || b.kind === 'gas') { const x0 = b.x0 + T.SW + 1.5, z0 = b.z0 + T.SW + 1.5, x1 = b.x1 - T.SW - 1.5, z1 = b.z1 - T.SW - 1.5; if (x1 - x0 > 6 && z1 - z0 > 6) { put('dumpster', x0 + 1, z0 + .7, 0); if (r() < .5) put('dumpster', x1 - 1, z1 - .7, M.PI) } continue }
  if (b.kind !== 'bld' && b.kind !== 'plaza') continue;
  for (const [ax, az, bx, bz, nx, nz] of [[b.x0, b.z0, b.x1, b.z0, 0, 1], [b.x0, b.z1, b.x1, b.z1, 0, -1], [b.x0, b.z0, b.x0, b.z1, 1, 0], [b.x1, b.z0, b.x1, b.z1, -1, 0]]) { const Ln = M.hypot(bx - ax, bz - az); if (Ln < 24) continue; let bus = Ln > 55 && r() < .45;
   for (let t = 8 + r() * 5; t < Ln - 8; t += 6 + r() * 7) { if (!bus && r() < .5) continue; const q = r(), k = bus ? 'busstop' : q < .36 ? 'cafe' : q < .66 ? 'produce' : 'phone', K = SZK[k], off = {cafe: 1.45, produce: 2.05, phone: .95, busstop: 1.25}[k];
    const x = ax + (bx - ax) / Ln * t + nx * off, z = az + (bz - az) / Ln * t + nz * off, cl = K.hl + 1.4; if (citySdf(x, z) < K.hw + .15) continue;
    if (stp.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < cl * cl) || SW.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < (cl + o.r) ** 2)) continue;
    bus = false; SW.push({x, z, r: K.hl}); L[k].push({k, x, z, a: M.atan2(-nx, -nz), y: 0}) } } }
 // the pavement kinds keep to their own budget, spread across the whole city
 { const CAPK = {cafe: 90, produce: 80, phone: 50, busstop: 36, dumpster: 50, pallet: 50, barrier: 40}, ph = SZ_LITE ? .55 : 1; for (const k in CAPK) { const l = L[k], n = M.round(CAPK[k] * ph); for (let i = l.length - 1; i > 0; i--) { const j = M.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]] } if (l.length > n) l.length = n } }
 // keep the total inside the phone budget: thin every kind evenly if the city came out busy
 const OLD = ['fence', 'brick', 'crate', 'tyres', 'stall'], tot = OLD.reduce((a, k) => a + L[k].length, 0), keep = M.min(1, cap / M.max(1, tot));
 const dm = new THREE.Object3D();
 for (const k in L) { let list = L[k]; if (keep < 1 && OLD.includes(k)) list = list.filter((_, i) => (i * keep) % 1 < keep); if (!list.length) continue;
  const im = new THREE.InstancedMesh(szGeo(k), new THREE.MeshStandardMaterial({vertexColors: true, roughness: k === 'tyres' ? .95 : k === 'phone' || k === 'busstop' ? .3 : .85, metalness: k === 'dumpster' || k === 'phone' ? .35 : 0, side: k === 'cafe' ? THREE.DoubleSide : THREE.FrontSide}), list.length); im.castShadow = true; im.receiveShadow = true; im.userData.sz = 1;
  const K = SZK[k];
  list.forEach((p, i) => { const gy = cityH(p.x, p.z); dm.position.set(p.x, gy + p.y, p.z); dm.rotation.set(0, p.a, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
   const pc = {k, x: p.x, z: p.z, a: p.a, ca: M.cos(p.a), sa: M.sin(p.a), y: gy + p.y, hl: K.hl, hw: K.hw, h: K.h, m: K.m, hp: K.hp, ix: i, on: 1, top: p.y > 0}; SZ.pcs.push(pc); szAdd(pc) });
  im.computeBoundingSphere(); ARG.add(im); SZ.im[k] = im }
 // trees: each park tree joins the grid as a round piece
 // 0.14.29: trees (park and street), every street lamp and every signal mast join the grid as round pieces that topple. Park trees keep their STAT post; the rest collide here
 if (SZ.trees) for (const p of SZ.trees.pts) { const set = SZ.trees.sets[p.v]; if (!set) continue; set.lf.getColorAt(p.ti, _szC); const r0 = p.st ? p.st.r : .3 * p[2] + .1;
  const pc = {k: 'tree', round: 1, x: p[0], z: p[1], px: p[0], pz: p[1], a: 0, ca: 1, sa: 0, y: KERB, hl: r0, hw: r0, h: 5 * p[2], m: SZK.tree.m, hp: SZK.tree.hp, on: 1, st: p.st || null, parts: [[set.tr, p.ti, p.m0t], [set.lf, p.ti, p.m0l]], leaf: '#' + _szC.getHexString()}; if (p.st) p.st.sz = pc; SZ.pcs.push(pc); szAdd(pc) }
 if (T.lampPole) T.lampPts.forEach((q, n) => { const m0 = new THREE.Matrix4(); T.lampPole.getMatrixAt(n, m0); const pc = {k: 'lamp', round: 1, x: q.x, z: q.z, px: q.x, pz: q.z, a: 0, ca: 1, sa: 0, y: KERB, hl: .2, hw: .2, h: 7.2, m: SZK.lamp.m, hp: SZK.lamp.hp, on: 1, parts: [[T.lampPole, n, m0]], hide: T.lampPool ? [[T.lampPool, n]] : [], glow: T.lampGlow ? [T.lampGlow, n] : null}; SZ.pcs.push(pc); szAdd(pc) });
 if (T.mast && T.sig) T.sig.J.forEach((q, n) => { const M0 = im => { const m = new THREE.Matrix4(); im.getMatrixAt(n, m); return [im, n, m] }, hide = []; for (let i = 0; i < 12; i++) hide.push([T.mast.lens, n * 12 + i]);
  const pc = {k: 'mast', round: 1, x: q[2], z: q[3], px: q[2], pz: q[3], a: 0, ca: 1, sa: 0, y: KERB, hl: .2, hw: .2, h: 6.4, m: SZK.mast.m, hp: SZK.mast.hp, on: 1, J: q, parts: [M0(T.mast.pole), M0(T.mast.arm), M0(T.mast.head)], hide}; SZ.pcs.push(pc); szAdd(pc) });
 // the chunk pool: one unit box per chunk, sized, turned and coloured per instance
 const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({roughness: .9}), SZ.CHN); cm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); cm.frustumCulled = false; cm.castShadow = true; cm.userData.sz = 1;
 dm.position.set(0, -50, 0); dm.scale.set(0, 0, 0); dm.updateMatrix(); const c0 = new THREE.Color('#555'); for (let i = 0; i < SZ.CHN; i++) { cm.setMatrixAt(i, dm.matrix); cm.setColorAt(i, c0); SZ.ch.push({on: 0, mv: 0}) }
 ARG.add(cm); SZ.im.chunk = cm; SZ.live = 1 }

function szKey(i, j) { return i * 65536 + j }
function szAdd(pc) { const r = M.max(pc.hl, pc.hw), i0 = M.floor((pc.x - r) / SZ.CELL), i1 = M.floor((pc.x + r) / SZ.CELL), j0 = M.floor((pc.z - r) / SZ.CELL), j1 = M.floor((pc.z + r) / SZ.CELL);
 for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = szKey(i, j); let l = SZ.grid.get(k); if (!l) SZ.grid.set(k, l = []); l.push(pc) } }
// every intact piece near a point (each piece at most once)
const _szSeen = new Set();
function szNear(x, z, rad, out) { out.length = 0; _szSeen.clear(); const i0 = M.floor((x - rad) / SZ.CELL), i1 = M.floor((x + rad) / SZ.CELL), j0 = M.floor((z - rad) / SZ.CELL), j1 = M.floor((z + rad) / SZ.CELL);
 for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = SZ.grid.get(szKey(i, j)); if (l) for (const pc of l) if (pc.on && !_szSeen.has(pc)) { _szSeen.add(pc); out.push(pc) } } return out }
// distance from a point to a piece's footprint (negative inside), and the outward direction in _szN
const _szN = {x: 0, z: 0};
function szDist(pc, x, z) { if (pc.round) { const dx = x - pc.x, dz = z - pc.z, d = M.hypot(dx, dz) || 1e-4; _szN.x = dx / d; _szN.z = dz / d; return d - pc.hl }
 const dx = x - pc.x, dz = z - pc.z, u = dx * pc.ca - dz * pc.sa, v = dx * pc.sa + dz * pc.ca, qu = M.abs(u) - pc.hl, qv = M.abs(v) - pc.hw;
 let nu = 0, nv = 0; if (qu > qv) nu = M.sign(u) || 1; else nv = M.sign(v) || 1; _szN.x = nu * pc.ca + nv * pc.sa; _szN.z = -nu * pc.sa + nv * pc.ca;
 return qu > 0 || qv > 0 ? M.hypot(M.max(qu, 0), M.max(qv, 0)) : M.max(qu, qv) }

// ---------- breaking ----------
const _szO = new THREE.Object3D(), _szC = new THREE.Color(), _szL = [];
function szBreak(pc, dx, dz, sp, by) {
 if (!pc.on) return; pc.on = 0; SZ.n++;
 if (pc.round) { szTopple(pc, dx, dz, sp); } else { const im = SZ.im[pc.k]; _szO.position.set(0, -50, 0); _szO.scale.set(0, 0, 0); _szO.updateMatrix(); im.setMatrixAt(pc.ix, _szO.matrix); im.instanceMatrix.needsUpdate = true;
  const K = SZK[pc.k], near = camDist2(pc.x, pc.z) < 3600;
  for (const [n, sz, cols] of K.bits) for (let q = 0; q < (near ? n : M.ceil(n / 2)); q++) { const u = (M.random() - .5) * 2 * pc.hl, v = (M.random() - .5) * 2 * pc.hw, x = pc.x + u * pc.ca + v * pc.sa, z = pc.z - u * pc.sa + v * pc.ca;
   szChunk(x, pc.y + M.random() * pc.h * .8 + .1, z, dx * sp * (.35 + M.random() * .5) + (M.random() - .5) * 4, 1.5 + M.random() * (2 + sp * .25), dz * sp * (.35 + M.random() * .5) + (M.random() - .5) * 4, sz[0] * (.75 + M.random() * .4), sz[1], sz[2] * (.8 + M.random() * .4), cols[q % cols.length]) }
  if (near) { if (K.dust) dust(pc.x, pc.y + .4, pc.z, K.dust, 1.1); const v = M.min(1, .35 + sp / 25) * dv(pc.x, pc.z); if (v > .05) { sfx[K.snd](v); if (K.glass) recPlay('glass', .7 * v, .9 + M.random() * .25) } }
  // a crate stacked on this one falls with it
  if (!pc.top && pc.k === 'crate') for (const o of szNear(pc.x, pc.z, 1, _szL)) if (o.top && o.k === 'crate' && M.hypot(o.x - pc.x, o.z - pc.z) < .5) szBreak(o, dx, dz, sp * .6, by) }
 // the player's smashes feed the mayhem chain, the Smash daily and the job counter; every 40 pays a bonus
 const me = G && G.me; if (by && by === me && G.mode === 'city') { G.jobSmash = (G.jobSmash || 0) + 1; daily('smash'); G.szN = (G.szN || 0) + 1;
  { const q = SZL[pc.k] || ['SMASH', 8]; cityCombo(q[1], q[0]) }
  if (G.szN % 40 === 0) { cityPay(400, 'Smash Zone ' + G.szN); sfx.cash() } } }

function szChunk(x, y, z, vx, vy, vz, sx, sy, sz, col) {
 // reuse the next slot; if it is still flying the cap is already handled by szStep
 const i = SZ.chI; SZ.chI = (SZ.chI + 1) % SZ.CHN; const c = SZ.ch[i]; if (c.mv) SZ.nMove--;
 Object.assign(c, {on: 1, mv: 1, t: 0, x, y, z, vx, vy, vz, rx: M.random() * TAU, ry: M.random() * TAU, rz: 0, wx: (M.random() - .5) * 14, wy: (M.random() - .5) * 10, sx, sy, sz, rest: 0}); SZ.nMove++;
 SZ.im.chunk.setColorAt(i, _szC.set(col).multiplyScalar(.85 + M.random() * .3)); SZ.im.chunk.instanceColor.needsUpdate = true }

// a car meeting a park tree (called from the car's own post-and-tree collision, before it bounces): fast enough and the tree goes down
function szTreeHit(c, pc) { if (!SZ.live || !pc.on || SZ.arg !== ARG) return 0; const sp = M.hypot(c.vx, c.vz); if (sp < SZK[pc.k].brk) return 0;
 szBreak(pc, c.vx / sp, c.vz / sp, sp, c); const k = .3; c.vx *= 1 - k; c.vz *= 1 - k; if (c === G.me) shake(.45); return 1 }
// 0.14.29: anything round topples the same way: every part (trunk and crown, pole, arm and signal head) turns about the foot, away from what hit it.
// Lamp light pools, lamp glows and signal lenses go dark the moment it goes over
function szTopple(pc, dx, dz, sp = 8) { if (pc.st) { const si = STAT.indexOf(pc.st); if (si >= 0) STAT.splice(si, 1) }
 if (pc.hide) for (const [im, ix] of pc.hide) { _szO.position.set(0, -50, 0); _szO.scale.set(0, 0, 0); _szO.rotation.set(0, 0, 0); _szO.updateMatrix(); im.setMatrixAt(ix, _szO.matrix); im.instanceMatrix.needsUpdate = true }
 if (pc.glow) { const P = pc.glow[0].attributes.position; P.setY(pc.glow[1], -60); P.needsUpdate = true }
 if (pc.J) { pc.J.down = 1; if (CT && CT.sig) CT.sig.ph = -1 }
 const l = M.hypot(dx, dz) || 1, near = camDist2(pc.x, pc.z) < 3600; SZ.fall.push({pc, t: 0, ax: dz / l, az: -dx / l, dur: pc.k === 'lamp' ? .75 : pc.k === 'mast' ? 1.05 : .95, A: pc.k === 'tree' ? 1.45 : 1.38});
 if (near) { const v = dv(pc.x, pc.z); if (pc.k === 'tree') { if (v > .05) sfx.wall(.8 * v); for (let q = 0; q < 6; q++) szChunk(pc.x + (M.random() - .5) * 2, 3 + M.random() * 2, pc.z + (M.random() - .5) * 2, dx * 3 + (M.random() - .5) * 4, 1 + M.random() * 2, dz * 3 + (M.random() - .5) * 4, .25, .05, .25, pc.leaf) }
  else { sparks(pc.x, KERB + .6, pc.z, 14, dx, dz); if (v > .05) recPlay('clang', .75 * v, pc.k === 'mast' ? .75 : .95 + M.random() * .2); if (pc.k === 'lamp' && pc.glow) for (let q = 0; q < 6; q++) szChunk(pc.x + dx * .3, KERB + 6.8, pc.z + dz * .3, dx * sp * .4 + (M.random() - .5) * 3, 1 + M.random() * 2, dz * sp * .4 + (M.random() - .5) * 3, .14, .02, .14, '#fff2c8') } } }
const _szQ = new THREE.Quaternion(), _szA = new THREE.Vector3(), _szV = new THREE.Vector3(), _szM = new THREE.Matrix4(), _szR = new THREE.Matrix4(), _szT = new THREE.Matrix4(), _szT2 = new THREE.Matrix4();
function szFallStep(dt) {
 for (let i = SZ.fall.length - 1; i >= 0; i--) { const f = SZ.fall[i], pc = f.pc; f.t = M.min(1, f.t + dt / f.dur); const ang = f.t * f.t * f.A, py = KERB;
  _szQ.setFromAxisAngle(_szA.set(f.ax, 0, f.az), ang); _szR.makeRotationFromQuaternion(_szQ); _szT.makeTranslation(pc.px, py, pc.pz).multiply(_szR).multiply(_szT2.makeTranslation(-pc.px, -py, -pc.pz));
  for (const pt of pc.parts) { _szM.multiplyMatrices(_szT, pt[2]); pt[0].setMatrixAt(pt[1], _szM); pt[0].instanceMatrix.needsUpdate = true }
  if (f.t >= 1) { _szV.set(0, pc.h * .7, 0).applyQuaternion(_szQ); const lx = pc.px + _szV.x, lz = pc.pz + _szV.z;
   if (camDist2(lx, lz) < 3600) { if (pc.k === 'tree') for (let q = 0; q < 12; q++) szChunk(lx + (M.random() - .5) * 2, 1, lz + (M.random() - .5) * 2, (M.random() - .5) * 7, 2 + M.random() * 4, (M.random() - .5) * 7, .3, .06, .3, M.random() < .5 ? pc.leaf : '#3a6a30');
    else sparks(lx, .4, lz, 10, 0, 0); dust(lx, .3, lz, pc.k === 'tree' ? 3 : 2, 1.2); const v = dv(lx, lz); if (v > .05) { sfx.thud(.9 * v); if (pc.k !== 'tree') recPlay('clang', .5 * v, .7) } } SZ.fall.splice(i, 1) } } }

// ---------- each physics step ----------
const _szP = [[0, 0], [0, 0], [0, 0]];
function szStep(dt) {
 if (!SZ.live || SZ.arg !== ARG || !G || G.mode !== 'city') return; const me = G.me;
 // cars near the player plough through pieces: three points down the car's length, each as wide as the car
 for (const c of G.cars) { if (!c.alive && c !== me) continue; if (c !== me && (c.x - me.x) ** 2 + (c.z - me.z) ** 2 > 3600) continue;
  const sp = M.hypot(c.vx, c.vz); const fx = M.cos(c.h), fz = -M.sin(c.h), rad = c.Wd + .1;
  _szP[0][0] = c.x + fx * c.L * .7; _szP[0][1] = c.z + fz * c.L * .7; _szP[1][0] = c.x; _szP[1][1] = c.z; _szP[2][0] = c.x - fx * c.L * .7; _szP[2][1] = c.z - fz * c.L * .7;
  for (const pc of szNear(c.x, c.z, c.L + 3, _szL)) { if (pc.st || pc.y > c.y + c.Hh) continue;   /* park trees are handled in the car's own collision (szTreeHit); street trees, lamps and masts here */
   for (const [px, pz] of _szP) { const d = szDist(pc, px, pz) - rad; if (d >= 0) continue; const K = SZK[pc.k];
    if (sp > K.brk) { const ix = c.vx / (sp || 1), iz = c.vz / (sp || 1); szBreak(pc, ix, iz, sp, c); const k = pc.m / (pc.m + c.m) * .8; c.vx *= 1 - k; c.vz *= 1 - k; if (c === me) shake(M.min(.5, .05 + pc.m / 900)); break }
    // too slow to break it: it holds like a wall
    c.x -= _szN.x * d; c.z -= _szN.z * d; const vn = c.vx * _szN.x + c.vz * _szN.z; if (vn < 0) { c.vx -= vn * _szN.x * 1.2; c.vz -= vn * _szN.z * 1.2 } break } } }
 szFallStep(dt);
 // chunks: fly, bounce, settle into rubble; past the cap the oldest flying ones settle early
 const cm = SZ.im.chunk; let dirty = 0, over = SZ.nMove - SZ.MOVE;
 const msp = M.hypot(me.vx, me.vz), kick = msp > 5;
 for (let i = 0; i < SZ.CHN; i++) { const c = SZ.ch[(SZ.chI + i) % SZ.CHN]; if (!c.on) continue;
  if (!c.mv) { if (kick && (c.x - me.x) ** 2 + (c.z - me.z) ** 2 < (me.Wd + .6) ** 2) { c.mv = 1; SZ.nMove++; c.vx = me.vx * (.5 + M.random() * .4) + (M.random() - .5) * 3; c.vz = me.vz * (.5 + M.random() * .4) + (M.random() - .5) * 3; c.vy = 1 + msp * .12; c.wx = (M.random() - .5) * 12; c.rest = 0 } else continue }
  const idx = (SZ.chI + i) % SZ.CHN;
  if (over > 0) { over--; c.mv = 0; SZ.nMove--; c.y = cityH(c.x, c.z) + c.sy / 2; c.rx = M.round(c.rx / M.PI) * M.PI; } else {
   c.vy -= GRAV * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.wx * dt; c.ry += c.wy * dt;
   if (sdf(c.x, c.z) < 0) { sdfN(c.x, c.z, _n); c.x += _n.x * .3; c.z += _n.z * .3; c.vx *= -.35; c.vz *= -.35 }
   const gh = cityH(c.x, c.z) + c.sy / 2; if (c.y < gh) { c.y = gh; c.vy = c.vy < -2 ? -c.vy * .25 : 0; c.vx *= .72; c.vz *= .72; c.wx *= .55; c.wy *= .55;
    if (c.vx * c.vx + c.vz * c.vz < .25 && M.abs(c.vy) < .5) { c.rest += dt; if (c.rest > .25) { c.mv = 0; SZ.nMove--; c.rx = M.round(c.rx / M.PI) * M.PI } } } }
  _szO.position.set(c.x, c.y, c.z); _szO.rotation.set(c.rx, c.ry, 0); _szO.scale.set(c.sx, c.sy, c.sz); _szO.updateMatrix(); cm.setMatrixAt(idx, _szO.matrix); dirty = 1 }
 if (dirty) cm.instanceMatrix.needsUpdate = true }

// ---------- bullets and explosions ----------
function szBullet(x, y, z, b) { if (!SZ.live || SZ.arg !== ARG) return 0;
 for (const pc of szNear(x, z, 1.5, _szL)) { if (y > pc.y + pc.h + .2 || y < pc.y - .2) continue; if (szDist(pc, x, z) > .15) continue;
  pc.hp -= b.dmg; sparks(x, y, z, 2, 0, 0); if (!pc.round && pc.k !== 'brick') debris(null, x, y, z, 1, pc.k === 'tyres' ? '#1c1c1e' : '#8a5f3a', .08);
  if (pc.hp <= 0) { const l = M.hypot(b.vx, b.vz) || 1; szBreak(pc, b.vx / l, b.vz / l, 6, b.o) } return 1 } return 0 }
function szBlast(x, z, rad, by, cap = SZ.CAPB) { if (!SZ.live || SZ.arg !== ARG) return; let n = 0;
 for (const pc of szNear(x, z, rad + 1, _szL)) { if (n >= cap) break; const dx = pc.x - x, dz = pc.z - z, d = M.hypot(dx, dz); if (d > rad + pc.hl) continue; if (pc.round && d > rad * .7) continue;
  szBreak(pc, dx / (d || 1), dz / (d || 1), 14 * (1 - d / (rad + pc.hl)) + 4, by); n++ }
 // rubble already on the ground gets thrown too
 for (const c of SZ.ch) { if (!c.on) continue; const dx = c.x - x, dz = c.z - z, d2 = dx * dx + dz * dz; if (d2 > rad * rad) continue; const d = M.sqrt(d2) || 1, f = 12 * (1 - d / rad); if (!c.mv) { c.mv = 1; SZ.nMove++ } c.vx += dx / d * f; c.vz += dz / d * f; c.vy += 2 + f * .5; c.rest = 0 } }
