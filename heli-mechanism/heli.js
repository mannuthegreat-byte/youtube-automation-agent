// How a helicopter is built · Color-Coded Mechanism · vertical 1080×1920.
// A fictional light helicopter, built one problem at a time. Systems: energy (engine) yellow · lift (gearbox, mast, main rotor,
// tail shaft, tail rotor) green · control (swashplate, pitch links) violet · accent red-orange for the problem of the moment.
// Truth in motion: the main rotor turns counter-clockwise seen from above (advancing blade on the right), the body twists the
// other way, the tail rotor pushes the tail to the right; rotors are shown 15× slower (stated on screen).
// Every blade's pitch comes from the swashplate under it (collective + cyclic); its flap from the hinge (coning, disc tilt, and
// the advancing/retreating flap). The disc tilt is drawn simply (high at the back) — see FACTS.md on the quarter-turn lag.
// ?from=a&to=b renders a slice. ?nosubs hides the subtitles.
import * as THREE from 'three';
import { makeOutline } from './film-outline.js';
import { makeOverlay } from './overlay.js';
import { FULL, VO, CUE, CUTS, SLOW } from './timeline.js';

THREE.ColorManagement.enabled = false;
const QS = new URLSearchParams(location.search);
const FROM = parseFloat(QS.get('from') ?? '0'), TO = parseFloat(QS.get('to') ?? String(FULL));
const W = 1080, H = 1920, PR = parseFloat(QS.get('pr') ?? '1.5'), TAU = Math.PI * 2;
const deg = d => d * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const ei = u => u * u * u;

export const PAL = {
  paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D',
  energy: '#E6B94F', thrust: '#79B09F', control: '#8A97D4', accent: '#E8472A',
};

// ───────── renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 1, 3000);

// ───────── material: soft cel + dye front (in the helicopter's own space)
const LIGHT = new THREE.Vector3(-0.45, 1.0, 0.55).normalize();
const lightView = { value: new THREE.Vector3() };
const invRoot = { value: new THREE.Matrix4() };
const VS = `
  uniform mat4 invRoot;
  varying vec3 vN; varying vec3 vL;
  void main(){
    vN = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.); vL = (invRoot * wp).xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const FS = `
  uniform vec3 colA, colB, Ld, O; uniform float R;
  varying vec3 vN; varying vec3 vL;
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  void main(){
    float dd = distance(vL, O);
    float k = 1. - smoothstep(R - .05, R + .05, dd);
    float rim = smoothstep(R - .45, R - .04, dd) * k;
    vec3 col = mix(colA, colB, k);
    col = mix(col, min(colB * 1.10 + .10, vec3(1.)), rim * .55);
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.);
  }`;
const dyeU = {};
function dyeGroup(g, hexB, hexA = PAL.neutral) {
  if (!dyeU[g]) dyeU[g] = { colA: { value: new THREE.Color(hexA) }, colB: { value: new THREE.Color(hexB || hexA) }, O: { value: new THREE.Vector3() }, R: { value: -1 } };
  return dyeU[g];
}
const material = (g, hexB) => new THREE.ShaderMaterial({
  uniforms: { ...dyeGroup(g, hexB), Ld: lightView, invRoot }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide });
const nMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });

// ───────── parts
const heli = new THREE.Group(); heli.rotation.order = 'YZX'; scene.add(heli);
const parts = [];
const SYS = { frame: null, energy: PAL.energy, lift: PAL.thrust, control: PAL.control };
function add(geo, sys, g, parent = heli, pos, rot) {
  const m = new THREE.Mesh(geo); m.userData = { sys, g: sys === 'frame' ? 'frame' : g };
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot);
  parent.add(m); parts.push(m); return m;
}
const box = (sx, sy, sz) => new THREE.BoxGeometry(sx, sy, sz);
const cylY = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ellip = (sx, sy, sz) => { const g = new THREE.SphereGeometry(1, 64, 40); g.scale(sx, sy, sz); return g; };
// a cylinder from a to b (unit along y, scaled) — used for struts, the tail shaft and the pitch links
const _up = new THREE.Vector3(0, 1, 0);
function rodTo(m, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  m.position.copy(a).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(_up, d.normalize());
  m.scale.set(1, L, 1);
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function rod(r, a, b, sys, g, parent = heli) { const m = add(cylY(r, 1, 16), sys, g, parent); rodTo(m, a, b); return m; }

// cabin, windscreen ridge, engine deck, skids
add(ellip(3.3, 2.3, 2.1), 'frame', '', heli, [.6, 2.75, 0]);
add(ellip(1.7, 1.45, 1.75), 'frame', '', heli, [2.35, 2.95, 0]);                       // the bubble nose
add(box(3.3, 1.0, 1.9), 'frame', '', heli, [-.8, 5.0, 0]);                               // engine deck / cowling base
for (const z of [-2.0, 2.0]) {
  const sk = add(cylY(.15, 6.6, 16), 'frame', '', heli, [.7, .15, z], [0, 0, Math.PI / 2]);
  rod(.13, V3(-1.1, .15, z), V3(-1.0, 1.3, z * .55), 'frame', '');
  rod(.13, V3(2.5, .15, z), V3(2.3, 1.2, z * .55), 'frame', '');
  sk.userData.skid = true;
}
// energy: the engine (a small turbine lying along the deck), exhaust
const ENG = [-1.1, 5.95, 0];
add(cylY(.62, 2.5, 40), 'energy', 'engine', heli, ENG, [0, 0, Math.PI / 2]);
add(cylY(.4, .7, 32), 'energy', 'engine', heli, [-2.6, 6.05, 0], [0, 0, Math.PI / 2]);
add(cylY(.7, .25, 40), 'energy', 'engine', heli, [.2, 5.95, 0], [0, 0, Math.PI / 2]);      // intake ring
// lift: gearbox, mast, hub
add(box(1.0, .9, 1.2), 'lift', 'lift', heli, [.6, 5.85, 0]);
const MAST = [.6, 7.75];                     // x, rotor height (heli space)
add(cylY(.2, 1.5, 24), 'lift', 'lift', heli, [MAST[0], 6.95, 0]);

// swashplate: a stationary ring (tilts) and a rotating ring above it (tilts and turns with the rotor)
const swashLo = new THREE.Group(); swashLo.position.set(MAST[0], 6.75, 0); heli.add(swashLo);
add(cylY(.95, .16, 48), 'control', 'ctrl', swashLo, [0, 0, 0]);
const swashUp = new THREE.Group(); swashUp.position.y = .2; swashLo.add(swashUp);
add(cylY(1.05, .14, 48), 'control', 'ctrl', swashUp, [0, 0, 0]);
for (let k = 0; k < 3; k++) add(box(.36, .14, .3), 'control', 'ctrl', swashUp, [1.2 * Math.cos(-k * TAU / 3), 0, 1.2 * Math.sin(-k * TAU / 3)]);

// main rotor: hub → 3 arms → flap hinge → pitch → blade. Leading edge at local −z (the rotor turns +y, counter-clockwise from above).
const rotor = new THREE.Group(); rotor.position.set(MAST[0], MAST[1], 0); heli.add(rotor);
const rotorBody = new THREE.Group(); rotor.add(rotorBody);   // lowered in during the build
add(cylY(.55, .42, 40), 'lift', 'lift', rotorBody, [0, 0, 0]);
add(cylY(.14, .5, 16), 'lift', 'lift', rotorBody, [0, .4, 0]);
const HINGE_X = .95, NB = 3;
export const BLADES = [];
for (let i = 0; i < NB; i++) {
  const arm = new THREE.Group(); arm.rotation.y = i * TAU / NB; rotorBody.add(arm);
  add(box(.8, .22, .4), 'lift', 'lift', arm, [.5, 0, 0]);
  const hinge = add(cylY(.16, .62, 20), 'lift', 'hinge', arm, [HINGE_X, 0, 0], [Math.PI / 2, 0, 0]);
  const flap = new THREE.Group(); flap.position.x = HINGE_X; arm.add(flap);
  const pitch = new THREE.Group(); flap.add(pitch);
  const g = 'b' + i;
  add(cylY(.16, .9, 16), 'lift', g, pitch, [.5, 0, 0], [0, 0, Math.PI / 2]);           // root cuff
  add(box(9.3, .13, .78), 'lift', g, pitch, [.35 + 4.65, 0, .1]);
  add(box(.16, .16, .55), 'lift', g, pitch, [.38, 0, -.38]);                            // pitch horn (leading-edge side)
  BLADES.push({ arm, flap, pitch, hinge, g, i });
}
const R_TIP = HINGE_X + .35 + 9.3;
// pitch links: swashplate (rotating ring) → pitch horn, rebuilt each frame
const LINKS = BLADES.map(() => add(cylY(.08, 1, 12), 'control', 'ctrl', heli));


// tail: boom, fin, stabiliser, tail shaft, tail rotor. It slides in from behind.
const tail = new THREE.Group(); heli.add(tail);
const boom = add(new THREE.CylinderGeometry(.24, .52, 10.8, 32), 'frame', '', tail, [-7.8, 3.95, 0], [0, 0, Math.PI / 2]);
add(box(1.5, 2.9, .14), 'frame', '', tail, [-13.35, 4.85, 0], [0, 0, deg(-14)]);
add(box(1.1, .1, 3.0), 'frame', '', tail, [-10.4, 3.95, 0]);
rod(.1, V3(-.6, 5.35, 0), V3(-12.9, 4.42, 0), 'lift', 'tail', tail);
add(box(.7, .5, .5), 'lift', 'tail', tail, [-13.25, 4.45, -.15]);                        // tail gearbox
const TR = [-13.3, 5.15, -.55];
const trot = new THREE.Group(); trot.position.set(...TR); tail.add(trot);
add(cylY(.22, .4, 20), 'lift', 'tail', trot, [0, 0, 0], [Math.PI / 2, 0, 0]);
for (const s of [1, -1]) add(box(.36, 1.75, .08), 'lift', 'tail', trot, [0, s * .98, 0], [0, 0, 0]);

for (const m of parts) { m.material = material(m.userData.g, SYS[m.userData.sys]); m.userData.nm = nMat; }
const COL_T = new THREE.Color(PAL.thrust), COL_ACC = new THREE.Color(PAL.accent), COL_E = new THREE.Color(PAL.energy), COL_N = new THREE.Color(PAL.neutral);

// soft contact shadow on the ground (colour pass only)
const shadow = (() => {
  const S = 24, ext = 16, c = document.createElement('canvas'); c.width = c.height = ext * 2 * S; const x = c.getContext('2d');
  x.filter = `blur(${1.6 * S}px)`; x.fillStyle = 'rgba(70,60,45,.2)';
  x.translate(ext * S, ext * S);
  x.beginPath(); x.ellipse(-2.5 * S, 0, 8.5 * S, 3.0 * S, 0, 0, TAU); x.fill();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ext * 2, ext * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.position.y = .01; m.layers.set(1); scene.add(m); return m;
})();

// ───────── motion
// rotor speed (real rpm). Shown angle = ∫ rpm × SLOW.
export const RPM = 400;
const rpmAt = t => RPM * ss(seg(t, CUE.spinUp, CUE.spinUp + 1.8))
  + 14 * ss(seg(t, CUE.faster, CUE.faster + 1.6)) * (1 - ss(seg(t, 21.4, 22.6)))
  - 250 * ss(seg(t, 62.4, FULL));
const tailRpmAt = t => 6 * rpmAt(t) * ss(seg(t, CUE.tail + .2, CUE.tail + 1.0));   // geared to the main rotor
// the body's twist: grows once it is off the ground, dies when the tail rotor pushes; it ends on a whole number of turns
const yawRate0 = t => -ss(seg(t, CUE.spin, CUE.spin + 1.3)) * (1 - ss(seg(t, CUE.push, CUE.push + 1.8)));
const DT = 1 / 1000, NS = Math.ceil((FULL + 1) / DT) + 2;
const ROT = new Float64Array(NS), TROT = new Float64Array(NS), YAW = new Float64Array(NS);
{
  let y = 0; for (let n = 0; n < NS - 1; n++) y += yawRate0((n + .5) * DT) * DT;
  const turns = Math.max(1, Math.round(-y * 2.6 / TAU)), k = turns * TAU / -y;       // ~150°/s peak, whole turns
  for (let n = 0; n < NS - 1; n++) {
    const t = (n + .5) * DT;
    ROT[n + 1] = ROT[n] + rpmAt(t) / 60 * TAU * SLOW * DT;
    TROT[n + 1] = TROT[n] + Math.max(0, tailRpmAt(t)) / 60 * TAU * SLOW * DT;
    YAW[n + 1] = YAW[n] + yawRate0(t) * k * DT;
  }
}
const tab = (A, t) => { const x = clamp(t / DT, 0, NS - 1.001), i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
const yawAt = t => tab(YAW, t);
export const yawRate = t => (tab(YAW, t + .02) - tab(YAW, t - .02)) / .04;
// altitude (heli origin = skid bottom), attitude
const altAt = t => 4.5 * ss(seg(t, CUE.takeoff, CUE.takeoff + 1.8))
  + 7 * ss(seg(t, 26.8, 30.2)) * (1 - 0)
  - 11.5 * ss(seg(t, CUE.fall, CUE.touch));
const pitchAtt = t => deg(-8) * ss(seg(t, CUE.nose, CUE.nose + 1.8)) * (1 - ss(seg(t, CUE.hush, CUE.hush + 2.0)))
  + deg(11) * ss(seg(t, CUE.flare, CUE.flare + 1.0)) * (1 - ss(seg(t, CUE.touch - .5, CUE.touch + .3)));
const rollAt = t => deg(-16) * eo(seg(t, CUE.roll, CUE.roll + 1.3)) * (1 - ss(seg(t, CUE.even, CUE.even + 1.3)));
// blade controls (degrees): collective, cyclic (more at the back), disc tilt, advancing/retreating flap
export const collAt = t => 4 + 6 * ss(seg(t, CUE.steeper, CUE.steeper + 1.2)) - 2 * ss(seg(t, 30.6, 31.6))
  - 6.5 * ss(seg(t, CUE.dies + .3, CUE.dies + 1.1)) + 10.5 * ss(seg(t, CUE.flare, CUE.flare + 1.2)) - 9 * ss(seg(t, CUE.touch + .4, CUE.touch + 1.6));
export const cycAt = t => 6 * ss(seg(t, CUE.cyclic, CUE.cyclic + 1.4)) * (1 - ss(seg(t, CUE.hush, CUE.hush + 1.6)));
const tiltAt = t => 4.5 * ss(seg(t, CUE.cyclic + .4, CUE.cyclic + 2.0)) * (1 - ss(seg(t, CUE.hush, CUE.hush + 1.6)));
export const flapAt = t => 7 * ss(seg(t, CUE.hinge + .2, CUE.hinge + 1.4)) * (1 - ss(seg(t, CUE.hush, CUE.hush + 1.6)));
// dissymmetry (shown as lift arrows and as the roll) — once the blades can flap, it evens out
export const dissAt = t => ss(seg(t, CUE.adv - .6, CUE.adv + .2)) * (1 - ss(seg(t, CUE.hinge + .4, CUE.even + .4)));

// ───────── dye origins (heli space)
const DYE = [
  { g: 'engine', O: V3(.3, 5.95, 0), t0: CUE.engine, dur: .6, R: 4 },
  { g: 'lift', O: V3(.6, 5.8, 0), t0: CUE.lift, dur: 1.3, R: 12.5 },
  { g: 'tail', O: V3(-.6, 5.3, 0), t0: CUE.tail, dur: 1.0, R: 15 },
  { g: 'ctrl', O: V3(.6, 6.85, 0), t0: CUE.swash, dur: .7, R: 2.4 },
];
for (const d of DYE) dyeU[d.g].O.value.copy(d.O);
for (const b of BLADES) dyeU[b.g].O.value.copy(DYE[1].O);
dyeU.hinge.O.value.copy(DYE[1].O);

// ───────── camera keys: el, az (deg; az 0 = from the right side, nose to screen right; −90 = from behind), d,
// target offset, view offset, f = how much the target follows the helicopter (0 = fixed in the world)
const K = (t, el, az, d, x, y, z, ox = 0, oy = 0, f = 1) => ({ t, el, az, d, x, y, z, ox, oy, f });
const CAMS = [
  [K(0, 13, 28, 62, .5, 4.2, 0, 0, 60, 0), K(3.6, 15, 34, 66, .5, 4.6, 0, 0, 60, 0), K(5.6, 20, 40, 84, .5, 7.5, 0, 0, 80, 0), K(8.0, 24, 46, 92, .5, 9.5, 0, 0, 80, 0)],
  [K(8.0, 88, -90, 86, -2.0, 6, 0, 0, 60), K(12.8, 88, -90, 90, -3.0, 6, 0, 0, 60), K(17.0, 88, -90, 96, -4.5, 6, 0, 0, 60)],
  [K(17.0, 8, 24, 78, -2.5, 5.5, 0, 0, 160), K(23.0, 10, 18, 74, -2.5, 5.5, 0, 0, 160)],
  [K(23.0, 8, 50, 50, .2, 6.6, 0, 0, 230), K(26.6, 9, 58, 50, .2, 6.6, 0, 0, 230), K(28.0, 10, 58, 56, .6, 7.0, 0, 0, 160, 0.4), K(29.6, 14, 40, 82, -1, 9, 0, 0, 80, 0)],
  [K(29.6, 26, 18, 74, -1.5, 6.5, 0, 0, 120), K(33.0, 30, 26, 70, -1.0, 6.5, 0, 0, 120), K(37.2, 28, 34, 66, -1.0, 6.5, 0, 0, 120)],
  [K(37.2, 16, 36, 34, .6, 6.6, 0, 0, 260), K(40.6, 20, 48, 30, .6, 6.6, 0, 0, 260)],
  [K(40.6, 9, -90, 50, -1.5, 6, 0, 0, 40), K(44.0, 10, -96, 48, -1.5, 6, 0, 0, 40)],
  [K(44.0, 38, -64, 70, -1.5, 6, 0, 0, 80), K(48.0, 36, -58, 70, -1.5, 6, 0, 0, 80), K(51.8, 34, -54, 70, -1.5, 6, 0, 0, 80)],
  [K(51.8, 16, 152, 26, -.9, 6.1, 0, 0, 40), K(54.2, 14, 146, 28, -.9, 6.1, 0, 0, 40)],
  [K(54.2, 6, 14, 92, -2.5, 15.5, 0, 0, 100, 0), K(57.4, 6, 16, 88, -2.5, 11, 0, 0, 100, 0), K(61.2, 7, 20, 80, -2.5, 4.8, 0, 0, 100, 0)],
  [K(61.2, 7, 20, 80, -2.5, 4.8, 0, 0, 100, 0), K(64.0, 16, 34, 92, -2.5, 4.5, 0, 0, 330, 0), K(FULL, 26, 50, 104, -2.5, 4, 0, 0, 380, 0)],
];
const CAMKEYS = ['el', 'az', 'd', 'x', 'y', 'z', 'ox', 'oy', 'f'];
function hermite(keys, t) {
  const n = keys.length; let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], u = clamp((t - a.t) / (b.t - a.t)), h = b.t - a.t;
  const tan = (j, f) => (j === 0 || j === n - 1) ? 0 : (keys[j + 1][f] - keys[j - 1][f]) / (keys[j + 1].t - keys[j - 1].t);
  const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const o = {}; for (const f of CAMKEYS) o[f] = h00 * a[f] + h10 * h * tan(i, f) + h01 * b[f] + h11 * h * tan(i + 1, f);
  return o;
}
function camAt(t) {
  const ci = CUTS.filter(c => t >= c).length;
  const c = hermite(CAMS[ci], t), el = deg(c.el), az = deg(c.az);
  const tx = c.x, ty = c.y + c.f * heli.position.y, tz = c.z;
  camera.position.set(tx + c.d * Math.cos(el) * Math.sin(az), ty + c.d * Math.sin(el), tz + c.d * Math.cos(el) * Math.cos(az));
  camera.up.set(0, 1, 0);
  if (c.el > 80) camera.up.set(-Math.sin(az), 0, -Math.cos(az));
  camera.lookAt(tx, ty, tz);
  camera.setViewOffset(W, H, c.ox, c.oy, W, H);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
}
const _v = new THREE.Vector3();
const scrH = (x, y, z) => { _v.set(x, y, z); heli.localToWorld(_v); _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
const scrW = (x, y, z) => { _v.set(x, y, z).project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
const scrO = o => { _v.set(0, 0, 0); o.localToWorld(_v); _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
const scrOn = (o, x, y, z) => { _v.set(x, y, z); o.localToWorld(_v); _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };

const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
const durs = await fetch('voice/en/dur.json').then(r => r.json());
const SUBS = VO.map((v, i) => {
  const end = v.t + durs[v.id], nxt = VO[i + 1] ? VO[i + 1].t - .15 : FULL;
  return { id: v.id, t0: v.t, t1: Math.min(nxt, Math.max(v.t + 1.8, end + .6)), en: v.en, vEnd: end };
});
const ov = makeOverlay({ PAL, CUE, SUBS, W, H, R_TIP, TR, MAST, ENG, scrH, scrW, scrO, scrOn });

// ───────── one frame
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function renderFull(t) {
  const air = t >= CUE.takeoff && t < CUE.touch + .2;
  heli.position.set(0, altAt(t) + (air ? .12 * Math.sin(TAU * t / 2.3) * seg(t, CUE.takeoff + 1, CUE.takeoff + 2) * (1 - seg(t, CUE.fall, CUE.fall + 1)) : 0), 0);
  const yaw = yawAt(t);
  heli.rotation.set(rollAt(t), yaw, pitchAtt(t));
  tail.position.x = -22 * (1 - eo(seg(t, CUE.tailIn, CUE.tailIn + .9)));
  tail.visible = t >= CUE.tailIn;
  rotorBody.position.y = 14 * (1 - ss(seg(t, CUE.rotorIn, CUE.land)));
  heli.updateMatrixWorld(true);
  camAt(t);
  invRoot.value.copy(heli.matrixWorld).invert();
  shadow.position.set(heli.position.x, .01, 0); shadow.rotation.y = yaw;
  const sh = clamp(1 - heli.position.y / 26); shadow.material.opacity = sh * sh; shadow.scale.setScalar(1 + heli.position.y / 20);
  // rotor: the world angle turns counter-clockwise; the body's own yaw is taken out
  const rw = tab(ROT, t), ra = rw - yaw;
  rotor.rotation.y = ra;
  trot.rotation.z = -tab(TROT, t);
  const th0 = collAt(t), C = cycAt(t), T = tiltAt(t), F = flapAt(t), cone = 1.2 + .22 * th0;
  swashLo.position.y = 6.75 + .035 * (th0 - 4);
  swashLo.rotation.z = deg(-C * .55);
  swashUp.rotation.y = ra;
  const bl = [];
  for (const b of BLADES) {
    const phi = ra + b.i * TAU / NB;                      // azimuth in the body: 0 = over the nose, π = over the tail
    const cph = Math.cos(phi), sph = Math.sin(phi);       // position (cos φ, −sin φ): sin φ < 0 is the right (advancing) side
    b.flap.rotation.z = deg(cone - T * cph - F * sph);
    b.pitch.rotation.x = deg(th0 - C * cph);
    bl.push({ phi, adv: -sph, b, midH: null });
  }
  // pitch links: rotating ring attachment → horn
  heli.updateMatrixWorld(true);
  const hInv = new THREE.Matrix4().copy(heli.matrixWorld).invert();
  BLADES.forEach((b, i) => {
    _a.set(1.2 * Math.cos(-i * TAU / 3), .08, 1.2 * Math.sin(-i * TAU / 3)); swashUp.localToWorld(_a); _a.applyMatrix4(hInv);
    _b.set(.38, -.05, -.38); b.pitch.localToWorld(_b); _b.applyMatrix4(hInv);
    rodTo(LINKS[i], _a, _b); LINKS[i].visible = t >= CUE.land;
    const m = new THREE.Vector3(5.4, 0, .1); b.pitch.localToWorld(m); bl[i].midH = m.applyMatrix4(hInv);
  });
  const camH = camera.position.clone().applyMatrix4(hInv);
  // dye
  for (const d of DYE) { const k = seg(t, d.t0, d.t0 + d.dur); dyeU[d.g].R.value = t < d.t0 ? -1 : (k >= 1 ? 1e3 : d.R * eo(k) + .05); }
  // the engine dies: yellow drains back to the neutral from the intake
  if (t >= CUE.drain) {
    const u = dyeU.engine, k = seg(t, CUE.drain, CUE.drain + .9);
    u.colA.value.copy(COL_E); u.colB.value.copy(COL_N); u.R.value = k >= 1 ? 1e3 : 4 * eo(k) + .05;
  } else { dyeU.engine.colA.value.copy(COL_N); dyeU.engine.colB.value.copy(COL_E); }
  // blades: the advancing side in the accent while the lift is uneven; hinges in the accent when they are the fix
  for (const x of bl) {
    const u = dyeU[x.b.g]; u.R.value = dyeU.lift.R.value;
    u.colB.value.copy(COL_T).lerp(COL_ACC, clamp(x.adv * 1.6) * dissAt(t) * ss(seg(t, CUE.adv, CUE.adv + .4)));
  }
  dyeU.hinge.R.value = dyeU.lift.R.value;
  dyeU.hinge.colB.value.copy(COL_T).lerp(COL_ACC, ss(seg(t, CUE.hinge, CUE.hinge + .3)) * (1 - ss(seg(t, CUE.hush - .2, CUE.hush + .4))));
  post.render();
  ov.update(t, { camH, yaw, rpm: rpmAt(t), coll: th0, cyc: C, flap: F, diss: dissAt(t), bl, rotor, alt: heli.position.y, yawRate: yawRate(t), heli, BLADES, tailRpm: tailRpmAt(t) });
}

window.DUR = TO - FROM;
window.render = t => renderFull(t + FROM);
window.TEXTS = t => { renderFull(t + FROM); return ov.texts(t + FROM); };

// sound and cue events
{
  const ev = [];
  const A = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  for (const d of DYE) A(d.t0, 'dye', { g: d.g });
  for (const l of ov.cues) A(l.t, 'label', { id: l.id });
  for (const k of ['rotorIn', 'land', 'takeoff', 'spin', 'tailIn', 'push', 'faster', 'tooSlow', 'steeper', 'upYouGo', 'cyclic', 'nose', 'swash', 'roll', 'hinge', 'even', 'hush', 'dies', 'drain', 'fall', 'updraft', 'flare', 'touch', 'credit'])
    A(CUE[k], k);
  for (const c of CUTS) A(c, 'shot');
  const v = [], vt = [], va = [], vf = []; for (let t = 0; t < FULL; t += .02) {
    v.push(+rpmAt(t).toFixed(2)); vt.push(+Math.max(0, tailRpmAt(t)).toFixed(1));
    va.push(+heli.position.y.toFixed(2)); vf.push(+(Math.abs(yawRate(t))).toFixed(3));
  }
  ev.push({ t: 0, type: 'curve', name: 'rotor', dt: .02, v });
  ev.push({ t: 0, type: 'curve', name: 'tail', dt: .02, v: vt });
  ev.push({ t: 0, type: 'curve', name: 'yaw', dt: .02, v: vf });
  for (const s of SUBS) ev.push({ t: s.t0, type: 'sub', id: s.id, t1: +s.t1.toFixed(3), vEnd: +s.vEnd.toFixed(3), en: s.en });
  for (const v0 of VO) A(v0.t, 'vo', { id: v0.id });
  ev.sort((a, b) => a.t - b.t);
  window.EV = ev.filter(e => e.type === 'curve' || (e.t >= FROM && e.t < TO)).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
document.fonts.ready.then(() => { window.READY = true; });
