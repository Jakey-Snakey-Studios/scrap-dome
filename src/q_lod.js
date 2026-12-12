// ================= STAND-INS AND BAKING (the XCOM tricks, Dec 12) =================
// 1. A rival car far from the camera draws as ONE merged mesh coloured from its own materials (1 draw instead of ~50).
//    The stand-in is rebuilt only at key moments (a dent, a lost wheel or panel, a wreck), at most one car per frame.
// 2. bakeStatic(): after an arena is built, every static mesh in it is merged into one mesh per material.
const LOD_FAR2 = 27 * 27, LOD_NEAR2 = 23 * 23;
const LOD_SKIP = /bottom|interior|badge|numberplate|plate|logo|emblem|underbody/i;   // parts nobody sees from 25 m: left out of the stand-in (about a third of a car's triangles)
const LODM = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .5, metalness: .3});
const _lqavg = new Map(), _lqm = new THREE.Matrix4(), _lqc = new THREE.Color(), _lqc2 = new THREE.Color();
let LODB = 0;   // stand-ins baked this frame
function texAvg(t) {
 if (!t || !t.image) return null; if (_lqavg.has(t.uuid)) return _lqavg.get(t.uuid);
 let r = null; try { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, 4, 4); const d = g.getImageData(0, 0, 4, 4).data; let R = 0, G2 = 0, B = 0, A = 0;
  for (let i = 0; i < 64; i += 4) { const a = d[i + 3] / 255; R += d[i] * a; G2 += d[i + 1] * a; B += d[i + 2] * a; A += a }
  if (A > .01) r = new THREE.Color().setRGB(R / A / 255, G2 / A / 255, B / A / 255, THREE.SRGBColorSpace) } catch (e) {}
 _lqavg.set(t.uuid, r); return r }
function matCol(m, out) {
 out.set(m.color || 0xffffff); const a = texAvg(m.map); if (a) out.multiply(a);
 if (m.emissive && m.emissiveIntensity > 0) { _lqc2.copy(m.emissive).multiplyScalar(m.emissiveIntensity * .6); const e = texAvg(m.emissiveMap); if (e) _lqc2.multiply(e); out.add(_lqc2) }
 if (m.transparent && m.opacity < .6) out.multiplyScalar(.35 + m.opacity * .4);   // glass reads dark from a distance
 out.r = M.min(out.r, 1.2); out.g = M.min(out.g, 1.2); out.b = M.min(out.b, 1.2); return out }
function shownIn(o, root) { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true }
// copy a mesh's triangles into root space with one colour per material group
function lqFlatGeo(o, inv, colOf) {
 const src = o.geometry, P = src.attributes.position; if (!P || !P.count) return null;
 const g = new THREE.BufferGeometry(); g.setAttribute('position', P.clone());
 g.setAttribute('normal', src.attributes.normal ? src.attributes.normal.clone() : (src.computeVertexNormals(), src.attributes.normal.clone()));
 let idx = src.index ? Array.from(src.index.array) : null;
 const col = new Float32Array(P.count * 3), mats = Array.isArray(o.material) ? o.material : [o.material];
 const paint = (from, n, m) => { colOf(m, _lqc); for (let k = from; k < from + n; k++) { const v = idx ? idx[k] : k; col[v * 3] = _lqc.r; col[v * 3 + 1] = _lqc.g; col[v * 3 + 2] = _lqc.b } };
 const total = idx ? idx.length : P.count;
 if (src.groups.length && mats.length > 1) for (const gr of src.groups) paint(gr.start, M.min(gr.count, total - gr.start), mats[gr.materialIndex] || mats[0]); else paint(0, total, mats[0]);
 g.setAttribute('color', new THREE.BufferAttribute(col, 3));
 if (!idx) { idx = new Array(P.count); for (let k = 0; k < P.count; k++) idx[k] = k }
 g.setIndex(idx); _lqm.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(_lqm); return g }
function bakeStandIn(c) {
 const root = c.mesh; root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), geos = [], hid = [];
 root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o === c.lod || !o.geometry || !shownIn(o, root)) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; if (ms.every(m => m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < .08))) return; if (ms.every(m => LOD_SKIP.test(m.name || ''))) { hid.push(o); return }
  const g = lqFlatGeo(o, inv, matCol); if (g) { geos.push(g); hid.push(o) } });
 if (c.lod) { root.remove(c.lod); c.lod.geometry.dispose(); c.lod = null }
 if (!geos.length) return; let mg = null; try { mg = mergeGeometries(geos) } catch (e) {} geos.forEach(g => g.dispose()); if (!mg) return;
 c.lod = new THREE.Mesh(mg, LODM); c.lod.matrixAutoUpdate = false; c.lod.visible = false; root.add(c.lod); c.lodHid = hid; c.lodV0 = c.lodV || 0 }
function standInStep(c) {
 if (!c.mesh || !c.mesh.parent) return; const d2 = camDist2(c.x, c.z);
 let far = !c.me && (c.lodOn ? d2 > LOD_NEAR2 : d2 > LOD_FAR2) && !(c.hitF > 0) && !c.rep && !(c.flipped > 0) && !(c.spinT > 0);
 if (far && (!c.lod || c.lodV0 !== (c.lodV || 0))) { if (LODB > 0) far = c.lodOn && !!c.lod && c.lodV0 === (c.lodV || 0); else { if (c.lodOn) lodShow(c, false); LODB++; bakeStandIn(c); if (!c.lod) far = false } }
 if (far !== !!c.lodOn) lodShow(c, far) }
function lodShow(c, on) { c.lodOn = on; if (c.lod) c.lod.visible = on; if (c.lodHid) for (const o of c.lodHid) o.visible = !on }
function standInFree(c) { if (c.lod) { c.lod.parent && c.lod.parent.remove(c.lod); c.lod.geometry.dispose(); c.lod = null } c.lodHid = null; c.lodOn = false }
// merge every static mesh of a group into one mesh per material (and per shadow flags), in the group's own space
function bakeStatic(G0, keep) {
 G0.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(G0.matrixWorld).invert(), bins = new Map(), dead = [];
 G0.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.geometry || (keep && keep.has(o)) || !shownIn(o, G0)) return; for (let p = o; p && p !== G0; p = p.parent) if (keep && keep.has(p)) return;
  const g = o.geometry, sig = o.material.uuid + '|' + o.castShadow + o.receiveShadow + o.renderOrder + '|' + Object.keys(g.attributes).sort().join(',') + (g.index ? 'i' : 'n') + (g.morphAttributes && Object.keys(g.morphAttributes).length ? 'm' : '');
  if (sig.endsWith('m')) return; (bins.get(sig) || bins.set(sig, []).get(sig)).push(o) });
 let saved = 0;
 for (const [, L] of bins) { if (L.length < 2) continue; const gs = L.map(o => { const g = o.geometry.clone(); _lqm.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(_lqm); return g }); let mg = null; try { mg = mergeGeometries(gs) } catch (e) {} gs.forEach(g => g.dispose()); if (!mg) continue;
  const m = new THREE.Mesh(mg, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; m.renderOrder = L[0].renderOrder; m.matrixAutoUpdate = false; G0.add(m); for (const o of L) dead.push(o); saved += L.length - 1 }
 const geoUse = new Map(); G0.traverse(o => { if (o.geometry) geoUse.set(o.geometry, (geoUse.get(o.geometry) || 0) + 1) });
 for (const o of dead) { o.parent.remove(o); const n = geoUse.get(o.geometry) - 1; geoUse.set(o.geometry, n); if (n <= 0) o.geometry.dispose() }
 // groups left with no children can go too
 const empty = []; G0.traverse(o => { if (o !== G0 && o.isGroup && !o.children.length) empty.push(o) }); for (const o of empty) o.parent && o.parent.remove(o);
 return saved }
