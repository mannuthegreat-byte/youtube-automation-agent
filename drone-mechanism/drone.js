// How a drone holds still · Color-Coded Mechanism · vertical 1080×1920.
// A fictional 250 mm quadcopter. Systems: energy (battery, power board) yellow · thrust (wires, ESCs, motors, props) green ·
// control (flight controller, gyro, GPS) violet · accent red-orange for one thing at a time.
// Truth in motion: props turn from the integral of each motor's rpm × the speed curve (40× slower than real, stated on screen);
// the hero motor's bell turns with its props and its coils switch at the true electrical rate for a 12-slot, 14-pole motor.
// The shader (cel + dye front + world-space hatching) and outline pass follow the style's demo engine.
// ?from=a&to=b renders a slice. ?nosubs hides the subtitles.
import * as THREE from 'three';
import { circle, hull, slab } from './gears.js';
import { makeOutline } from './film-outline.js';
import { makeOverlay } from './overlay.js';
import { FULL, VO, SPEED, CUE, DYE, BEAT, SLOW } from './timeline.js';

THREE.ColorManagement.enabled = false;
const QS = new URLSearchParams(location.search);
const FROM = parseFloat(QS.get('from') ?? '0'), TO = parseFloat(QS.get('to') ?? String(FULL));
const W = 1080, H = 1920, PR = parseFloat(QS.get('pr') ?? '1.5'), TAU = Math.PI * 2;
const deg = d => d * Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);

export const PAL = {
  paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D',
  energy: '#E6B94F', thrust: '#79B09F', control: '#8A97D4', accent: '#E8472A',
};

// ───────── renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, W / H, 2, 3000);

// ───────── material: soft cel + dye front + hatched section caps (all in the drone's own space, so nothing swims as it tilts)
const LIGHT = new THREE.Vector3(-0.55, 1.0, 0.45).normalize();
const lightView = { value: new THREE.Vector3() };
const invRoot = { value: new THREE.Matrix4() };
const VS = `
  #include <clipping_planes_pars_vertex>
  uniform mat4 invRoot;
  varying vec3 vN; varying vec3 vW; varying vec3 vL;
  void main(){
    vN = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; vL = (invRoot * wp).xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }`;
const FS = `
  #include <clipping_planes_pars_fragment>
  uniform vec3 colA, colB, Ld, O; uniform float R, cut;
  uniform vec4 P1, P2; uniform vec3 hatchU; uniform mat4 invRoot;
  varying vec3 vN; varying vec3 vW; varying vec3 vL;
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  void main(){
    #include <clipping_planes_fragment>
    float dd = distance(vL, O);
    float k = 1. - smoothstep(R - .05, R + .05, dd);
    float rim = smoothstep(R - .55, R - .04, dd) * k;
    vec3 col = mix(colA, colB, k);
    col = mix(col, min(colB * 1.10 + .10, vec3(1.)), rim * .55);
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) {
      if (cut > .5) {
        vec3 rd = normalize(vW - cameraPosition);
        float best = 1e9; vec3 hp = vW;
        for (int i = 0; i < 2; i++) {
          vec4 P = i == 0 ? P1 : P2; vec4 Q = i == 0 ? P2 : P1;
          float dn = dot(P.xyz, rd); if (abs(dn) < 1e-4) continue;
          float s = -(dot(P.xyz, cameraPosition) + P.w) / dn;
          vec3 p = cameraPosition + rd * s;
          if (s > 0. && dot(Q.xyz, p) + Q.w > -1e-3 && s < best) { best = s; hp = p; }
        }
        vec3 hl = (invRoot * vec4(hp, 1.)).xyz;
        float u = length(hl.xz - hatchU.xz) + hl.y;
        float f = abs(fract(u / .16) - .5);
        float line = 1. - smoothstep(.13, .21, f);
        vec3 base = mix(col, vec3(1.), .18);
        gl_FragColor = vec4(mix(base, col * .55, line * .85), 1.);
        return;
      }
      n = -n;
    }
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.);
  }`;

// cut sets: S = the body shell, M = the hero motor's bell. Each is a wedge of two planes through a vertical axis (drone space).
function cutSet() {
  const P1 = new THREE.Plane(), P2 = new THREE.Plane();
  return { planes: [P1, P2], P1, P2, L1: new THREE.Plane(), L2: new THREE.Plane(), axis: [0, 0],
    u: { P1: { value: new THREE.Vector4() }, P2: { value: new THREE.Vector4() }, hatchU: { value: new THREE.Vector3() } },
    nm: new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, clippingPlanes: [P1, P2], clipIntersection: true }) };
}
const CUT = { S: cutSet(), M: cutSet() };
function setWedge(cs, axis, centre, open) {     // remove the wedge of opening `open` round world-xz angle `centre` about the axis
  const { L1, L2 } = cs; cs.axis = axis;
  if (open < 1e-4) { L1.set(new THREE.Vector3(0, 1, 0), 1e4); L2.set(new THREE.Vector3(0, 1, 0), 1e4); }
  else {
    const a1 = centre - open / 2, a2 = centre + open / 2, c = new THREE.Vector3(axis[0], 0, axis[1]);
    L1.setFromNormalAndCoplanarPoint(new THREE.Vector3(-Math.cos(a1 + Math.PI / 2), 0, -Math.sin(a1 + Math.PI / 2)), c);
    L2.setFromNormalAndCoplanarPoint(new THREE.Vector3(-Math.cos(a2 - Math.PI / 2), 0, -Math.sin(a2 - Math.PI / 2)), c);
  }
  cs.open = open;
}
function placeCut(cs, M) {                         // drone space → world, every frame
  cs.P1.copy(cs.L1); cs.P2.copy(cs.L2);
  if (cs.open >= 1e-4) { cs.P1.applyMatrix4(M); cs.P2.applyMatrix4(M); }
  cs.u.P1.value.set(cs.P1.normal.x, cs.P1.normal.y, cs.P1.normal.z, cs.P1.constant);
  cs.u.P2.value.set(cs.P2.normal.x, cs.P2.normal.y, cs.P2.normal.z, cs.P2.constant);
  cs.u.hatchU.value.set(cs.axis[0], 0, cs.axis[1]);
}
const dyeU = {};
function dyeGroup(g, hexB, hexA = PAL.neutral) {
  if (!dyeU[g]) dyeU[g] = { colA: { value: new THREE.Color(hexA) }, colB: { value: new THREE.Color(hexB || hexA) }, O: { value: new THREE.Vector3() }, R: { value: -1 } };
  return dyeU[g];
}
function material(g, hexB, clip) {
  const u = dyeGroup(g, hexB), cs = clip ? CUT[clip] : null;
  return new THREE.ShaderMaterial({
    uniforms: { ...u, Ld: lightView, invRoot, cut: { value: cs ? 1 : 0 }, ...(cs ? cs.u : CUT.S.u) },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, clipping: !!cs,
    clippingPlanes: cs ? cs.planes : null, clipIntersection: true,
  });
}
const nMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });

// ───────── parts
const world = new THREE.Group(); scene.add(world);     // hover bob, yaw, tilt
const root = new THREE.Group(); world.add(root);
const parts = [];
const SYS = { frame: null, energy: PAL.energy, thrust: PAL.thrust, control: PAL.control };
function add(geo, sys, g, parent = root, o = {}) {
  const m = new THREE.Mesh(geo); m.userData = { sys, g: sys === 'frame' ? 'frame' : g, clip: o.clip || '' };
  if (o.pos) m.position.set(...o.pos); if (o.rotY) m.rotation.y = o.rotY;
  parent.add(m); parts.push(m); return m;
}
const W2S = pts => pts.map(([x, z]) => [x, -z]);
const box = (sx, sy, sz) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(0, sy / 2, 0); return g; };
const cyl = (r, h, n = 48) => { const g = new THREE.CylinderGeometry(r, r, h, n); g.translate(0, h / 2, 0); return g; };
const ring = (ro, ri, h) => slab(circle(ro, 120), ri ? [circle(ri, 120)] : [], h, 0);
const at = (a, r) => [r * Math.cos(a), r * Math.sin(a)];

// body
const bodyOut = W2S(hull([[-3.4, -4.8, 1.6], [3.4, -4.8, 1.6], [-3.4, 4.8, 1.6], [3.4, 4.8, 1.6]].map(([z, x, r]) => [x, z, r]), 24));
add(slab(bodyOut, [], .35, 0), 'frame', '', root, { pos: [0, 0, 0] });
for (const [x, z] of [[-3.8, -2.4], [3.8, -2.4], [-3.8, 2.4], [3.8, 2.4]]) {
  add(cyl(.22, 3.25, 20), 'frame', '', root, { pos: [x, .35, z] });
  add(cyl(.32, 1.9, 20), 'frame', '', root, { pos: [x * .95, -1.9, z * .95] });      // landing legs
}
// energy: battery (long along x), its connector and leads, the power board
add(box(7.4, 1.7, 3.3), 'energy', 'battery', root, { pos: [-.4, .4, 0] });
add(box(1.0, .65, 1.3), 'energy', 'battery', root, { pos: [3.85, 1.0, 0] });
add(box(1.4, .22, .3), 'energy', 'pdb', root, { pos: [4.0, 1.7, .35] });
add(box(1.4, .22, .3), 'energy', 'pdb', root, { pos: [4.0, 1.7, -.35] });
add(box(4.6, .16, 4.6), 'energy', 'pdb', root, { pos: [.4, 2.2, 0] });
// control: flight controller board, MCU, gyro chip, GPS mast and puck
add(box(3.7, .16, 3.7), 'control', 'ctrl', root, { pos: [.4, 2.85, 0] });
add(box(1.25, .22, 1.25), 'control', 'ctrl', root, { pos: [1.3, 3.01, -.7] });
const GYRO = [-.35, 3.01, .65];
add(box(.85, .3, .85), 'control', 'ctrl', root, { pos: GYRO });
add(cyl(.2, 2.7, 16), 'control', 'ctrl', root, { pos: [-2.6, 3.8, 0] });
add(cyl(1.45, .55, 48), 'control', 'ctrl', root, { pos: [-2.6, 6.5, 0] });
// the shell (housing): hollow wall + lid, cut by set S
const shellOut = W2S(hull([[-3.55, -4.95, 1.75], [3.55, -4.95, 1.75], [-3.55, 4.95, 1.75], [3.55, 4.95, 1.75]].map(([z, x, r]) => [x, z, r]), 24));
const shellIn = W2S(hull([[-3.55, -4.95, 1.5], [3.55, -4.95, 1.5], [-3.55, 4.95, 1.5], [3.55, 4.95, 1.5]].map(([z, x, r]) => [x, z, r]), 24));
add(slab(shellOut, [shellIn], 3.3, 0), 'frame', '', root, { pos: [0, .35, 0], clip: 'S' });
add(slab(shellOut, [circle(.35, 24, -2.6, 0).map(([x, z]) => [x, -z])], .26, 0), 'frame', '', root, { pos: [0, 3.65, 0], clip: 'S' });

// arms, wires, ESCs, motors, props. Motor i at world-xz angle 45° + 90°·i, radius 12.5.
const ARM_R = 12.5, NA = 4;
export const MOTOR = [], ARM_A = [];
const DIR = [-1, 1, -1, 1];                // −1 = clockwise seen from above (rotation.y negative), +1 = counter-clockwise
const spinners = [];
for (let i = 0; i < NA; i++) {
  const a = deg(45 + 90 * i), g = 'arm' + i, ry = -a;
  ARM_A.push(a);
  const [mx, mz] = at(a, ARM_R); MOTOR.push([mx, mz]);
  const arm = new THREE.Group(); arm.rotation.y = ry; root.add(arm);       // local +x points out along the arm
  add(box(10.6, .55, 1.1), 'frame', '', arm, { pos: [7.2, .35, 0] });
  add(box(8.6, .2, .3), 'thrust', g, arm, { pos: [7.4, .9, .25] });          // the wire bundle on top of the arm
  add(box(1.9, .48, .95), 'thrust', g, arm, { pos: [6.0, .9, -.18] });       // ESC
  add(ring(1.65, 0, .25), 'frame', '', arm, { pos: [ARM_R, .9, 0] });       // motor mount
  // stator (fixed): core + 12 coil teeth
  const hero = i === 0;
  add(cyl(.55, 1.6, 32), 'thrust', g, arm, { pos: [ARM_R, 1.15, 0] });
  for (let k = 0; k < 12; k++) {
    const ka = k * TAU / 12, [cx, cz] = at(ka, .92);
    const tooth = new THREE.BoxGeometry(.72, 1.15, .36); tooth.translate(0, .575, 0);
    add(tooth, 'thrust', hero ? 'coil' + (k % 3) : g, arm, { pos: [ARM_R + cx, 1.3, cz], rotY: -ka });
  }
  // bell + prop: one spinning group
  const sp = new THREE.Group(); sp.position.set(ARM_R, 0, 0); arm.add(sp);
  const clip = hero ? 'M' : '';
  add(ring(1.78, 1.52, 1.75), 'thrust', g, sp, { pos: [0, 1.15, 0], clip });
  add(ring(1.78, .2, .24), 'thrust', g, sp, { pos: [0, 2.9, 0], clip });
  for (let k = 0; k < 14; k++) {
    const ka = k * TAU / 14, [cx, cz] = at(ka, 1.4);
    const mg = new THREE.BoxGeometry(.2, 1.3, .52); mg.translate(0, .65, 0);
    add(mg, 'thrust', g, sp, { pos: [cx, 1.3, cz], rotY: -ka, clip });
  }
  add(cyl(.16, .9, 16), 'thrust', g, sp, { pos: [0, 2.9, 0] });
  const propG = new THREE.Group(); sp.add(propG);
  add(cyl(.55, .5, 32), 'thrust', g, propG, { pos: [0, 3.14, 0] });
  const flip = DIR[i] > 0 ? -1 : 1;           // blade shape mirrored for the counter-rotating pair
  const blade = W2S(hull([[-5.6, -.12 * flip, .36], [-2.6, .22 * flip, .74], [0, 0, .55], [2.6, -.22 * flip, .74], [5.6, .12 * flip, .36]], 28));
  add(slab(blade, [], .14, 0), 'thrust', g, propG, { pos: [0, 3.26, 0] });
  spinners.push({ sp, i, arm, propG });
}
const HERO = 0;

// materials
for (const m of parts) {
  const { sys, g, clip } = m.userData;
  m.material = material(g, SYS[sys], clip);
  m.userData.nm = clip ? CUT[clip].nm : nMat;
}
// coil groups share the hero arm's dye front
const COL_T = new THREE.Color(PAL.thrust), COL_ACC = new THREE.Color(PAL.accent), COL_N = new THREE.Color(PAL.neutral);

// soft contact shadow on the ground far below (colour pass only)
const GROUND_Y = -26;
const shadow = (() => {
  const S = 24, ext = 22, c = document.createElement('canvas'); c.width = c.height = ext * 2 * S; const x = c.getContext('2d');
  x.filter = `blur(${2.2 * S}px)`; x.fillStyle = 'rgba(70,60,45,.13)';
  x.translate(ext * S, ext * S);
  x.beginPath(); x.ellipse(0, 0, 11 * S, 11 * S, 0, 0, TAU); x.fill();
  x.lineWidth = 1.4 * S; x.strokeStyle = 'rgba(70,60,45,.13)';
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ext * 2, ext * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.position.set(0, GROUND_Y, 0); m.layers.set(1); scene.add(m); return m;
})();

// ───────── time: speed curve, its integral, the motors
const DT = 1 / 1000, NS = Math.ceil((FULL + 1) / DT) + 2;
function speedAt(t) {
  if (t <= SPEED[0][0]) return SPEED[0][1];
  for (let i = 0; i < SPEED.length - 1; i++) {
    const [ta, va] = SPEED[i], [tb, vb] = SPEED[i + 1];
    if (t < tb) return Math.exp(Math.log(va) + (Math.log(vb) - Math.log(va)) * ss(seg(t, ta, tb)));
  }
  return SPEED[SPEED.length - 1][1];
}
export const HOVER_RPM = 6000, PEAK_RPM = 7400;
const boost = t => ss(seg(t, CUE.react, CUE.react + 1.0)) * (1 - ss(seg(t, 45.0, 46.6)));
export const rpmOf = (i, t) => HOVER_RPM + (i === HERO ? (PEAK_RPM - HOVER_RPM) * boost(t) : 0);
// the "what if" beat: the counter-clockwise pair is shown turning clockwise too
const allCW = t => ss(seg(t, CUE.allCW, CUE.allCW + .45)) * (1 - ss(seg(t, CUE.back, CUE.back + .45)));
const dirOf = (i, t) => DIR[i] > 0 ? 1 - 2 * allCW(t) : -1;
const MT = new Float64Array(NS), ANG = [0, 1, 2, 3].map(() => new Float64Array(NS));
for (let n = 0; n < NS - 1; n++) {
  const t = (n + .5) * DT, s = speedAt(t);
  MT[n + 1] = MT[n] + s * DT;
  for (let i = 0; i < NA; i++) ANG[i][n + 1] = ANG[i][n] + dirOf(i, t) * rpmOf(i, t) / 60 * TAU * s * DT;
}
const tab = (A, t) => { const x = clamp(t / DT, 0, NS - 1.001), i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
export const machineTime = t => tab(MT, t);
// illustrative yaw: with all four turning one way, the body turns the other way; it swings back when the pair returns
const yawAt = t => deg(38) * ss(seg(t, CUE.allCW + .3, CUE.back)) * (1 - ss(seg(t, CUE.back, CUE.back + .7)));
// coil switching: 12N14P → 7 electrical turns per mechanical turn, three phases; the active phase follows the bell
const phaseAt = t => { const e = tab(ANG[HERO], t) * DIR[HERO] * 7 / TAU * 3; return ((Math.floor(e) % 3) + 3) % 3; };

// gust: the far side lifts, the hero motor (the low side) speeds up, the drone levels
function rollAt(t) {
  const up = eo(seg(t, CUE.gust, CUE.gust + 1.1)) * deg(9);
  const down = ss(seg(t, CUE.react + 1.0, CUE.level));
  const over = Math.sin(Math.PI * seg(t, CUE.level, CUE.settled)) * deg(-1.2);
  return up * (1 - down) + over * (t >= CUE.level ? 1 : 0);
}
const TILT_AXIS = new THREE.Vector3(Math.cos(deg(135)), 0, Math.sin(deg(135)));
const TILT_SIGN = (() => { const v = new THREE.Vector3(...[MOTOR[HERO][0], 0, MOTOR[HERO][1]]).applyAxisAngle(TILT_AXIS, .1); return v.y < 0 ? 1 : -1; })();

// ───────── dye origins (drone space)
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ORIG = { conn: V3(4.3, 1.3, 0), pdbIn: V3(3.4, 1.8, 0), gyro: V3(...GYRO) };
for (let i = 0; i < NA; i++) { const [x, z] = at(ARM_A[i], 2.8); ORIG['root' + i] = V3(x, 1.0, z); }
const DYE_R = { battery: 10, pdb: 7, arm0: 15, arm1: 15, arm2: 15, arm3: 15, ctrl: 9 };
for (const d of DYE) dyeU[d.g].O.value.copy(ORIG[d.from]);
for (let k = 0; k < 3; k++) dyeU['coil' + k].O.value.copy(ORIG.root0);

// ───────── camera keys: el, az (deg; camera sits at xz angle 90° − az), d, target, view offset
const K = (t, el, az, d, x, y, z, ox = 0, oy = 0) => ({ t, el, az, d, x, y, z, ox, oy });
const HM = MOTOR[HERO];
const CAMS = [
  [ // A: hover → the cut → the inside → crane to the battery → skim out along the hero arm → push in to the motor
    K(0, 20, 22, 150, 0, 1, 0, 0, -40),
    K(4.6, 23, 40, 140, 0, 1, 0, 0, -20),
    K(6.5, 26, 48, 128, 0, 1.5, 0, 0, 60),
    K(10.6, 30, 54, 118, 0, 1.5, 0, 0, 180),
    K(13.4, 32, 62, 62, .8, 1.6, 0, 0, 150),
    K(16.2, 26, 74, 58, 2.2, 1.4, 2.2, 0, 120),
    K(17.8, 16, 96, 50, 5.2, 1.4, 5.2, 0, 60),
    K(19.6, 15, 108, 52, HM[0] * .85, 1.6, HM[1] * .85, 0, 40),
    K(21.6, 20, 96, 34, HM[0], 1.9, HM[1], 0, 140),
    K(23.4, 16, 84, 23, HM[0], 1.9, HM[1], 0, 120),
    K(27.4, 18, 76, 23, HM[0], 1.9, HM[1], 0, 120),
    K(28.0, 20, 72, 26, HM[0], 1.9, HM[1], 0, 120),
  ],
  [ // B: hard cut to the locked overhead
    K(28.0, 87, 45, 150, 0, 0, 0, 0, -20),
    K(35.5, 87, 45, 146, 0, 0, 0, 0, -20),
  ],
  [ // C: cut to the stack → orbit down → side view for the gust (looking along the tilt axis) → rise away
    K(35.5, 46, 26, 78, .2, 2.8, 0, 0, 200),
    K(38.6, 40, 42, 70, .2, 2.8, 0, 0, 200),
    K(40.9, 34, 50, 80, .2, 2.4, 0, 0, 190),
  ],
  [
    K(40.9, 10, 108, 132, 3.6, 1.5, 3.6, 0, 0),
    K(48.6, 10, 104, 126, 3.6, 1.5, 3.6, 0, 0),
    K(52.0, 46, 100, 300, 0, -6, 0, 0, 40),
    K(FULL, 66, 92, 420, 0, -12, 0, 0, 20),
  ],
];
const CUTS = [28.0, 35.5, 40.9];
const CAMKEYS = ['el', 'az', 'd', 'x', 'y', 'z', 'ox', 'oy'];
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
  camera.position.set(c.x + c.d * Math.cos(el) * Math.sin(az), c.y + c.d * Math.sin(el), c.z + c.d * Math.cos(el) * Math.cos(az));
  camera.up.set(0, 1, 0);
  if (c.el > 80) camera.up.set(-Math.sin(az), 0, -Math.cos(az));
  camera.lookAt(c.x, c.y, c.z);
  camera.setViewOffset(W, H, c.ox, c.oy, W, H);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lightView.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse);
}
const _v = new THREE.Vector3();
const scrL = (x, y, z) => { _v.set(x, y, z); root.localToWorld(_v); _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };   // drone space → screen
const scrW = (x, y, z) => { _v.set(x, y, z).project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };

const post = makeOutline(renderer, scene, camera, W * PR, H * PR, PAL, parts);
const durs = await fetch('voice/en/dur.json').then(r => r.json());
const SUBS = VO.map((v, i) => {
  const end = v.t + durs[v.id], nxt = VO[i + 1] ? VO[i + 1].t - .15 : FULL;
  return { id: v.id, t0: v.t, t1: Math.min(nxt, Math.max(v.t + 1.8, end + .6)), en: v.en, vEnd: end };
});
const STATE = {};
const ov = makeOverlay({ PAL, scrL, scrW, CUE, SUBS, STATE, MOTOR, ARM_A, DIR, HERO, GYRO, W, H });

// ───────── one frame
function renderFull(t) {
  camAt(t);
  // hover bob (machine time) + yaw + gust tilt
  const mt = machineTime(t);
  world.position.y = .25 * Math.sin(TAU * mt / .4);
  const yaw = yawAt(t), roll = rollAt(t) * TILT_SIGN;
  world.quaternion.setFromAxisAngle(TILT_AXIS, roll).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  world.updateMatrixWorld(true);
  invRoot.value.copy(root.matrixWorld).invert();
  shadow.material.opacity = clamp((camera.position.distanceTo(world.position) - 120) / 70) * .8;
  // props and bells
  for (const s of spinners) s.sp.rotation.y = tab(ANG[s.i], t);
  // the hero prop lifts off while its motor is open (explode), and drops back before the cut closes
  spinners[HERO].propG.position.y = 9 * ss(seg(t, CUE.bellCut - .4, CUE.bellCut + .5)) * (1 - ss(seg(t, CUE.bellClose - .6, CUE.bellClose + .2)));
  // dye
  for (const d of DYE) {
    const u = dyeU[d.g], k = seg(t, d.t0, d.t0 + d.dur);
    const prog = d.g === 'arm0' ? k : eo(k);
    u.R.value = t < d.t0 ? -1 : (k >= 1 ? 1e3 : DYE_R[d.g] * prog + .05);
  }
  // coils: they dye with the hero arm, then the active phase lights in the accent while the motor is open
  const open = ss(seg(t, CUE.coils - .4, CUE.coils)) * (1 - ss(seg(t, CUE.bellClose - .3, CUE.bellClose)));
  const ph = phaseAt(t);
  for (let k = 0; k < 3; k++) {
    const u = dyeU['coil' + k]; u.R.value = dyeU.arm0.R.value;
    u.colB.value.copy(COL_T).lerp(COL_ACC, k === ph ? open : 0);
  }
  // the low-side motor in the accent during the gust
  const acc = ss(seg(t, CUE.react - .2, CUE.react + .2)) * (1 - ss(seg(t, CUE.level + .4, CUE.level + 1.0)));
  dyeU.arm0.colB.value.copy(COL_T).lerp(COL_ACC, acc);
  // cuts
  setWedge(CUT.S, [0, 0], deg(10), deg(150) * ss(seg(t, CUE.cut, CUE.cut + 1.5)));
  setWedge(CUT.M, HM, deg(90 - 84 + 0), deg(170) * ss(seg(t, CUE.bellCut, CUE.bellCut + .7)) * (1 - ss(seg(t, CUE.bellClose, CUE.bellClose + .5))));
  placeCut(CUT.S, root.matrixWorld); placeCut(CUT.M, root.matrixWorld);
  post.render();
  const cp = camera.position, camA = Math.atan2(cp.z - HM[1], cp.x - HM[0]);
  ov.update(t, { camA, mt, yaw, roll, rpm: i => rpmOf(i, t), dir: i => dirOf(i, t), allCW: allCW(t), speed: speedAt(t), phase: ph, open, acc });
}

window.DUR = TO - FROM;
window.render = t => renderFull(t + FROM);
window.TEXTS = t => { renderFull(t + FROM); return ov.texts(t + FROM); };

// sound and cue events
{
  const ev = [];
  const A = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  A(CUE.cut, 'cut', { which: 'shell' }); A(CUE.bellCut, 'cut', { which: 'bell' });
  for (const d of DYE) A(d.t0, 'dye', { g: d.g });
  for (const l of ov.cues) A(l.t, 'label', { id: l.id });
  // coil switches while the motor is open
  let last = phaseAt(CUE.coils);
  for (let t = CUE.coils; t < CUE.bellClose; t += .002) { const p = phaseAt(t); if (p !== last) { last = p; A(t, 'coil', { k: p }); } }
  A(CUE.allCW, 'wrong'); A(CUE.back, 'fix'); A(CUE.hush, 'hush'); A(CUE.gust, 'gust'); A(CUE.react, 'react'); A(CUE.level, 'level');
  A(CUE.three, 'three'); A(CUE.over, 'overcut'); A(35.5, 'stackcut'); A(40.9, 'sidecut'); A(CUE.credit, 'credit');
  // motor hum: per-second rpm × speed (sampled) for the score's hum layer
  const v = []; for (let t = 0; t < FULL; t += .02) v.push(+(rpmOf(HERO, t) * speedAt(t)).toFixed(2));
  ev.push({ t: 0, type: 'curve', name: 'hum', dt: .02, v });
  for (const s of SUBS) ev.push({ t: s.t0, type: 'sub', id: s.id, t1: +s.t1.toFixed(3), vEnd: +s.vEnd.toFixed(3), en: s.en });
  for (const v0 of VO) A(v0.t, 'vo', { id: v0.id });
  ev.sort((a, b) => a.t - b.t);
  window.EV = ev.filter(e => e.type === 'curve' || (e.t >= FROM && e.t < TO)).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4) }));
}
document.fonts.ready.then(() => { window.READY = true; });
