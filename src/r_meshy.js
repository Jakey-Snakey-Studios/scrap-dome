// ================= MESHY PROPS (Dec 12): modelled oil drums, tyre stacks and the scrap ramp =================
// Loaded once and shared by every arena and the city. Phones and tablets get 256 px pictures, the PC 512 px.
// If a file fails to load the old drawn shapes stay, so a bad connection never blocks a match.
const MESHY = {}; let meshyP = null;
function meshyLoad() {
 if (meshyP) return meshyP; const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); const sfx = IS_PC ? '' : '_lo';
 meshyP = Promise.all(['barrel', 'tires', 'ramp'].map(k => ld.loadAsync('models/meshy/' + k + sfx + '.glb').then(g => { let m = null; g.scene.traverse(o => { if (o.isMesh && !m) m = o }); if (!m) return; m.updateWorldMatrix(true, false); const ge = m.geometry, gx = ['getX', 'getY', 'getZ', 'getW']; for (const kk in ge.attributes) { const a = ge.attributes[kk]; if (a.array instanceof Float32Array && !a.normalized) continue; const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a[gx[c]](i); ge.setAttribute(kk, new THREE.BufferAttribute(f, a.itemSize)) } ge.applyMatrix4(m.matrixWorld); ge.computeBoundingBox(); ge.computeBoundingSphere();   /* unpack the compressed shape into plain metres so the arena bake can merge it */
  m.material.side = THREE.FrontSide; MESHY[k] = {geo: m.geometry, mat: m.material} }).catch(e => console.warn('meshy ' + k, e))))
  .then(() => { if (MESHY.barrel) { PK.barrel.geo = MESHY.barrel.geo; PK.barrel.mat = MESHY.barrel.mat } if (MESHY.tires) { PK.tires.geo = MESHY.tires.geo; PK.tires.mat = MESHY.tires.mat } });
 return meshyP }
// Junk Bowl ramps: the scrap steel ramp from the Meshy set on the front, the concrete back slope kept behind it.
// The ride matches the steel face (it curves up, steepest at the lip) so the wheels sit on what you see.
function scrapRamp(r, w, l, up, hh) { const d = MESHY.ramp; if (!d) return null; d.geo.boundingBox || d.geo.computeBoundingBox(); const b = d.geo.boundingBox, s = b.getSize(new THREE.Vector3());
 const m = new THREE.Mesh(d.geo, d.mat); m.rotation.y = -M.PI / 2; m.scale.set(w * 2 / s.x, hh / s.y, (up + l) / s.z); m.position.set((up - l) / 2, -b.min.y * hh / s.y, 0); m.castShadow = m.receiveShadow = true; const k = new THREE.Mesh(d.geo, d.mat); k.rotation.y = M.PI / 2; k.scale.set(w * 2 / s.x, hh / s.y, (l - up) / s.z); k.position.set((up + l) / 2, m.position.y, 0); k.castShadow = k.receiveShadow = true; const g = new THREE.Group(); g.add(m, k); return g }
