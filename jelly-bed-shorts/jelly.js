// Fictional jelly beds: satin-metal frame + a glowing base board + a thick slab of transmissive, dispersive jelly whose
// surface is a damped wave field (impacts, rocking, idle breath). Units are arbitrary (the bed is ~76 long).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const BED = { L: 70, H: 12, D: 46, base: 9 };   // mattress size; base = top of the base board
export const TOP = BED.base + BED.H;                   // resting top of the jelly

export function jellyMat(col, o = {}) {
  const c = new THREE.Color(col);
  return new THREE.MeshPhysicalMaterial(Object.assign({
    color: c.clone().lerp(new THREE.Color('#ffffff'), .55), metalness: 0, roughness: .03, transmission: 1, thickness: 14, ior: 1.36,
    dispersion: 4, attenuationColor: c, attenuationDistance: 16, specularIntensity: 1, envMapIntensity: 1.35,
    clearcoat: .6, clearcoatRoughness: .04, side: THREE.DoubleSide,
  }, o));
}
const metal = (color, rough) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, envMapIntensity: 1.2 });
export const CHROME = metal('#eef1f4', .14);

// A subdivided box rounded by the "inner box + radius" trick, so the top face has vertices to ripple.
function softBox(w, h, d, r, sx, sy, sz) {
  const g = new THREE.BoxGeometry(w, h, d, sx, sy, sz), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3();
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    q.set(THREE.MathUtils.clamp(v.x, -ix, ix), THREE.MathUtils.clamp(v.y, -iy, iy), THREE.MathUtils.clamp(v.z, -iz, iz));
    const n = v.clone().sub(q); if (n.lengthSq() > 1e-9) n.normalize().multiplyScalar(r);
    p.setXYZ(i, q.x + n.x, q.y + n.y, q.z + n.z);
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  const m = mergeVertices(g, 1e-3); m.computeVertexNormals();   // one vertex per position: no creases on the rounded edges
  return m;
}

// A jelly slab whose vertices follow field(x, z) on the top, fading to zero at the bottom.
function makeSlab(h, mat, seg) {
  const geo = softBox(BED.L, h, BED.D, Math.min(4, h * .45), seg[0], seg[1], seg[2]);
  const base = Float32Array.from(geo.attributes.position.array);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData = { base, h };
  return mesh;
}
export function deform(mesh, field) {
  const { base, h } = mesh.userData, p = mesh.geometry.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = base[i], y = base[i + 1], z = base[i + 2];
    const w = Math.pow((y + h / 2) / h, 1.6);   // 0 at the bottom, 1 on the top
    const [dy, bulge] = field(x, z);
    p[i + 1] = y + dy * w;
    // sides bulge out a little when the top is pressed down
    const s = 1 + Math.max(0, -bulge) * .006 * Math.sin(Math.PI * (y + h / 2) / h);
    p[i] = x * s; p[i + 2] = z * s;
  }
  mesh.geometry.attributes.position.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

// layers: null = one thick slab; or an array of colours (rainbow)
export function makeBed(col, layers = null) {
  const root = new THREE.Group();
  const frameM = metal('#c9cdd2', .22), darkM = metal('#3a3e44', .3);
  const board = new THREE.Mesh(new RoundedBoxGeometry(BED.L + 6, 3, BED.D + 6, 4, 1.2), darkM); board.position.y = BED.base - 1.5; root.add(board);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, BED.base - 3, 24), frameM);
    leg.position.set(x * (BED.L / 2 + 1), (BED.base - 3) / 2, z * (BED.D / 2 + 1)); root.add(leg);
  }
  const head = new THREE.Mesh(new RoundedBoxGeometry(3, 22, BED.D + 6, 4, 1.4), frameM); head.position.set(-BED.L / 2 - 4.5, BED.base + 8, 0); root.add(head);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(BED.D / 2 + 3, .7, 12, 64, Math.PI), frameM); rail.rotation.y = Math.PI / 2; rail.position.set(-BED.L / 2 - 4.5, BED.base + 19, 0); rail.scale.set(1, .45, 1); root.add(rail);
  // glowing base board: what lights the jelly from inside (never black on black)
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(col) });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(BED.L - 6, BED.D - 6), glowM); glow.rotation.x = -Math.PI / 2; glow.position.y = BED.base + .05; root.add(glow);

  const slabs = [];
  if (!layers) {
    const m = makeSlab(BED.H, jellyMat(col), [48, 6, 34]); m.position.y = BED.base + BED.H / 2; root.add(m); slabs.push(m);
  } else {
    const lh = BED.H / layers.length;
    layers.forEach((c, i) => {
      const m = makeSlab(lh * .96, jellyMat(c, { thickness: 6, attenuationDistance: 9 }), [36, 1, 26]);
      m.position.y = BED.base + lh * (i + .5); m.userData.y0 = m.position.y; root.add(m); slabs.push(m);
    });
  }
  return { root, slabs, glowM, col: new THREE.Color(col) };
}

// The wave field. ev: impacts [{x, z, t, A, s}] (s = sigma of the dent), plus optional persistent dents [{x, z, depth, s}]
export function field(t, ev = [], dents = [], idle = .18) {
  return (x, z) => {
    let dy = idle * Math.sin(x * .16 + t * 2.1) * Math.sin(z * .21 + t * 1.4), press = 0;
    for (const e of ev) {
      const dt = t - e.t; if (dt < 0) continue;
      const r = Math.hypot(x - e.x, z - e.z), s = e.s || 9;
      const dent = -e.A * Math.exp(-r * r / (s * s)) * Math.exp(-dt / .25) * Math.min(1, dt / .05);
      const ring = e.A * .5 * Math.sin(r * .38 - dt * 11) * Math.exp(-dt / (e.tau || .9)) * Math.exp(-r / 45) * (r < dt * 60 + 4 ? 1 : 0);
      dy += dent + ring; press += dent;
    }
    for (const d of dents) { const r = Math.hypot(x - d.x, z - d.z), v = -d.depth * Math.exp(-r * r / (d.s * d.s)); dy += v; press += v; }
    return [dy, press];
  };
}
