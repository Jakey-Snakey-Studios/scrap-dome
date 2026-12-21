/* Jakey driver: seats the Jakey character in a car, plays his "Car Driving" clip and keeps both hands on the
   game's steering wheel with a two-bone arm IK, so his hands turn with the wheel.
   Shared by Crumple Zone and Scrap Dome. Model: assets/jakey_driver.glb (Draco, ~1.5 MB).
   Fit data (from the Blender drive fit, glTF axes, metres, relative to Hips at clip start):
   wheel centre, wheel normal (toward the driver), wheel radius, eye point. */
import * as THREE from 'three';
const V = THREE.Vector3, Q = THREE.Quaternion;
const FIT = { wc: new V(-0.012, 0.137, 0.381), wn: new V(-0.123, -0.422, -0.898).normalize(), wr: 0.188, eye: new V(-0.001, 0.482, 0.118), hipSeat: 0.161 };
const _a = new V(), _b = new V(), _c = new V(), _t = new V(), _e = new V(), _d = new V(), _p = new V(), _v1 = new V(), _v2 = new V();
const HMAX = 0.7, _z = new V(0, 0, 1);
const _lq = new Q(), _la = new V(), _q = new Q(), _pq = new Q(), _dq = new Q(), _wq = new Q(), _sq = new Q(), _sp = new Q();

function rotWorld(bone, dq) {
  bone.getWorldQuaternion(_q); bone.parent.getWorldQuaternion(_pq);
  _q.premultiply(dq); bone.quaternion.copy(_pq.invert().multiply(_q)); bone.updateMatrixWorld(true);
}
function setWorldQ(bone, wq) {
  bone.parent.getWorldQuaternion(_pq); bone.quaternion.copy(_pq.invert().multiply(wq)); bone.updateMatrixWorld(true);
}
/* two-bone IK: keeps the animated elbow's bend direction */
function twoBone(up, lo, hand, target) {
  up.getWorldPosition(_a); lo.getWorldPosition(_b); hand.getWorldPosition(_c);
  const l1 = _a.distanceTo(_b), l2 = _b.distanceTo(_c);
  _d.copy(target).sub(_a); const dist = Math.min(Math.max(_d.length(), Math.abs(l1 - l2) + 1e-4), (l1 + l2) * 0.999); _d.normalize();
  _p.copy(_b).sub(_a); _p.addScaledVector(_d, -_p.dot(_d)); if (_p.lengthSq() < 1e-10) _p.set(0, -1, 0); _p.normalize();
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  _e.copy(_a).addScaledVector(_d, x).addScaledVector(_p, h);
  _dq.setFromUnitVectors(_v1.copy(_b).sub(_a).normalize(), _v2.copy(_e).sub(_a).normalize()); rotWorld(up, _dq);
  lo.getWorldPosition(_b); hand.getWorldPosition(_c); _t.copy(_a).addScaledVector(_d, dist);
  _dq.setFromUnitVectors(_v1.copy(_c).sub(_b).normalize(), _v2.copy(_t).sub(_b).normalize()); rotWorld(lo, _dq);
  return _t.distanceTo(target);
}

export async function loadJakey(loader, url) {
  const gltf = await loader.loadAsync(url);
  const model = gltf.scene, root = new THREE.Group(); root.name = 'JakeyDriver'; root.add(model);
  const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false } });
  const clip = gltf.animations.find(a => /driving/i.test(a.name)) || gltf.animations[0];
  const mixer = new THREE.AnimationMixer(model), act = mixer.clipAction(clip); act.play();
  /* calibrate: hand positions relative to the clip's own wheel at t=0 (model space) */
  mixer.setTime(0); root.updateMatrixWorld(true);
  const hips = bones.Hips.getWorldPosition(new V()), wc = hips.clone().add(FIT.wc), wz = FIT.wn.clone();
  const wy = new V(0, 1, 0).addScaledVector(wz, -wz.y).normalize(), wx = new V().crossVectors(wy, wz);
  const grip = {};
  for (const s of ['Left', 'Right']) {
    const v = bones[s + 'Hand'].getWorldPosition(new V()).sub(wc);
    const px = v.dot(wx), py = v.dot(wy), pz = v.dot(wz);
    grip[s] = { ang: Math.atan2(px, py), rho: Math.hypot(px, py), ax: pz };
  }
  const eye = hips.clone().add(FIT.eye);
  /* our own steering wheel, fitted to his hands: spinner local z = column axis toward him, x to his right, y up */
  const wheel = new THREE.Group(), spin = new THREE.Group(); wheel.name = 'JakeyWheel'; wheel.add(spin);
  wheel.position.copy(wc); wheel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(wx, wy, wz));
  { const R = FIT.wr, lm = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .6 }), hm = new THREE.MeshStandardMaterial({ color: 0x2a2b2f, roughness: .45, metalness: .3 });
    spin.add(new THREE.Mesh(new THREE.TorusGeometry(R, .019, 10, 44), lm));
    for (const a of [0, Math.PI / 2, Math.PI]) { const b = new THREE.Mesh(new THREE.BoxGeometry(R * .9, .03, .016), hm); b.position.set(-Math.cos(a) * R * .45, -Math.sin(a) * R * .45, -.01); b.rotation.z = a; spin.add(b) }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.05, .055, .045, 18), hm); hub.rotation.x = Math.PI / 2; hub.position.z = -.01; spin.add(hub);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.022, .032, .22, 10), hm); col.position.z = -.13; col.rotation.x = Math.PI / 2; wheel.add(col);
    wheel.traverse(o => { if (o.isMesh) o.castShadow = true }) }
  root.add(wheel);
  const D = {
    root, mixer, bones, grip, eye, car: null, wheel: spin, wheelGroup: wheel, s: 1, err: 0,
    /* opts: eye [x,y,z] car-local driver eye; fwd: +1 if the car faces +z, -1 if -z (or rotY: his turn about y, radians); scale: body scale;
       push: metres to move him forward; lift: metres up. Steer by setting D.wheel.rotation.z (radians, + = left) */
    place(car, o) {
      const s = this.s = o.scale || 1.25; car.add(root); this.car = car; wheel.visible = true; this.wheel = spin; this.wheelGroup = wheel; this.wsrc = null; this.wheelInfo = null; this.lean = 0; this.ssrc = null; this.seatGroup = null;
      root.scale.setScalar(s); root.rotation.set(0, o.rotY !== undefined ? o.rotY : o.fwd < 0 ? Math.PI : 0, 0); root.updateMatrix();
      const e = eye.clone().multiplyScalar(s).applyEuler(root.rotation);
      root.position.set(o.eye[0] - e.x, o.eye[1] - e.y + (o.lift || 0), o.eye[2] - e.z + (o.push || 0) * (o.fwd < 0 ? -1 : 1));
      this.tg = {};
      for (const k of ['Left', 'Right']) {
        const g = grip[k];
        this.tg[k] = new V(Math.sin(g.ang) * g.rho, Math.cos(g.ang) * g.rho, g.ax);
      }
    },
    /* sit him in the car: hips on the seat found by a ray straight down under them, feet kept above the car's underside,
       head kept under the roof; no room = a slightly smaller Jakey. objs: the car's meshes, without him */
    fitSeat(objs, near) {
      const car = this.car, RC = new THREE.Raycaster();
      const loc = b => car.worldToLocal(this.bones[b].getWorldPosition(new V()));
      const ray = (p, y0, dir) => { RC.set(car.localToWorld(new V(p.x, y0, p.z)), new V(0, dir, 0).transformDirection(car.matrixWorld)); RC.far = 12; const h = RC.intersectObjects(objs, true)[0]; return h ? car.worldToLocal(h.point.clone()).y : null };
      for (let i = 0; i < 3; i++) {
        car.updateMatrixWorld(true);
        const hp = loc('Hips'), seat = ray(hp, hp.y + 0.3 * this.s, -1);
        /* feet: the car's underside under each foot and toe; every one stays 6 cm above it */
        let under = null, lo = -9; for (const b of ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']) { if (!this.bones[b]) continue; const p = loc(b), u = ray(p, -3, 1); if (u === null) continue; under = under === null ? u : Math.max(under, u); lo = Math.max(lo, u + 0.06 - p.y) }
        const hd = loc('Head'), roof = ray(hd, 8, -1);
        const hi = roof === null ? 9 : roof - 0.05 - (hd.y + 0.2 * this.s);
        /* no room: shrink at most twice (0.88); after that his feet win, as the roof hides a tucked head but nothing hides a foot under the car */
        if (lo <= hi || i === 2 || near !== undefined) {
          /* a car with no modelled seat: the ray finds the floor, so the cushion is taken as 30 cm above the underside */
          const cush = seat === null ? null : under === null ? seat : Math.max(seat, under + 0.3 * this.s);
          const want = cush === null ? 0 : cush + FIT.hipSeat * this.s - hp.y; let d = lo > hi ? lo : Math.min(Math.max(want, lo), hi); if (near !== undefined) d = Math.min(Math.max(d, -near), near);
          root.position.y += d; root.updateMatrixWorld(true);
          return this.fitInfo = { seat, under, roof, d: +d.toFixed(3), s: +this.s.toFixed(3), tight: lo > hi ? 1 : 0 };
        }
        root.scale.multiplyScalar(0.94); this.s *= 0.94;
      }
      return this.fitInfo;
    },
    /* the car's own steering wheel (Jacob, Dec 20: "he has his own steering wheel instead of being connected to the wheel and the interior"):
       find the ring-shaped piece of the cabin mesh near where his hands reach, cut it out of the car mesh into its own turning piece,
       and line Jakey up behind it. Returns false (keeping his own wheel) when the car has no such piece. objs: the car's meshes, without him */
    useCarWheel(objs) {
      const car = this.car; car.updateMatrixWorld(true); root.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(car.matrixWorld).invert(), M4 = new THREE.Matrix4(), v = new V();
      const exp = car.worldToLocal(wheel.getWorldPosition(new V())), fw = new V(0, 0, 1).applyQuaternion(root.quaternion), lat = new V(1, 0, 0).applyQuaternion(root.quaternion);
      const comps = [], seen = new Set();
      for (const top of objs) top.traverse(o => {
        if (!o.isMesh || seen.has(o) || !o.geometry || !o.geometry.index || !o.geometry.attributes.position || o.isInstancedMesh || o.isSkinnedMesh) return; seen.add(o);
        const g = o.geometry, P = g.attributes.position, I = g.index.array, n = P.count; M4.multiplyMatrices(inv, o.matrixWorld);
        const L = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M4); L[i * 3] = v.x; L[i * 3 + 1] = v.y; L[i * 3 + 2] = v.z }
        const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
        const f = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a };
        const key = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(L[i * 3] * 500) + ',' + Math.round(L[i * 3 + 1] * 500) + ',' + Math.round(L[i * 3 + 2] * 500), j = key.get(k); if (j === undefined) key.set(k, i); else par[f(i)] = f(j) }
        const tris = [];
        for (let t = 0; t < I.length / 3; t++) { const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2];
          v.set((L[a * 3] + L[b * 3] + L[c * 3]) / 3, (L[a * 3 + 1] + L[b * 3 + 1] + L[c * 3 + 1]) / 3, (L[a * 3 + 2] + L[b * 3 + 2] + L[c * 3 + 2]) / 3).sub(exp);
          const vf = v.dot(fw); if (Math.abs(v.dot(lat)) > 0.45 || vf > 1.0 || vf < -0.5 || Math.abs(v.y) > 0.45) continue;
          par[f(a)] = f(b); par[f(a)] = f(c); tris.push(t) }
        const C = new Map();
        for (const t of tris) { const r = f(I[t * 3]); let q = C.get(r); if (!q) C.set(r, q = { o, L, I, tris: [], vs: new Set(), mn: new V(9, 9, 9), mx: new V(-9, -9, -9) }); q.tris.push(t);
          for (let k = 0; k < 3; k++) { const i = I[t * 3 + k]; q.vs.add(i); v.fromArray(L, i * 3); q.mn.min(v); q.mx.max(v) } }
        for (const q of C.values()) { q.c = q.mn.clone().add(q.mx).multiplyScalar(0.5); q.sz = q.mx.clone().sub(q.mn); comps.push(q) }
      });
      /* its axis: the direction a piece's points spread least (principal axes), turned toward the driver */
      const tmp = new V();
      const axis = q => { const pts = [...q.vs].map(i => new V().fromArray(q.L, i * 3)), mu = new V(); for (const p of pts) mu.add(p); mu.multiplyScalar(1 / pts.length);
        const Cv = [0, 0, 0, 0, 0, 0]; for (const p of pts) { const x = p.x - mu.x, y = p.y - mu.y, z = p.z - mu.z; Cv[0] += x * x; Cv[1] += y * y; Cv[2] += z * z; Cv[3] += x * y; Cv[4] += x * z; Cv[5] += y * z }
        const Mc = new THREE.Matrix3().set(Cv[0], Cv[3], Cv[4], Cv[3], Cv[1], Cv[5], Cv[4], Cv[5], Cv[2]), tr = Cv[0] + Cv[1] + Cv[2], n = new V(0.3, 0.2, 1);
        /* the smallest axis: power iteration on (trace - C), which turns it into the largest */
        for (let it = 0; it < 60; it++) { tmp.copy(n).applyMatrix3(Mc); n.multiplyScalar(tr).sub(tmp).normalize() }
        if (n.dot(fw) > 0) n.negate();
        let R = 0; for (const p of pts) { tmp.copy(p).sub(q.c); tmp.addScaledVector(n, -tmp.dot(n)); R += tmp.length() } return { n, R: R / pts.length } };
      /* the wheel: a ring 20-50 cm across (a road wheel or spare tyre is bigger), about as tall as wide, its face tilted up toward the driver (a headrest or seat back faces straight back); the nearest one to where his hands reach */
      let best = null, bd = 0.65, wz = null, R = 0;
      for (const q of comps) { const z = [q.sz.x, q.sz.y, q.sz.z].sort((a, b) => b - a);
        if (q.tris.length < 16 || z[0] < 0.2 || z[0] > 0.5 || z[1] / z[0] < 0.7) continue;
        const d = q.c.distanceTo(exp); if (d >= bd) continue;
        const A = axis(q); if (A.n.y < 0.08 || A.R > 0.215) continue;
        bd = d; best = q; wz = A.n; R = A.R }
      if (!best) return false;
      const ctr = best.c.clone();
      /* hub and spokes: small pieces inside the ring, close to its plane */
      const parts = [best];
      for (const q of comps) { if (q === best || q.tris.length > 400) continue; tmp.copy(q.c).sub(ctr); const ax = tmp.dot(wz); tmp.addScaledVector(wz, -ax);
        if (tmp.length() < R * 0.75 && Math.abs(ax) < 0.1 && Math.max(q.sz.x, q.sz.y, q.sz.z) < R * 2.1) parts.push(q) }
      /* the turning piece, in the same frame as his own wheel: z = column axis toward him, x to his right, y up */
      const wy = new V(0, 1, 0).addScaledVector(wz, -wz.y).normalize(), wx = new V().crossVectors(wy, wz);
      const wg = new THREE.Group(), sp = new THREE.Group(); wg.name = 'CarWheel'; wg.add(sp); wg.position.copy(ctr);
      wg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(wx, wy, wz)); car.add(wg); wg.updateMatrixWorld(true);
      /* cut pieces out of the car mesh into a holder group: their triangles collapse to nothing in the car mesh
         (its index is copied first, so no other car of the same model loses them) and come back as new meshes in the holder */
      const cutOut = (comps2, G, holder) => { G.updateMatrixWorld(true); const toW = new THREE.Matrix4().copy(G.matrixWorld).invert().multiply(car.matrixWorld), byMesh = new Map(), srcs = [];
        for (const q of comps2) { let a = byMesh.get(q.o); if (!a) byMesh.set(q.o, a = []); a.push(...q.tris) }
        for (const [o, ts] of byMesh) {
          const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
          const Ml = new THREE.Matrix4().multiplyMatrices(toW, M4.multiplyMatrices(inv, o.matrixWorld)), Nm = new THREE.Matrix3().getNormalMatrix(Ml);
          const mats = [].concat(o.material), grp = Array.isArray(o.material) ? g.groups : null, byMat = new Map();
          for (const t of ts) { let mi = 0; if (grp) { const gg = grp.find(gr => t * 3 >= gr.start && t * 3 < gr.start + gr.count); mi = gg ? gg.materialIndex : 0 } let a = byMat.get(mi); if (!a) byMat.set(mi, a = []); a.push(t) }
          g.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1)); const I = g.index.array;
          for (const [mi, tl] of byMat) {
            const pos = new Float32Array(tl.length * 9), nor = N ? new Float32Array(tl.length * 9) : null, uv = U ? new Float32Array(tl.length * 6) : null; let k = 0;
            for (const t of tl) for (let j = 0; j < 3; j++, k++) { const i = I[t * 3 + j];
              v.fromBufferAttribute(P, i).applyMatrix4(Ml); v.toArray(pos, k * 3);
              if (nor) { v.fromBufferAttribute(N, i).applyMatrix3(Nm).normalize(); v.toArray(nor, k * 3) }
              if (uv) { uv[k * 2] = U.getX(i); uv[k * 2 + 1] = U.getY(i) } }
            const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) ng.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); else ng.computeVertexNormals(); if (uv) ng.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
            const m = new THREE.Mesh(ng, mats[mi] || mats[0]); m.castShadow = true; m.receiveShadow = !!o.receiveShadow; holder.add(m) }
          for (const t of ts) { I[t * 3 + 1] = I[t * 3]; I[t * 3 + 2] = I[t * 3] } g.index.needsUpdate = true; srcs.push(o)
        }
        return srcs };
      const srcs = cutOut(parts, wg, sp);
      /* line him up: his clip's wheel centre onto the car's wheel centre */
      root.position.add(ctr.clone().sub(exp)); root.updateMatrixWorld(true);
      wheel.visible = false; this.wheelGroup = wg; this.wheel = sp; this.wsrc = srcs;
      for (const k of ['Left', 'Right']) { const g = grip[k], rho = (g.rho - FIT.wr) * this.s + R; this.tg[k] = new V(Math.sin(g.ang) * rho, Math.cos(g.ang) * rho, g.ax * this.s) }
      /* sit him back in the seat (Jacob, Dec 20: "he needs to lean back into the seat more ... fix the model to the car"):
         rays straight back from his hips find the seat back; he leans back to match its angle and his back rests on it.
         A kid's arms are short, so the seat slides forward with him, as a real seat would, until both hands reach the rim */
      const bk = fw.clone().negate(), RC = new THREE.Raycaster();
      const back = dy => { this.update(0); const o = car.worldToLocal(this.bones.Hips.getWorldPosition(new V())); o.y += dy * this.s; RC.set(car.localToWorld(o), bk.clone().transformDirection(car.matrixWorld)); RC.far = 0.8; const h = RC.intersectObjects(objs, true)[0]; return h || null };
      /* the seat: the piece of car mesh a ray hit (welded and connected), if it is seat-sized */
      const pieceOf = h => { if (!h || !h.object.isMesh || !h.object.geometry.index || h.faceIndex == null) return null; const o = h.object, g = o.geometry, P = g.attributes.position, I = g.index.array, n = P.count;
        M4.multiplyMatrices(inv, o.matrixWorld); const Lp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M4); v.toArray(Lp, i * 3) }
        const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i; const f = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a };
        const key = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(Lp[i * 3] * 500) + ',' + Math.round(Lp[i * 3 + 1] * 500) + ',' + Math.round(Lp[i * 3 + 2] * 500), j = key.get(k); if (j === undefined) key.set(k, i); else par[f(i)] = f(j) }
        for (let t = 0; t < I.length / 3; t++) { par[f(I[t * 3])] = f(I[t * 3 + 1]); par[f(I[t * 3])] = f(I[t * 3 + 2]) }
        const r = f(I[h.faceIndex * 3]), q = { o, tris: [], mn: new V(9, 9, 9), mx: new V(-9, -9, -9) };
        for (let t = 0; t < I.length / 3; t++) { if (I[t * 3] === I[t * 3 + 1] || f(I[t * 3]) !== r) continue; q.tris.push(t); for (let k = 0; k < 3; k++) { v.fromArray(Lp, I[t * 3 + k] * 3); q.mn.min(v); q.mx.max(v) } }
        const sz = q.mx.clone().sub(q.mn); /* one seat, not a bench: under 85 cm wide, 1.15 m deep (cushion and reclined back), 25 cm to 1 m tall */ return Math.abs(sz.dot(lat)) < 0.85 && Math.abs(sz.dot(fw)) < 1.15 && sz.y < 1.0 && sz.y > 0.25 ? q : null };
      let lean = 0, push = 0, seat = null; const b0 = back(0.02), b1 = back(0.25);
      if (b0) seat = pieceOf(b0);
      if (seat) {
        if (b1 && b1.distance > b0.distance) lean = Math.atan2(b1.distance - b0.distance, 0.23) - 0.08;
        this.lean = lean = Math.min(Math.max(lean, 0.12), 0.3);
        root.position.addScaledVector(bk, b0.distance - 0.085 * this.s); root.updateMatrixWorld(true);
      }
      this.update(0);
      for (const k of ['Left', 'Right']) {
        const A = this.bones[k + 'Arm'].getWorldPosition(new V()), B = this.bones[k + 'ForeArm'].getWorldPosition(new V()), H = this.bones[k + 'Hand'].getWorldPosition(new V());
        const Lr = (A.distanceTo(B) + B.distanceTo(H)) * 0.9, d = this.tg[k].clone().applyQuaternion(wg.quaternion).add(wg.position).sub(car.worldToLocal(A)), df = d.dot(fw), dd = d.lengthSq();
        if (dd > Lr * Lr) { const disc = df * df - dd + Lr * Lr; push = Math.max(push, disc >= 0 ? df - Math.sqrt(disc) : df) } }
      push = Math.min(push, seat ? 0.45 : 0.15); root.position.addScaledVector(fw, push); root.updateMatrixWorld(true);
      if (seat) { const sg = new THREE.Group(); sg.name = 'CarSeat'; car.add(sg); this.ssrc = cutOut([seat], sg, sg); sg.position.addScaledVector(fw, push); sg.updateMatrixWorld(true); this.seatGroup = sg; objs.push(sg) }
      return this.wheelInfo = { R: +R.toFixed(3), c: ctr.toArray().map(x => +x.toFixed(3)), n: wz.toArray().map(x => +x.toFixed(3)), moved: +bd.toFixed(3), push: +push.toFixed(3), lean: +lean.toFixed(2), seat: seat ? seat.tris.length : 0, parts: parts.length, tris: parts.reduce((a, q) => a + q.tris.length, 0) };
    },
    update(dt) {
      mixer.update(dt);
      const shown = a => { let o = a[0]; while (o) { if (!o.visible) return false; o = o.parent } return true };
      if (this.wsrc) this.wheelGroup.visible = shown(this.wsrc);
      if (this.ssrc) this.seatGroup.visible = shown(this.ssrc);
      if (!this.car || !root.visible) return;
      this.car.updateWorldMatrix(true, false); root.updateMatrixWorld(true);
      /* lean back into the seat: the clip sits upright, so the spine tips back about his side-to-side axis */
      /* (the mixer only rewrites a bone when the clip's value changes, so the lean is undone first when the bone still holds it, or it would add up) */
      if (this.lean || this._ls) { const LB = [['Spine', -0.5], ['Spine1', -0.5], ['Head', 0.75]], st = this._ls = this._ls || {};
        for (const [b] of LB) { const x = st[b]; if (x && this.bones[b].quaternion.equals(x.post)) this.bones[b].quaternion.copy(x.pre) }
        root.updateMatrixWorld(true); root.getWorldQuaternion(_lq); _la.set(1, 0, 0).applyQuaternion(_lq);
        for (const [b, k] of LB) { const bn = this.bones[b], x = st[b] = st[b] || { pre: new Q(), post: new Q() }; x.pre.copy(bn.quaternion);
          if (this.lean) { _lq.setFromAxisAngle(_la, this.lean * k); rotWorld(bn, _lq) } x.post.copy(bn.quaternion) } }
      const W = this.wheel; if (!W) return;
      W.updateWorldMatrix(true, false);
      /* how far the wheel is turned, as a world rotation */
      /* hands turn with the wheel up to HMAX, then the rim slides under the grip */
      const ac = Math.max(-HMAX, Math.min(HMAX, W.rotation.z)); _q.setFromAxisAngle(_z, ac);
      W.parent.getWorldQuaternion(_sp); _sq.copy(_sp).multiply(_q).multiply(_sp.invert());
      let err = 0;
      for (const k of ['Left', 'Right']) {
        const hand = this.bones[k + 'Hand']; hand.getWorldQuaternion(_wq); _wq.premultiply(_sq);
        const target = W.parent.localToWorld(_c.copy(this.tg[k]).applyAxisAngle(_z, ac));
        err = Math.max(err, twoBone(this.bones[k + 'Arm'], this.bones[k + 'ForeArm'], hand, target.clone()));
        setWorldQ(hand, _wq);
      }
      this.err = err;
    }
  };
  return D;
}
