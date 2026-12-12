// ================= COCKPIT CAMERA (Dec 12, 2026) =================
// Jakey asked for an inside view. Three shared interiors from the studio kit (Game Assets/Models/Car Interiors):
// sedan, sports and truck. Each car picks one by type, and it is stretched to the car's width and roof height.
// The kit's origin is the driver's eye, the kit faces +Z and the driver sits on the left (see that folder's CREDITS.txt).
const KP = {src: {}, pend: {}, fail: {}, inst: null, kind: '', car: null, q0: null, axis: new THREE.Vector3(), on: 0};
const KP_TRUCK = new Set(['Brick', 'Mule', 'Hook', 'Bulldog', 'Garbage King', 'Warhorse', 'Landlord', 'Goat', 'Nomad', 'Boulder', 'Soccer Mom', 'Carpool']);
const KP_SPORT = new Set(['Stinger', 'Dune Bug', 'Switchblade', 'Rattler', 'Fang', 'Whiplash', 'Deuce', 'Blackjack', 'Hellfire', 'Voidrunner', 'Comet', 'Rocket Sled', 'Phantom', 'Mullet']);
function ckKind(c) { const d = CARS[c.i] || {}, n = d.name || ''; if (KP_TRUCK.has(n)) return 'truck'; if (KP_SPORT.has(n)) return 'sports'; return c.Hh > 1.75 ? 'truck' : (d.spd || 0) >= 420 ? 'sports' : 'sedan' }
function ckLoad(k) {
 if (KP.src[k] || KP.pend[k] || (KP.fail[k] || 0) > performance.now()) return; KP.pend[k] = 1;
 new GLTFLoader().load('models/cockpit_' + k + '.glb?v=3', gl => {
  const r = gl.scene, P = k[0].toUpperCase() + k.slice(1); if (!IS_PC) shrinkTex(r, 1024);   /* one cockpit at a time: 1024 keeps the gauges readable on the iPad */
  r.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 1;
   o.material = [].concat(o.material).map(m => {
    // the cabin's light and shadow are baked in Blender (sky through the glass, shade under the roof): draw it exactly as baked
    if (/^KIT_Baked/.test(m.name)) { const b = new THREE.MeshBasicMaterial({map: m.map, name: m.name}); if (b.map) b.map.colorSpace = THREE.SRGBColorSpace; return b }
    if (/^(KIT_Paint|car-body)/.test(m.name)) { m.userData.paint = 1; m.envMapIntensity = .6; return m }
    // real materials from Blender (leather, dash, headliner, trim) with baked contact shadows (aoMap): lit like the rest of the scene,
    // reflections kept low so arena glows don't paint the cabin, and a little self-light so it reads under the roof
    if (/^KIT_(Leather|Dash|Headliner|Trim|Screen|T_)/.test(m.name)) { m.envMapIntensity = /Trim/.test(m.name) ? .5 : .18; m.aoMapIntensity = 1; if (!/Trim/.test(m.name)) { m.metalness = 0; m.metalnessMap = null } const scr = /Screen/.test(m.name); if (m.map) { m.emissiveMap = m.map; m.emissive = m.color.clone() } else m.emissive = m.color.clone(); m.color.multiplyScalar(scr ? .5 : .45); m.emissiveIntensity = scr ? .8 : .42; return m }   /* half self-lit: coloured arena glows (pickups, neon) can only nudge the cabin, not flood it */
    m.metalness = 0; m.metalnessMap = null; m.envMapIntensity = 0; m.color.multiplyScalar(.4); if (m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(0xffffff) } else m.emissive = m.color.clone(); m.emissiveIntensity = .45; return m });   /* unbaked shell parts (truck cab): mostly self-lit, so arena glows don't tint them */
   if (o.material.length === 1) o.material = o.material[0] });
  const cab = r.getObjectByName(P + '_Cabin'), wh = r.getObjectByName(P + '_Wheel'), b = new THREE.Box3().setFromObject(r);
  KP.src[k] = {root: r, wheel: wh, q0: wh ? wh.quaternion.clone() : null, axis: wh ? new THREE.Vector3(...(wh.userData.spinAxis || [0, 0, -1])).normalize() : null,
   eye: cab.userData.eyeHeight || 1.2, w: (cab.userData.cabinWidth || 2) * .88, dx: cab.userData.driverX || .4, top: b.max.y };
  KP.pend[k] = 0 }, undefined, () => { KP.pend[k] = 0; KP.fail[k] = performance.now() + 10000 }) }
// show or hide the cockpit in this car; returns true once it is ready to use
function ckFit(c) {
 const k = ckKind(c); ckLoad(k); const s = KP.src[k]; if (!s) return false;
 if (KP.car !== c || KP.kind !== k) { ckOff(); const r = s.root; c.mesh.add(r); KP.inst = r; KP.car = c; KP.kind = k;
  const sw = clamp(2 * c.Wd / s.w, .82, 1.22), sh = clamp(c.Hh / (s.eye + s.top), .8, 1.25);
  r.rotation.set(0, M.PI / 2, 0); r.scale.set(sw, sh, sw); r.position.set(-c.L * .04, s.eye * sh, -s.dx * sw);
  const col = new THREE.Color(c.col || '#888'); r.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.userData.paint) m.color.copy(col) }) }
 KP.inst.visible = true; if (c.md && c.md.body) c.md.body.visible = false; KP.on = 1; return true }
function ckOff() { if (KP.car) { if (KP.car.md && KP.car.md.body) KP.car.md.body.visible = true; if (KP.inst) KP.inst.removeFromParent() } KP.car = null; KP.kind = ''; KP.on = 0 }
const _ckQ = new THREE.Quaternion(), _ckQ2 = new THREE.Quaternion(), _ckE = new THREE.Euler(), _ckV = new THREE.Vector3(), _ckUp = new THREE.Vector3(0, 1, 0);
function ckCam(c, dt) {
 const s = KP.src[KP.kind];
 if (s.wheel) { _ckQ.setFromAxisAngle(s.axis, (c.steer || 0) * 2.1); s.wheel.quaternion.copy(s.q0).premultiply(_ckQ) }
 c.mesh.updateMatrixWorld(true); KP.inst.getWorldPosition(_ckV); c.mesh.getWorldQuaternion(_ckQ);
 // look out of the front (+X in car space), a touch down; a swipe turns the driver's head
 const yaw = -M.PI / 2 + clamp(camAdj.orb, -1.3, 1.3); _ckQ2.setFromEuler(_ckE.set(-.06, yaw, 0, 'YXZ')); _ckQ.multiply(_ckQ2);
 CAM.position.copy(_ckV); CAM.quaternion.copy(_ckQ); cam.x = _ckV.x; cam.y = _ckV.y; cam.z = _ckV.z;
 _ckV.set(0, 0, -20).applyQuaternion(_ckQ); cam.lx = cam.x + _ckV.x; cam.ly = cam.y + _ckV.y; cam.lz = cam.z + _ckV.z;
 const v = M.hypot(c.vx, c.vz); CAM.fov = lerp(CAM.fov, 74 + M.min(8, v * .15) + (c.boost ? 5 : 0), M.min(1, dt * 3)) }
