// Jelly Beds: a "levels" line-up in the Glass Product Render style. Vertical 1080×1920.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, eio, eo, ei, ss, lerp } from '/core/lib.js';
import { DUR, SHOTS, shotAt, T, TITLES, SFX, VO } from './story.js';
import { makeStudio } from './studio.js';
import { makeBed, deform, field, BED, TOP, CHROME, jellyMat } from './jelly.js';

const W = innerWidth, H = innerHeight;
const QS = new URLSearchParams(location.search), SS = +(QS.get('ssaa') || 1);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#000');
const camera = new THREE.PerspectiveCamera(38, W / H, 1, 4000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS, ao: false });
post.bloom.strength = .22; post.bloom.threshold = 1.1; post.bloom.radius = .4;
post.vig.uniforms.amt.value = .3; post.vig.uniforms.contrast.value = .12; post.vig.uniforms.sat.value = 1.05;
const studio = makeStudio(renderer, scene);

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RAINBOW = ['#ff2d4b', '#ff7a1a', '#ffd21f', '#3ddc5a', '#1fb8ff', '#3d5bff', '#a24dff'];
const beds = {
  straw: makeBed('#ff1f45'),
  mango: makeBed('#ff8a00'),
  mint: makeBed('#36d6ff'),
  rainbow: makeBed('#ffffff', RAINBOW),
};
Object.values(beds).forEach(b => scene.add(b.root));
const ball = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), CHROME); scene.add(ball);
const blobM = jellyMat('#ff2d6f', { thickness: 5, attenuationDistance: 6 });
const blob = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 20), blobM); scene.add(blob);
const puddle = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 12), blobM); scene.add(puddle);

// —— the one world → screen function (titles and numbers follow it) ——
function toScreen(p) { const v = p.clone().project(camera); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H, v.z]; }

const orbit = (look, az, el, d) => look.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
const pulse = (t, at, span = .6) => (t >= at && t - at < span) ? Math.exp(-(t - at) / (span * .3)) : 0;

let lineupPts = [];
function frame(t) {
  const [t0, t1, name, accentHex] = shotAt(t), u = seg(t, t0, t1), accent = new THREE.Color(accentHex);
  const envO = { left: 1, right: 1, top: 1, front: .6, back: 1, key: 0 };
  let sweep = null, bg = .35, focus = null, aper = 160, aura = 0, fov = 38;
  let pos, look;
  const caus = [], waves = [];

  // reset
  for (const b of Object.values(beds)) { b.root.visible = false; b.root.position.set(0, 0, 0); b.root.rotation.set(0, 0, 0); b.glowM.color.copy(b.col).multiplyScalar(.9); }
  for (const s of beds.rainbow.slabs) { s.position.set(0, s.userData.y0, 0); s.rotation.set(0, 0, 0); }
  ball.visible = false; blob.visible = false; puddle.visible = false;
  const show = (k, at = V(0, 0, 0), rotY = 0) => { const b = beds[k]; b.root.visible = true; b.root.position.copy(at); b.root.rotation.y = rotY; return b; };
  const mat = beds.mint.slabs[0].material; mat.roughness = .03; mat.transmission = 1; mat.color.set(beds.mint.col).lerp(new THREE.Color('#fff'), .55);

  switch (name) {
    case 'hook': {   // contour before content: black, one sweep draws the bed, the base glows on
      const b = show('straw'), amb = ss(seg(t, .8, 2.8));
      Object.assign(envO, { left: .08 + .7 * amb, right: .08 + .7 * amb, top: .05 + .5 * amb, front: 0, back: .15 + .6 * amb });
      const s = seg(t, ...T.sweep); if (s > 0 && s < 1) sweep = { x: lerp(-1, 1, s), I: 7 * Math.sin(s * Math.PI) };
      b.glowM.color.copy(b.col).multiplyScalar(.9 * ss(seg(t, T.glowOn, T.glowOn + 1.2)));
      deform(b.slabs[0], field(t, [], [], .18));
      look = V(0, 13, 0); pos = orbit(look, lerp(1.12, 1.3, eio(u)), .36, lerp(250, 212, eio(u))); bg = .2 * amb; focus = V(0, 16, 10);
      break;
    }
    case 'straw': {   // Level 1: a chrome ball falls on the downbeat and sinks deep
      const b = show('straw');
      const df = seg(t, T.drop, T.impact), dt = t - T.impact;
      const sink = dt > 0 ? 7.5 * (1 - Math.exp(-dt * 4) * Math.cos(dt * 13)) : 0;
      ball.visible = t >= T.drop - .05; ball.position.set(4, dt < 0 ? lerp(95, TOP + 7, ei(df)) : TOP + 7 - sink, 2);
      ball.rotation.set(t * .7, t * .4, 0);
      const ev = [{ x: 4, z: 2, t: T.impact, A: 5, s: 10, tau: 1.2 }];
      const dents = dt > 0 ? [{ x: 4, z: 2, depth: sink * .8, s: 10 }] : [];
      deform(b.slabs[0], field(t, ev, dents, .16));
      const az = lerp(1.15, 1.6, eio(u));
      look = V(0, 13, 0); pos = orbit(look, az, .42, 190);
      const sh = pulse(t, T.impact, .12); pos.y += sh * 1.6 * Math.sin(t * 160); // two frames of micro-shake
      focus = V(4, TOP, 2); aper = 170;
      if (dt > 0) waves.push([4, 2, dt * 55, 1.4 * Math.exp(-dt / 1.1)]);
      caus.push([0, 10, 48, .35 + 1.2 * pulse(t, T.impact, 1.4)]);
      aura = .5 * pulse(t, T.impact, 1.2);
      b.glowM.color.copy(b.col).multiplyScalar(.9 + 1.6 * pulse(t, T.impact, .8));
      break;
    }
    case 'mango': {   // Level 2: rocks side to side like someone turning over
      const b = show('mango');
      const ev = T.rocks.map((rt, i) => ({ x: lerp(-14, 14, i / 3), z: (i % 2 ? 1 : -1) * 15, t: rt, A: 3.6, s: 13, tau: 1 }));
      const roll = T.rocks.reduce((a, rt, i) => a + (t > rt ? (i % 2 ? 1 : -1) * .035 * Math.exp(-(t - rt) * 2.2) * Math.sin((t - rt) * 9) : 0), 0);
      b.slabs[0].rotation.x = roll;
      deform(b.slabs[0], field(t, ev, [], .2));
      look = V(0, 16, 0); const az = lerp(1.78, 1.45, eio(u));
      pos = orbit(look, az, lerp(.2, .27, eio(u)), 165); fov = 40; focus = V(0, TOP - 2, 8); aper = 240;
      for (const rt of T.rocks) if (t > rt) waves.push([0, (T.rocks.indexOf(rt) % 2 ? 1 : -1) * 18, (t - rt) * 45, Math.exp(-(t - rt) / .8)]);
      caus.push([0, 0, 48, .5 + T.rocks.reduce((a, rt) => a + .6 * pulse(t, rt, .9), 0)]);
      break;
    }
    case 'mint': {   // Level 3: top-down macro → 3/4, the frost lifts off
      const b = show('mint'), f = ss(seg(t, ...T.frost));
      mat.roughness = lerp(.42, .03, f); mat.transmission = lerp(.82, 1, f); mat.color.set(b.col).lerp(new THREE.Color('#ffffff'), lerp(.75, .55, f));
      deform(b.slabs[0], field(t, [], [], .12));
      look = V(-9, 12, 0); const c = eio(u);
      pos = V(1, 250, 0).lerp(V(200, 150, 70), c); fov = lerp(35, 38, c); focus = V(0, TOP, 0); aper = 120;
      Object.assign(envO, { top: 1.3, front: .4 });
      for (const rt of T.rings3) if (t > rt) waves.push([0, 0, (t - rt) * 40, 1.6 * Math.exp(-(t - rt) / 1.4)]);
      caus.push([0, 0, 50, .3 + .9 * f]);
      b.glowM.color.copy(b.col).multiplyScalar(lerp(.5, 1.0, f));
      break;
    }
    case 'rainbow': {   // Level 4, the signature: seven layers float apart and snap shut on the downbeat
      const b = show('rainbow');
      const A0 = -.25, axis = V(.0, 1, 0).add(V(Math.sin(A0 + .8), 0, Math.cos(A0 + .8)).multiplyScalar(.35)).normalize();
      const apart = eo(seg(t, ...T.apart)), snapU = seg(t, T.snap - .32, T.snap), e = t < T.snap ? apart * (1 - ei(snapU)) : 0;
      b.slabs.forEach((s, i) => {
        const k = i - 3, off = (i + 1) * 9 * e;
        s.position.copy(V(0, s.userData.y0, 0).addScaledVector(axis, off));
        s.position.y += Math.sin(t * 1.3 + i) * .6 * e;
        s.rotation.set(k * .03 * e, k * .12 * e + t * .05 * e, -k * .02 * e);
        const imp = t > T.snap ? [{ x: 0, z: 0, t: T.snap, A: 1.2, s: 22, tau: .7 }] : [];
        deform(s, field(t, imp, [], .05 + .1 * e));
      });
      const az = lerp(1.1, 1.7, eio(u));
      look = V(0, 18 + 26 * e, 0); pos = orbit(look, az, lerp(.32, .26, u), 285); fov = 40; focus = V(0, 30, 0); aper = 60;
      Object.assign(envO, { left: 1.3, right: 1.3, top: 1.4, key: .8 });
      aura = 1.2 * pulse(t, T.snap, 1.2); bg = .6;
      if (t > T.snap) waves.push([0, 0, (t - T.snap) * 60, 2 * Math.exp(-(t - T.snap) / 1.2)]);
      caus.push([0, 0, 52, .4 + 1.8 * pulse(t, T.snap, 1.5)]);
      b.glowM.color.set('#ffffff').multiplyScalar(.35 + 1.2 * pulse(t, T.snap, .8));
      break;
    }
    case 'mess': {   // the turn: a blob drips off the edge and splats on the floor
      const b = show('rainbow');
      b.slabs.forEach(s => deform(s, field(t, [], [], .08)));
      const ex = BED.L / 2 + 1, ey = TOP - 2, ez = 6;
      const st = seg(t, T.dripStart, T.dripFall), fl = seg(t, T.dripFall, T.splat);
      if (t < T.splat) {
        blob.visible = t > T.dripStart - .2;
        const r = .55 + .45 * ss(st);
        blob.scale.set(r, r * (1 + 1.4 * ss(st)) * (1 - .3 * fl), r);
        blob.position.set(ex + 1.5 + 1.2 * ss(st), lerp(ey - 2 - 4 * ss(st), 1.5, ei(fl)), ez);
      }
      if (t >= T.splat) {
        const sp = eo(seg(t, T.splat, T.splat + .35)), wob = Math.exp(-(t - T.splat) * 4) * Math.sin((t - T.splat) * 24);
        puddle.visible = true; puddle.scale.set(2.5 + 6 * sp + wob * .6, .9 * (1 - .4 * sp) + .2, 2.5 + 5 * sp - wob * .5);
        puddle.position.set(ex + 4, .35, ez);
        waves.push([ex + 4, ez, (t - T.splat) * 35, 1.4 * Math.exp(-(t - T.splat) / 1)]);
      }
      const tilt = ss(seg(t, T.dripFall - .2, T.splat + .3));
      look = V(ex, lerp(ey - 2, 4, tilt), ez); pos = V(ex + 95, lerp(38, 26, tilt), ez + 34).lerp(V(ex + 80, 24, ez + 28), eio(u)); fov = 36;
      focus = t < T.splat ? blob.position.clone() : V(ex + 4, 0, ez); aper = 260;
      envO.left = envO.right = .8;
      b.glowM.color.set('#ffffff').multiplyScalar(.35);
      caus.push([ex + 4, ez, 18, t > T.splat ? .8 * pulse(t, T.splat, 1.5) : 0]);
      break;
    }
    case 'lineup': {   // all four, top-down, numbers beside them; slow pull-back
      const ks = ['straw', 'mango', 'mint', 'rainbow'];
      lineupPts = [];
      ks.forEach((k, i) => {
        const at = V(8, 0, -108 + i * 72), b = show(k, at);
        b.slabs.forEach(s => deform(s, field(t + i, [{ x: 0, z: 0, t: T.nums[i], A: 2.2, s: 12, tau: .8 }], [], .14)));
        if (k === 'rainbow') b.glowM.color.set('#fff').multiplyScalar(.5);
        lineupPts.push(V(-36, TOP, -108 + i * 72));
        caus.push([8, -108 + i * 72, 40, .25 + .9 * pulse(t, T.nums[i], 1)]);
      });
      const c = eio(u);
      look = V(0, 0, 70); pos = V(0, 560, 240).lerp(V(0, 610, 265), c); fov = 40; focus = V(0, TOP, 0); aper = 20;
      Object.assign(envO, { top: 1.5, front: .8 });
      bg = .45;
      break;
    }
  }

  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix();
  camera.position.copy(pos); camera.lookAt(look);
  const az = Math.atan2(pos.x - look.x, pos.z - look.z);
  if (sweep) sweep.az = az + Math.PI;
  studio.updateEnv(Object.assign(envO, { sweep: sweep || { I: 0 }, aura: { I: aura, col: accent } }));
  scene.backgroundIntensity = bg; studio.U.uBgI.value = bg;
  const U = studio.U; U.uTime.value = t * .6; U.uSpot.value = .03;
  U.uA.value.copy(accent); U.uB.value.copy(accent).lerp(new THREE.Color('#ffffff'), .35);
  for (let k = 0; k < 3; k++) { const c = caus[k]; U.uC.value[k].set(c ? c[0] : 0, c ? c[1] : 0, c ? c[2] : 0, c ? c[3] : 0); }
  for (let k = 0; k < 12; k++) { const w = waves[k]; U.uWave.value[k].set(w ? w[0] : 0, w ? w[1] : 0, w ? w[2] : 0, w ? w[3] : 0); }
  post.dof.focus = focus ? camera.position.distanceTo(focus) : 200; post.dof.aper = aper; post.dof.maxCoc = 10;
  return name;
}

// —— 2D overlay: level titles with a glint, line-up numbers ——
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const g = ov.getContext('2d');
let texts = [];
function overlay(t, name) {
  g.clearRect(0, 0, W, H); texts = [];
  const ti = TITLES.find(x => t >= x.t0 && t < x.t1);
  if (ti) {
    const a = ss(seg(t, ti.t0 + .1, ti.t0 + .6)) * (1 - ss(seg(t, ti.t1 - .35, ti.t1)));
    const y = H * .17;
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '200 132px "Inter Tight"'; g.letterSpacing = '26px';
    const gx = lerp(-W * .3, W * 1.3, seg(t, ti.t0 + .2, ti.t0 + 1.6));   // the glint travels with the sweep
    const gr = g.createLinearGradient(gx - 160, y - 120, gx + 160, y + 20);
    gr.addColorStop(0, '#e9edf2'); gr.addColorStop(.45, '#e9edf2'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.55, '#e9edf2'); gr.addColorStop(1, '#e9edf2');
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24;
    g.fillStyle = gr; g.fillText(ti.big, W / 2 + 13, y);
    g.shadowBlur = 0;
    const acc = SHOTS.find(s => s[0] === ti.t0)[3];
    g.font = '500 30px "Inter Tight"'; g.letterSpacing = '12px'; g.fillStyle = acc; g.fillText(ti.small, W / 2 + 6, y + 62);
    g.fillStyle = acc; g.globalAlpha = a * .9; g.fillRect(W / 2 - 60, y + 92, 120, 3);
    g.restore();
    texts.push({ id: 'title', text: ti.big + ' ' + ti.small, x0: 80, y0: y - 120, x1: W - 80, y1: y + 100 });
  }
  if (name === 'lineup') {
    lineupPts.forEach((p, i) => {
      const a = ss(seg(t, T.nums[i], T.nums[i] + .3)); if (a <= 0) return;
      const [x, y] = toScreen(p);
      g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '200 120px "Inter Tight"'; g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 20;
      g.fillText(String(i + 1), x - 70, y);
      g.restore();
      texts.push({ id: 'n' + i, text: String(i + 1), x0: x - 130, y0: y - 70, x1: x - 10, y1: y + 70 });
    });
  }
}

// ?t0=&t1= renders only that stretch (to re-render one shot)
const OFF = +(QS.get('t0') || 0), END = QS.get('t1') ? +QS.get('t1') : DUR;
window.render = tt => {
  const t = tt + OFF;
  const name = frame(t);
  scene.updateMatrixWorld(); camera.updateMatrixWorld();
  studio.reflect(camera);
  post.composer.render();
  overlay(t, name);
};
window.TEXTS = t => { window.render(t); return texts; };
window.DUR = END - OFF;
window.EV = [...SFX, ...VO.map(v => ({ t: v.t, type: 'vo', id: v.id }))];
document.fonts.load('200 100px "Inter Tight"').then(() => document.fonts.load('500 30px "Inter Tight"')).then(() => { window.render(0); window.READY = true; });
