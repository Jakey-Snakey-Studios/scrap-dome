// ================= COCKPIT CAMERA (Dec 12, 2026) =================
// Jakey asked for an inside view. Three shared interiors from the studio kit (Game Assets/Models/Car Interiors):
// sedan, sports and truck. Each car picks one by type, and it is stretched to the car's width and roof height.
// The kit's origin is the driver's eye, the kit faces +Z and the driver sits on the left (see that folder's CREDITS.txt).
// cabin materials take the sun and sky but only a tenth of point and spot lights: the arena's coloured pickup and neon glows
// used to flood the dash green or orange whenever you drove past one
const KP_CHUNK = THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );', '$& directLight.color *= .1;').replace('getSpotLightInfo( spotLight, geometryPosition, directLight );', '$& directLight.color *= .1;');
function kpDim(m) { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', KP_CHUNK) }; m.customProgramCacheKey = () => 'kpdim'; m.needsUpdate = true }
const KP = {src: {}, pend: {}, fail: {}, inst: null, kind: '', car: null, q0: null, axis: new THREE.Vector3(), on: 0};
const KP_TRUCK = new Set(['Brick', 'Mule', 'Hook', 'Bulldog', 'Garbage King', 'Warhorse', 'Landlord', 'Goat', 'Nomad', 'Boulder', 'Soccer Mom', 'Carpool']);
const KP_SPORT = new Set(['Stinger', 'Dune Bug', 'Switchblade', 'Rattler', 'Fang', 'Whiplash', 'Deuce', 'Blackjack', 'Hellfire', 'Voidrunner', 'Comet', 'Rocket Sled', 'Phantom', 'Mullet']);
function ckKind(c) { const d = CARS[c.i] || {}, n = d.name || ''; if (KP_TRUCK.has(n)) return 'truck'; if (KP_SPORT.has(n)) return 'sports'; return c.Hh > 1.75 ? 'truck' : (d.spd || 0) >= 420 ? 'sports' : 'sedan' }
function ckLoad(k) {
 if (KP.src[k] || KP.pend[k] || (KP.fail[k] || 0) > performance.now()) return; KP.pend[k] = 1;
 new GLTFLoader().setDRACOLoader(DRACO).load('models/cockpit_' + k + '.glb?v=4', gl => {
  const r = gl.scene, P = k[0].toUpperCase() + k.slice(1); if (!IS_PC) shrinkTex(r, 1024, false, (k, l) => /^(normal|roughness|metalness|ao|bump)Map$/.test(k) ? 512 : l);   /* one cockpit at a time: 1024 keeps the gauges readable on the iPad; 0.14.31: the surface maps (bumps, shine, shadow) go to 512, which can't be seen from the seat and frees ~25 MB on the iPad */
  r.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 1;
   o.material = [].concat(o.material).map(m => {
    // the cabin's light and shadow are baked in Blender (sky through the glass, shade under the roof): draw it exactly as baked
    if (/^KIT_Baked/.test(m.name)) { const b = new THREE.MeshBasicMaterial({map: m.map, name: m.name}); if (b.map) b.map.colorSpace = THREE.SRGBColorSpace; return b }
    if (m.name === 'black-metal.002') { m.visible = false; return m }   /* 0.14.12: the sports cabin's roof part covers only the passenger side and hung over the top right of the view like a broken panel; the cabin is open-top like the driver's side */
    if (/^(KIT_Paint|car-body)/.test(m.name)) { m.userData.paint = 1; m.envMapIntensity = .6; kpDim(m); return m }
    // real materials from Blender (leather, dash, headliner, trim) with baked contact shadows (aoMap): lit like the rest of the scene,
    // reflections kept low so arena glows don't paint the cabin, and a little self-light so it reads under the roof
    if (/^KIT_(Leather|Dash|Headliner|Trim|Screen|T_)/.test(m.name)) { const wl = /staring/.test(m.name);   /* 0.14.12: the truck wheel's white button print glowed through the bloom */ m.envMapIntensity = /Trim/.test(m.name) ? .5 : .18; m.aoMapIntensity = 1; if (!/Trim/.test(m.name)) { m.metalness = 0; m.metalnessMap = null } const scr = /Screen/.test(m.name); if (m.map) { m.emissiveMap = m.map; m.emissive = m.color.clone() } else m.emissive = m.color.clone(); m.color.multiplyScalar(scr ? .6 : .8); m.emissiveIntensity = scr ? .7 : wl ? .04 : .2; kpDim(m); return m }   /* half self-lit: coloured arena glows (pickups, neon) can only nudge the cabin, not flood it */
    m.metalness = 0; m.metalnessMap = null; m.envMapIntensity = 0; m.color.multiplyScalar(.7); if (m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(0xffffff) } else m.emissive = m.color.clone(); m.emissiveIntensity = .25; kpDim(m); return m });   /* unbaked shell parts (truck cab): mostly self-lit, so arena glows don't tint them */
   if (o.material.length === 1) o.material = o.material[0] });
  /* 0.14.4 (Jacob, Dec 12: "the interiors have no floors I can see the road", "the sides of the car are missing in interiors too"): the cabin kits
     only model the driver's side, the dash and the seats, so a dark inner tub now sits just behind them: floor, both door panels up to
     the window line, the back wall and the footwell under the dash. The road never shows through the cabin */
  { r.updateMatrixWorld(true); const bb = new THREE.Box3(); r.traverse(o => { if (o.isMesh && !/_Shell$/.test(o.name)) bb.expandByObject(o) });
   const tm = new THREE.MeshStandardMaterial({color: 0x18191c, roughness: .95, metalness: 0, side: THREE.DoubleSide, name: 'KP_Tub'}); kpDim(tm);
   const y0 = bb.min.y - .015, belt = -.42, hb = belt - y0, x0 = bb.min.x - .02, x1 = bb.max.x + .02, z0 = bb.min.z - .02, z1 = bb.max.z - .04, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
   const pl = (w, h, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), tm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.frustumCulled = false; m.renderOrder = 1; m.name = 'KP_Tub'; r.add(m) };
   pl(x1 - x0, z1 - z0, xm, y0, zm, -M.PI / 2, 0); pl(z1 - z0, hb, x0, y0 + hb / 2, zm, 0, M.PI / 2); pl(z1 - z0, hb, x1, y0 + hb / 2, zm, 0, M.PI / 2);
   pl(x1 - x0, hb, xm, y0 + hb / 2, z0, 0, 0); pl(x1 - x0, -.3 - y0, xm, (y0 - .3) / 2, z1, 0, 0) }
  /* 0.14.6 (Jacob, Dec 12: "the cars clip into the interior"): the cockpit is drawn last, after the whole world, with the depth buffer reset
     just before it, the way first-person games draw the player's own car. Another car, a wall or a lamp post pushed into you can no
     longer show inside the cabin; outside the windows the world draws as normal. It goes in the see-through list (still fully solid) so
     that list's smoke and glass are drawn against the world first */
  r.traverse(o => { if (!o.isMesh) return; o.renderOrder = 50; for (const m of [].concat(o.material)) m.transparent = true });
  { const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
   const clr = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, depthTest: false, colorWrite: false}));
   clr.renderOrder = 49; clr.frustumCulled = false; clr.name = 'KP_DepthReset'; clr.onBeforeRender = rd => rd.clearDepth(); r.add(clr) }
  const cab = r.getObjectByName(P + '_Cabin'), wh = r.getObjectByName(P + '_Wheel'), b = new THREE.Box3().setFromObject(r);
  KP.src[k] = {root: r, wheel: wh, q0: wh ? wh.quaternion.clone() : null, axis: wh ? new THREE.Vector3(...(wh.userData.spinAxis || [0, 0, -1])).normalize() : null,
   eye: cab.userData.eyeHeight || 1.2, w: (cab.userData.cabinWidth || 2) * .88, dx: cab.userData.driverX || .4, top: b.max.y };
  KP.pend[k] = 0 }, undefined, () => { KP.pend[k] = 0; KP.fail[k] = performance.now() + 10000 }) }
// show or hide the cockpit in this car; returns true once it is ready to use
/* 0.14.6 (Jacob, Dec 12: "move the camera up on the interior view a little bit"): the driver sits higher. The whole cabin rises with the eye,
   so more road shows over the dash and the roof line stays where it was in the view */
const KP_LIFT = .08;
/* 0.14.9 (Jacob, Dec 12: "the interior view is too far back or the field of view isn't seeing enough and is blocked by the pillars"): the eye sits
   16 cm further forward in the seat, 5 cm lower within the cabin, and the view is wider (82 degrees at rest, was 74): the windscreen pillars sit
   further out to the sides and the roof lining no longer fills the top third of the screen */
const KP_FWD = .16, KP_EYE = -.05;
/* 0.14.12: the seat moves forward by cockpit. The sports and truck wheels sit nearer the driver than the sedan's, so the sedan's 16 cm
   put them in your face (the wheel filled the bottom third of the screen) */
const _kpRay = new THREE.Raycaster(), _ckDn = new THREE.Vector3(0, -1, 0);
const KP_FWDK = {sedan: .16, sports: .02, truck: 0};
function ckFit(c) {
 const k = ckKind(c); ckLoad(k); const s = KP.src[k]; if (!s) return false;
 if (KP.car !== c || KP.kind !== k) { ckOff(); const r = s.root; ((c.md && c.md.body) || c.mesh).add(r);   /* 0.14.8: on the car's body, which the hover power-up lifts with the guns on it (Jacob, Dec 12: guns floating over the windscreen after a jump) */
  KP.inst = r; KP.car = c; KP.kind = k;
  const sw = clamp(2 * c.Wd / s.w, .82, 1.22), sh = clamp(c.Hh / (s.eye + s.top), .8, 1.25);
  r.rotation.set(0, M.PI / 2, 0); r.scale.set(sw, sh, sw); r.position.set(-c.L * .04, s.eye * sh + KP_LIFT, -s.dx * sw);
  const col = new THREE.Color(c.col || '#888'); r.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.userData.paint) m.color.copy(col) }) }
 KP.inst.visible = true; ckShell(c, false); KP.on = 1; try { kpGauges(k) } catch (e) { s.disp = null } return true }
// 0.13.13: the cockpit hides the car's own shell and wheels but keeps its weapons, so the hood guns and the roof turret's barrels
// show out of the windscreen (Jacob, Dec 12: "can we add the guns to the hoods while in interior view")
// only what the cockpit hid comes back: a wheel knocked off meanwhile stays gone
/* 0.14.12: the hood guns and the roof turret are drawn after the cockpit (they were drawn with the world, then the cockpit painted over them,
   so in the sports and truck cabins, whose dash rises above the hood, the guns vanished). They still hide behind the dash where it really is in front */
function kpGunsTop(md, on) { const keep = [].concat((md.guns || []).map(g => g.piv), md.turret ? [md.turret.piv] : []);
 /* the sports and truck cabins model a taller hood than the car body, so the guns sat inside it: each gun is lifted onto the cabin's hood
    (one ray down at the mount, ignoring the roof), and put back when the cockpit goes */
 for (const g of (md.guns || [])) { const p = g.piv;
  if (on && p.userData.kpY === undefined && KP.inst && p.parent) { p.userData.kpY = p.position.y; p.userData.kpX = p.position.x; KP.inst.updateMatrixWorld(true); p.parent.updateMatrixWorld(true);
   p.getWorldPosition(_ckV2); const y0 = _ckV2.y, sy = p.parent.getWorldScale(_ckV2).y || 1;
   /* the truck cabin's hood stops short of the gun mounts: step back along the car until the ray finds the hood, and sit the gun there */
   for (const dx of [0, -.2, -.4, -.6]) { _ckV2.set(p.position.x + dx, p.position.y, p.position.z); p.parent.localToWorld(_ckV2);
    _kpRay.set(_ckV2.set(_ckV2.x, y0 + 1, _ckV2.z), _ckDn); const h = _kpRay.intersectObject(KP.inst, true).find(i => !/^KP_/.test(i.object.name) && i.point.y < y0 + .8);
    if (!h) continue; const d = h.point.y - y0; if (d > .02 && d < .8) { p.position.y += d / sy; p.position.x += dx } break } }
  else if (!on && p.userData.kpY !== undefined) { p.position.y = p.userData.kpY; p.position.x = p.userData.kpX; p.userData.kpY = undefined } }
 for (const p of keep) p.traverse(o => { if (!o.isMesh) return;
  if (on && !o.userData.kpM) { o.userData.kpM = o.material; o.userData.kpR = o.renderOrder; o.material = [].concat(o.material).map(m => { const n = m.clone(); n.transparent = true; return n }); if (o.material.length === 1) o.material = o.material[0]; o.renderOrder = 55 }
  else if (!on && o.userData.kpM) { for (const m of [].concat(o.material)) m.dispose(); o.material = o.userData.kpM; o.renderOrder = o.userData.kpR || 0; o.userData.kpM = null } }) }
function ckShell(c, show) { const md = c && c.md; if (!md || !md.body) return; md.body.visible = true; const hid = md.ckHid || (md.ckHid = new Set()); kpGunsTop(md, !show);
 if (show) { const gone = new Set((md.wheels || []).filter(w => w.gone).map(w => w.piv)); for (const o of hid) if (!gone.has(o)) o.visible = true; hid.clear(); return }
 const keep = new Set((md.guns || []).map(g => g.piv)); if (md.turret) keep.add(md.turret.piv); if (KP.inst) keep.add(KP.inst);
 for (const o of md.body.children) if (!keep.has(o) && o.visible) { o.visible = false; hid.add(o) } }
/* 0.14.6: a car whose body overlaps the player's cabin (a crash, a car shoved into the door) is hidden while it overlaps, so it never shows
   inside the cockpit through the window openings. Two-rectangle overlap test on the ground plane, plus a height check */
const KP_HID = new Set();
function ckIntrude(c) {
 for (const o of KP_HID) if (o.mesh && o.mesh.userData.kpHid) { o.mesh.visible = true; o.mesh.userData.kpHid = 0 } KP_HID.clear(); if (!c || !G) return;
 const f1x = M.cos(c.h), f1z = -M.sin(c.h), hl = c.L * .6, hw = c.Wd * 1.05;
 for (const o of G.cars) { if (o === c || !o.mesh || !o.mesh.visible || M.abs((o.y || 0) - (c.y || 0)) > 1.6) continue;
  const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > (hl + hw + o.L + o.Wd) ** 2) continue;
  const f2x = M.cos(o.h), f2z = -M.sin(o.h); let sep = false;
  for (const [ax, az] of [[f1x, f1z], [-f1z, f1x], [f2x, f2z], [-f2z, f2x]]) { const d = M.abs(dx * ax + dz * az);
   const r1 = hl * M.abs(f1x * ax + f1z * az) + hw * M.abs(-f1z * ax + f1x * az), r2 = o.L * M.abs(f2x * ax + f2z * az) + o.Wd * M.abs(-f2z * ax + f2x * az);
   if (d > r1 + r2) { sep = true; break } }
  if (!sep) { o.mesh.visible = false; o.mesh.userData.kpHid = 1; KP_HID.add(o) } } }
function ckOff() { ckIntrude(null); if (KP.car) { ckShell(KP.car, true); if (KP.inst) KP.inst.removeFromParent() } KP.car = null; KP.kind = ''; KP.on = 0 }
const _ckQ = new THREE.Quaternion(), _ckQ2 = new THREE.Quaternion(), _ckE = new THREE.Euler(), _ckV = new THREE.Vector3(), _ckV2 = new THREE.Vector3(), _ckF = new THREE.Vector3(), _ckU = new THREE.Vector3(), _ckU2 = new THREE.Vector3(), _ckZ = new THREE.Vector3(), _ckM = new THREE.Matrix4(), _ckQL = new THREE.Quaternion(), _ckUp = new THREE.Vector3(0, 1, 0);
function ckCam(c, dt) {
 const s = KP.src[KP.kind];
 if (s.wheel) { _ckQ.setFromAxisAngle(s.axis, (c.steer || 0) * 2.1); s.wheel.quaternion.copy(s.q0).premultiply(_ckQ) }
 c.mesh.updateMatrixWorld(true); KP.inst.localToWorld(_ckV.set(0, KP_EYE, KP_FWDK[KP.kind] ?? KP_FWD)); c.mesh.getWorldQuaternion(_ckQ);
 /* 0.14.10 (Jacob, Dec 12: "the in car view still feels weird"): head levelling. A driver's head stays nearer level than the car under it, so
    the view takes out 40% of the car's roll and pitch (bumps, body roll, landings). Off when the car is past 60 degrees, so a roll-over still rolls */
 { _ckF.set(1, 0, 0).applyQuaternion(_ckQ); _ckU.set(0, 1, 0).applyQuaternion(_ckQ);
  if (_ckU.y > .5 && M.abs(_ckF.y) < .9) { _ckU2.set(0, 1, 0).addScaledVector(_ckF, -_ckF.y).normalize(); _ckZ.crossVectors(_ckF, _ckU2); _ckM.makeBasis(_ckF, _ckU2, _ckZ); _ckQL.setFromRotationMatrix(_ckM); _ckQ.slerp(_ckQL, .4) } }
 // look out of the front (+X in car space), a touch down; a swipe turns the driver's head
 const yaw = -M.PI / 2 + clamp(camAdj.orb, -1.3, 1.3); _ckQ2.setFromEuler(_ckE.set(-.06 + camAdj.pit, yaw, 0, 'YXZ')); _ckQ.multiply(_ckQ2);   // look-around (0.13.15): left and right as before, plus up and down
 CAM.position.copy(_ckV); CAM.quaternion.copy(_ckQ); cam.x = _ckV.x; cam.y = _ckV.y; cam.z = _ckV.z;
 _ckV.set(0, 0, -20).applyQuaternion(_ckQ); cam.lx = cam.x + _ckV.x; cam.ly = cam.y + _ckV.y; cam.lz = cam.z + _ckV.z;
 try { kpDraw(c, dt) } catch (e) {}
 const v = M.hypot(c.vx, c.vz); /* 0.14.10: the view is set by its side-to-side angle (92 degrees at rest, up to about 104 with speed and boost), the way racing games set a
    cockpit. Set top-to-bottom as before, a wide phone saw 124 degrees across: a fisheye stretch that made speed and distance feel wrong */
 const hf = (92 + M.min(8, v * .14) + (c.boost ? 4 : 0)) * M.PI / 360, vf = clamp(2 * M.atan(M.tan(hf) / (CAM.aspect || 1.5)) * 180 / M.PI, 48, 80);
 CAM.fov = lerp(CAM.fov, vf, M.min(1, dt * 3)) }

// ================= LIVE GAUGES AND CENTRE SCREEN (Dec 12, 2026) =================
// Jacob: "work on the working gauges and center console screens since he'll ask for that too".
// Each cabin's real gauge cluster and dash screen are found by casting rays from the driver's eye at where they sit in that cabin;
// the flat panel hit is measured and a live display is laid exactly over it. Drawn into small canvases ~15 times a second.
const KP_DISP = { // direction from the eye (kit space: +Z forward, +X the driver's left), per cabin: [cluster, screen]
 sports: [[.009, -.368, 1], [-.616, -.358, 1]], sedan: [[0, -.355, 1], [-.42, -.385, 1]], truck: [[0, -.3, 1], [-.68, -.4, 1]]};
const KP_MAX = [[.34, .15, .82], [.26, .19, 0]];   // [max width, max height, at least this share of the max (the cluster covers the printed gauges)]   // cluster, screen: never bigger than a real one
function kpPanel(root, dir, cap) {
 const mesh = []; root.traverse(o => { if (o.isMesh && (/_Cabin(_\d+)?$/.test(o.name) || (o.parent && /_Cabin$/.test(o.parent.name)))) mesh.push(o) }); if (!mesh.length) return null;
 root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert();
 const rc = new THREE.Raycaster(), O = new THREE.Vector3(), d = new THREE.Vector3(...dir).normalize();
 rc.set(O.set(0, 0, 0).applyMatrix4(root.matrixWorld), d.clone().transformDirection(root.matrixWorld));
 const h = rc.intersectObjects(mesh, false)[0]; if (!h || !h.face) return null;
 const P = h.point.clone().applyMatrix4(inv), N = h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(inv).normalize();
 if (N.dot(d) > 0) N.negate();
 const U = new THREE.Vector3(0, 1, 0).sub(N.clone().multiplyScalar(N.y)).normalize(), R = new THREE.Vector3().crossVectors(U, N).normalize();
 // grow along the panel's own plane until the surface bends away or ends
 const on = (q) => { const w = q.clone().applyMatrix4(root.matrixWorld); rc.set(O.set(0, 0, 0).applyMatrix4(root.matrixWorld), w.sub(rc.ray.origin).normalize()); const g = rc.intersectObjects(mesh, false)[0]; if (!g || !g.face) return false;
  const gp = g.point.clone().applyMatrix4(inv), gn = g.face.normal.clone().transformDirection(g.object.matrixWorld).transformDirection(inv).normalize(); return Math.abs(gn.dot(N)) > .97 && Math.abs(gp.clone().sub(P).dot(N)) < .006 };
 const reach = (ax) => { let e = 0; for (let s = .01; s < .3; s += .01) { if (!on(P.clone().addScaledVector(ax, s))) break; e = s } return e };
 const r1 = reach(R), r0 = reach(R.clone().negate()), u1 = reach(U), u0 = reach(U.clone().negate());
 let w = (r0 + r1) * .94, ht = (u0 + u1) * .94; if (w < .05 || ht < .03) return null; if (cap) { w = M.min(M.max(w, cap[0] * (cap[2] || 0)), cap[0]); ht = M.min(M.max(ht, cap[1] * (cap[2] || 0)), cap[1]) }
 const C = (cap && (r0 + r1) * .94 > cap[0] ? P.clone() : P.clone().addScaledVector(R, (r1 - r0) / 2)).addScaledVector(U, cap && (u0 + u1) * .94 > cap[1] ? 0 : (u1 - u0) / 2).addScaledVector(N, .003);
 return {C, N, U, R, w, h: ht} }
function kpDisplay(root, pn, cw) {
 const ch = M.max(64, M.round(cw * pn.h / pn.w)), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
 const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
 const m = new THREE.Mesh(new THREE.PlaneGeometry(pn.w, pn.h), new THREE.MeshBasicMaterial({map: t, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false}));
 m.matrix.makeBasis(pn.R, pn.U, pn.N).setPosition(pn.C); m.matrixAutoUpdate = false; m.renderOrder = 52; m.material.transparent = true; m.frustumCulled = false; root.add(m);
 /* 0.14.5 (Jacob, Dec 12: "make it better it looks like there's something wrong with it"): a matte black housing sits just behind each screen,
    a little bigger than it, so the cabin model's own grey gauge pieces no longer poke out around the corners */
 const hb = new THREE.Mesh(new THREE.PlaneGeometry(pn.w + .05, pn.h + .045), new THREE.MeshBasicMaterial({color: 0x040506, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false}));
 hb.matrix.makeBasis(pn.R, pn.U, pn.N).setPosition(pn.C.clone().addScaledVector(pn.N, -.0015).addScaledVector(pn.U, -.004)); hb.matrixAutoUpdate = false; hb.renderOrder = 51; hb.material.transparent = true; hb.frustumCulled = false; root.add(hb);
 return {cv, g: cv.getContext('2d'), t, m} }
function kpGauges(k) { const s = KP.src[k]; if (!s || s.disp !== undefined) return; s.disp = null; const D = KP_DISP[k]; if (!D) return;
 const cl = kpPanel(s.root, D[0], KP_MAX[0]), sc = kpPanel(s.root, D[1], KP_MAX[1]);
 /* 0.14.5: the cabin model's own printed screen part (KIT_Screen: a grey frame with a blurry picture of gauges) leans out in front of the live
    gauges and covered their lower half. The live displays replace it, so any part of it in front of them is hidden */
 { const ms = []; s.root.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => /Screen/.test(m.name || ''))) ms.push(o) }); s.root.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(), O = new THREE.Vector3().applyMatrix4(s.root.matrixWorld);
  for (const [dir, pn] of [[D[0], cl], [D[1], sc]]) { if (!pn) continue; for (const dy of [-.04, -.02, 0, .02, .04]) for (const dx of [-.1, -.05, 0, .05, .1]) {
   rc.set(O, new THREE.Vector3(dir[0] + dx, dir[1] + dy, dir[2]).normalize().transformDirection(s.root.matrixWorld)); for (const h of rc.intersectObjects(ms, false)) h.object.visible = false } } } s.disp = {cl: cl && kpDisplay(s.root, cl, 512), sc: sc && kpDisplay(s.root, sc, 384), t: 0} }
function kpDial(g, x, y, r, f, lab, max, step, red) { // f 0..1 along a 240 degree sweep
 const a0 = M.PI * .75, a1 = M.PI * 2.25; g.lineWidth = r * .05; g.strokeStyle = '#2b3340'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
 if (red) { g.strokeStyle = '#d42a1e'; g.beginPath(); g.arc(x, y, r, a0 + (a1 - a0) * red, a1); g.stroke() }
 g.strokeStyle = '#7fd8ff'; g.lineWidth = r * .07; g.beginPath(); g.arc(x, y, r, a0, a0 + (a1 - a0) * f); g.stroke();
 g.fillStyle = '#c8d4e0'; g.font = `600 ${M.round(r * .17)}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
 for (let v = 0; v <= max; v += step) { const a = a0 + (a1 - a0) * v / max; g.fillText(v, x + M.cos(a) * r * .74, y + M.sin(a) * r * .74) }
 const a = a0 + (a1 - a0) * f; g.strokeStyle = '#ff5a3a'; g.lineWidth = r * .045; g.beginPath(); g.moveTo(x - M.cos(a) * r * .12, y - M.sin(a) * r * .12); g.lineTo(x + M.cos(a) * r * .92, y + M.sin(a) * r * .92); g.stroke();
 g.fillStyle = '#0d1116'; g.beginPath(); g.arc(x, y, r * .1, 0, 7); g.fill(); g.fillStyle = '#7d8a99'; g.font = `600 ${M.round(r * .13)}px system-ui,sans-serif`; g.fillText(lab, x, y + r * .42) }
/* a screen face: dark glass with a soft top sheen, a thin frame and darker edges, so it reads as a screen set into the dash, not a flat sticker */
function kpFace(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#10161e'); gr.addColorStop(.45, '#070a0e'); gr.addColorStop(1, '#030405'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
 const vg = g.createRadialGradient(W / 2, H * .55, H * .2, W / 2, H * .55, W * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
 const lw = M.max(2, H * .02); g.strokeStyle = '#1c242e'; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, W - lw, H - lw) }
function kpDraw(c, dt) {
 const s = KP.src[KP.kind]; if (!s || !s.disp) return; const d = s.disp; d.t -= dt; if (d.t > 0) return; d.t = 1 / 15;
 const v = M.hypot(c.vx, c.vz), kmh = v * 3.6, e = engRpm(v, c.thr || 0, c.boost || 0), top = M.max(120, M.ceil((c.spMax || 40) * 3.6 * 1.25 / 40) * 40);
 if (d.cl) { const {g, cv, t} = d.cl, W = cv.width, H = cv.height, r = M.min(H * .42, W * .2);
  kpFace(g, W, H);   /* 0.14.5: dials sit below the cluster hood's lip, which covers the top strip of the screen */
  const rr = M.min(H * .33, W * .17), dy = H * .6;
  kpDial(g, W * .25, dy, rr, M.min(1, kmh / top), 'km/h', top, top > 200 ? 40 : 20);
  kpDial(g, W * .75, dy, rr, M.min(1, e.rpm / 8000), 'x1000 rpm', 8, 1, .8);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = `700 ${M.round(H * .19)}px system-ui,sans-serif`; g.fillText(M.round(kmh), W * .5, H * .5);
  g.fillStyle = '#ffd23f'; g.font = `800 ${M.round(H * .14)}px system-ui,sans-serif`; g.fillText((c.vx * M.cos(c.h) - c.vz * M.sin(c.h)) < -1 ? 'R' : v < .5 ? 'N' : String(e.gi + 1), W * .5, H * .69);
  const bar = (y, f, col) => { g.fillStyle = '#1b222c'; g.fillRect(W * .4, y, W * .2, H * .045); g.fillStyle = col; g.fillRect(W * .4, y, W * .2 * clamp(f, 0, 1), H * .045) };
  bar(H * .82, c.hp / (c.hpMax || 1), c.hp / (c.hpMax || 1) < .3 ? '#ff3a2a' : '#3fd26a'); bar(H * .89, (c.tank ?? 1) / ((c.ph && c.ph.tank) || 1), '#2fb4ff'); t.needsUpdate = true }
 if (d.sc) { const {g, cv, t} = d.sc, W = cv.width, H = cv.height; kpFace(g, W, H);
  const mini = document.getElementById('mini'); if (mini) { const sz = M.min(W, H) * .9; g.save(); g.beginPath(); g.arc(W / 2, H / 2, sz / 2, 0, 7); g.clip(); try { g.drawImage(mini, (W - sz) / 2, (H - sz) / 2, sz, sz) } catch (e) {} g.restore() }
  g.strokeStyle = '#2fb4ff55'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H / 2, M.min(W, H) * .45, 0, 7); g.stroke();
  g.fillStyle = '#7d8a99'; g.font = `600 ${M.round(H * .07)}px system-ui,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('RADAR', W * .04, H * .04);
  g.textAlign = 'right'; g.fillStyle = '#c8d4e0'; g.fillText(M.round(c.hp / (c.hpMax || 1) * 100) + '%', W * .96, H * .04); t.needsUpdate = true }
}
/* Jakey in the driver's seat of your car (Jacob, Dec 20): seated at the cockpit kit's eye point, hands on his own wheel, which turns with c.steer.
   Hidden in the Cockpit view and once the car is wrecked. Kit data: [eyeHeight, driverX, cabinWidth] from models/cockpit_*.glb */
const JKKIT = {sedan: [1.24, .365, 2.03], sports: [1.05, .41, 2.118], truck: [1.92, .485, 2.2]};
let JK = null, jkP = 0;
/* fit him between the car's underside (feet) and roof (head): rays at his feet and head; no room = a slightly smaller Jakey */
function jkFit(c, body) { const RC = new THREE.Raycaster(), V3 = THREE.Vector3, md = c.md || {}, skip = new Set([JK.root].concat((md.guns || []).map(g => g.piv), md.turret ? [md.turret.piv] : []));
 const objs = body.children.filter(o => !skip.has(o) && o.visible);
 const at = (b, y0, dir) => { body.updateMatrixWorld(true); const p = body.worldToLocal(JK.bones[b].getWorldPosition(new V3())); RC.set(body.localToWorld(new V3(p.x, y0, p.z)), new V3(0, dir, 0).transformDirection(body.matrixWorld)); RC.far = 12; const h = RC.intersectObjects(objs, true)[0]; return [p.y, h ? body.worldToLocal(h.point).y : null] };
 for (let i = 0; i < 5; i++) { const [fy, under] = at('LeftFoot', -3, 1), [hy, roof] = at('Head', 8, -1), lo = under === null ? -9 : under + .1 - fy, hi = roof === null ? 9 : roof - .06 - (hy + .2 * JK.s);
  if (lo <= hi) { const d = lo > 0 ? lo : hi < 0 ? hi : 0; JK.root.position.y += d; JK.root.updateMatrixWorld(true); JK.fitInfo = {under, roof, d: +d.toFixed(3), s: +JK.s.toFixed(3)}; return }
  JK.root.scale.multiplyScalar(.92); JK.s *= .92; JK.root.updateMatrixWorld(true) } }
function jkStep(c, dt) {
 if (!JK) { if (!jkP) { jkP = 1; loadJakey(new GLTFLoader().setDRACOLoader(DRACO), 'models/jakey_driver.glb').then(d => { JK = d; window.__jk = d }).catch(e => console.warn('jakey driver', e)) } return }
 const body = (c.md && c.md.body) || c.mesh;
 if (JK.car !== body) { const K = JKKIT[ckKind(c)], sw = clamp(2 * c.Wd / (K[2] * .88), .82, 1.22), sh = clamp(c.Hh / (K[0] + .32), .8, 1.25);
  JK.place(body, {eye: [-c.L * .04, K[0] * sh + KP_LIFT, -K[1] * sw], rotY: M.PI / 2, scale: 1.15}); JK.fit = 0 }
 if (!JK.fit && !(KP.on && KP.car === c)) { JK.fit = 1; jkFit(c, body) }
 JK.root.visible = !!c.alive && !(KP.on && KP.car === c); JK.wheel.rotation.z = (c.steer || 0) * 2.1; JK.update(dt) }
