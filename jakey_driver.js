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
const _q = new Q(), _pq = new Q(), _dq = new Q(), _wq = new Q(), _sq = new Q(), _sp = new Q();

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
      const s = this.s = o.scale || 1.25; car.add(root); this.car = car;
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
    fitSeat(objs) {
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
        if (lo <= hi || i === 2) {
          /* a car with no modelled seat: the ray finds the floor, so the cushion is taken as 30 cm above the underside */
          const cush = seat === null ? null : under === null ? seat : Math.max(seat, under + 0.3 * this.s);
          const want = cush === null ? 0 : cush + FIT.hipSeat * this.s - hp.y, d = lo > hi ? lo : Math.min(Math.max(want, lo), hi);
          root.position.y += d; root.updateMatrixWorld(true);
          return this.fitInfo = { seat, under, roof, d: +d.toFixed(3), s: +this.s.toFixed(3), tight: lo > hi ? 1 : 0 };
        }
        root.scale.multiplyScalar(0.94); this.s *= 0.94;
      }
      return this.fitInfo;
    },
    update(dt) {
      mixer.update(dt);
      if (!this.car || !root.visible) return;
      this.car.updateWorldMatrix(true, false); root.updateMatrixWorld(true);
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
