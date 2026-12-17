// Marlo & Laura series kit · the look: three-tone cel shading, dark ink outlines (normal + depth pass), soft sun shadows,
// a painted-gradient sky. Shared by every episode (each episode folder links to ../kit).
import * as THREE from 'three';
import { makeOutline } from './outline.js';

THREE.ColorManagement.enabled = false;
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = u => u * u * (3 - 2 * u);
export const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const eo = u => 1 - Math.pow(1 - u, 3);
export const lerp = (a, b, k) => a + (b - a) * k;
export const deg = d => d * Math.PI / 180;
export const INK = '#2A2320';

// three-tone ramp: shade, mid, lit
const ramp = (() => {
  const d = new Uint8Array([110, 110, 110, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
// skin ramp: shade and light much closer, so faces never get a hard dark band across them
const softRamp = (() => {
  const d = new Uint8Array([214, 214, 214, 255, 238, 238, 238, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const MATS = new Map();
export function toon(hex, o = {}) {           // shared per colour; o.soft: the skin ramp
  const k = hex + JSON.stringify(o), { soft, ...rest } = o;
  if (!MATS.has(k)) MATS.set(k, new THREE.MeshToonMaterial({ color: new THREE.Color(hex), gradientMap: soft ? softRamp : ramp, ...rest }));
  return MATS.get(k);
}
const NM = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });

export function makeStage({ pr = 1.5, fov = 32 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pr); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, W / H, .1, 900);
  // sky: a vertical gradient painted into a small canvas, redrawn when the season changes
  const sc = document.createElement('canvas'); sc.width = 4; sc.height = 256; const sx = sc.getContext('2d');
  const skyTex = new THREE.CanvasTexture(sc); scene.background = skyTex;
  let skyKey = '';
  function sky(top, bottom, horizon = bottom) {
    const k = top + bottom + horizon; if (k === skyKey) return; skyKey = k;
    const g = sx.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(.62, bottom); g.addColorStop(1, horizon);
    sx.fillStyle = g; sx.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true;
  }
  scene.fog = new THREE.Fog(0xcfe6f2, 60, 260);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a9a7a, 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-18, 30, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
  const sc2 = sun.shadow.camera; sc2.left = -22; sc2.right = 22; sc2.top = 22; sc2.bottom = -22; sc2.near = 1; sc2.far = 90;
  scene.add(sun); scene.add(sun.target);
  const parts = [];
  const post = makeOutline(renderer, scene, camera, W * pr, H * pr, { ink: INK }, parts, { lineMix: .62, lineDark: .38, rD: 2.2, rN: 1.4, kD: .0016 });
  // every mesh on layer 0 is outlined: register meshes (and whole groups) as they are made
  function outline(obj) { obj.traverse(m => { if (m.isMesh && !m.userData.noLine) { m.userData.nm = NM; parts.push(m); m.castShadow = m.userData.noShadow ? false : true; m.receiveShadow = !m.userData.noRecv; } }); return obj; }
  function unline(obj) { obj.traverse(m => { if (m.isMesh) { m.layers.set(1); m.userData.noLine = true; const i = parts.indexOf(m); if (i >= 0) parts.splice(i, 1); } }); return obj; }
  function focusShadow(x, z) { sun.target.position.set(x, 0, z); sun.position.set(x - 18, 30, z + 14); }
  return { renderer, scene, camera, sky, sun, hemi, outline, unline, focusShadow, render: () => post.render(), parts };
}

// generic set pieces
export function tree(h = 4, col = '#4F9A4A', trunk = '#7A5232') {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.14 * h / 4, .2 * h / 4, h * .45, 10), toon(trunk)); t.position.y = h * .22; g.add(t);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(h * .32, 1), toon(col)); crown.position.y = h * .62; crown.scale.set(1, .9, 1); g.add(crown);
  const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(h * .22, 1), toon(col)); c2.position.set(h * .16, h * .8, -h * .05); g.add(c2);
  g.userData.crowns = [crown, c2];
  return g;
}
export function cloud(s = 3) {
  const g = new THREE.Group(), m = toon('#FFFFFF');
  for (const [x, y, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.0, -.2, .7], [.4, .45, .7]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * s * .5, 16, 12), m); b.position.set(x * s * .5, y * s * .5, 0); g.add(b); }
  return g;
}
