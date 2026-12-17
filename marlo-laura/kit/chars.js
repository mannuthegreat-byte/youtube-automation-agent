// Marlo & Laura: the two series characters, defined once here so they look the same in every episode.
//   Marlo: big round head, warm light-brown skin, a messy dark-brown tuft, thick brows, round nose; orange hoodie with a hood
//          and drawstrings, blue jeans, white sneakers with red soles. The confident one with the odd plan.
//   Laura: deeper brown skin, dark hair in a high bun with side strands; teal work jacket under a lime hi-vis vest with silver
//          stripes, charcoal trousers, brown boots; a yellow hard hat when she is on a site. The one who knows why.
// Rig: root (on the ground, faces +z) → hips → spine → neck → head; shoulders → elbows → hands; hips → knees → feet.
// Animation: a track of keys {t, x, z, face, pose, expr, look, hat, prop} per character, blended, with a walk cycle when moving.
import * as THREE from 'three';
import { toon, clamp, seg, ss, eio, lerp, deg } from './toon.js';

export const LOOK = {
  marlo: { skin: '#E9B78E', skinD: '#D69C72', hair: '#4A2E1F', top: '#F07F33', topD: '#C9652A', legs: '#3E5F98', shoe: '#F4F1EA', sole: '#D8443A', brow: '#3A2419' },
  laura: { skin: '#B97A52', skinD: '#A36844', hair: '#2B1C17', top: '#2C8C8A', topD: '#226F6D', vest: '#C9EA3A', stripe: '#D9DEE3', legs: '#3B3F4A', shoe: '#7A4B2C', sole: '#3A2A20', brow: '#24160F', hat: '#F2C230' },
};

const cap = (r, len, seg = 10) => { const g = new THREE.CapsuleGeometry(r, len, 4, seg); g.translate(0, -len / 2, 0); return g; };   // hangs down from the joint
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const SKIN = new Set(Object.values(LOOK).flatMap(l => [l.skin, l.skinD]));
const M = (geo, hex, p = [0, 0, 0], s = null) => { const m = new THREE.Mesh(geo, toon(hex, SKIN.has(hex) ? { soft: 1 } : {})); m.position.set(...p); if (s) m.scale.set(...s); return m; };
const G = (p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); return g; };

// ── poses (semantic angles in radians; + is forward / outward / bent). Missing values come from idle.
export const POSES = {
  idle:    { lean: .02, armFwdL: .08, armFwdR: .08, armOutL: .12, armOutR: .12, elbowL: .25, elbowR: .25 },
  handsHips: { armOutL: .7, armOutR: .7, armFwdL: -.3, armFwdR: -.3, elbowL: 1.9, elbowR: 1.9, twistL: -.6, twistR: -.6 },
  point:   { armFwdR: 1.45, armOutR: .1, elbowR: .1, armFwdL: .05, armOutL: .14, elbowL: .3, lean: .04 },
  pointUp: { armFwdR: 2.7, armOutR: .15, elbowR: .2, headPitch: -.12 },
  shrug:   { armOutL: .55, armOutR: .55, armFwdL: .35, armFwdR: .35, elbowL: 1.6, elbowR: 1.6, twistL: 1.2, twistR: 1.2, headTilt: .14, shoulder: .06 },
  panic:   { armOutL: 1.0, armOutR: 1.0, armFwdL: 2.2, armFwdR: 2.2, elbowL: .5, elbowR: .5, lean: -.08 },
  crouch:  { crouch: .42, lean: .5, thighL: 1.5, thighR: 1.5, kneeL: 2.3, kneeR: 2.3, armFwdL: .9, armFwdR: .9, elbowL: .6, elbowR: .6, headPitch: .35 },
  crouchReach: { crouch: .42, lean: .55, thighL: 1.5, thighR: 1.5, kneeL: 2.3, kneeR: 2.3, armFwdR: 1.25, elbowR: .05, armOutR: .05, armFwdL: .8, elbowL: .8, headPitch: .4 },
  sit:     { crouch: .56, lean: -.05, thighL: 1.45, thighR: 1.35, kneeL: .25, kneeR: .5, armFwdL: -.4, armFwdR: -.4, armOutL: .35, armOutR: .35, elbowL: .2, elbowR: .2 },
  hold:    { armFwdL: .55, armFwdR: .55, elbowL: 1.2, elbowR: 1.2, armOutL: .02, armOutR: .02, twistL: .3, twistR: .3 },
  pour:    { armFwdL: 1.1, armFwdR: 1.3, elbowL: .5, elbowR: .4, armOutL: -.05, armOutR: -.05, lean: .25, headPitch: .4 },
  clipboard: { armFwdL: .75, elbowL: 1.5, armOutL: .05, twistL: .8, armFwdR: .5, elbowR: 1.3, armOutR: .05, twistR: .4, headPitch: .15 },
  facepalm: { armFwdR: 1.0, armOutR: .1, elbowR: 2.35, twistR: .2, headPitch: .25, headTilt: -.1, armFwdL: .1 },
  crossed: { armFwdL: .55, armFwdR: .55, elbowL: 1.95, elbowR: 1.95, armOutL: .02, armOutR: .02, twistL: .9, twistR: .9 },
  thumbsUp: { armFwdR: .9, armOutR: .25, elbowR: 1.7, twistR: .2, headTilt: .1 },
  hammer:  { armFwdL: .65, armFwdR: .65, elbowL: .9, elbowR: .9, armOutL: .02, armOutR: .02, lean: .18, headPitch: .3 },
  crawl:   { crouch: .5, lean: 1.2, thighL: .1, thighR: .1, kneeL: 1.55, kneeR: 1.55, armFwdL: 1.15, armFwdR: 1.15, elbowL: .15, elbowR: .15, armOutL: .12, armOutR: .12, headPitch: -1.0 },
  seated:  { crouch: .52, lean: -.05, thighL: 1.5, thighR: 1.5, kneeL: 1.5, kneeR: 1.5, armFwdL: .9, armFwdR: .9, elbowL: .5, elbowR: .5, armOutL: .1, armOutR: .1 },
  cough:   { armFwdR: 1.1, armOutR: .05, elbowR: 2.2, twistR: .3, lean: .25, headPitch: .2, armFwdL: .3, elbowL: .5 },
  phone:   { armFwdR: .4, armOutR: .45, elbowR: 2.5, twistR: -.4, headTilt: -.15, armFwdL: .1 },
  air:     { crouch: -.05, armOutL: 1.3, armOutR: 1.3, armFwdL: 1.3, armFwdR: 1.3, elbowL: .3, elbowR: .3, thighL: .6, thighR: .2, kneeL: 1.0, kneeR: .6, lean: -.15 },
};
const DEF = { crouch: 0, lean: 0, shoulder: 0, headYaw: 0, headPitch: 0, headTilt: 0, armFwdL: 0, armFwdR: 0, armOutL: .1, armOutR: .1, elbowL: .2, elbowR: .2, twistL: 0, twistR: 0, thighL: 0, thighR: 0, kneeL: 0, kneeR: 0 };
const full = name => ({ ...DEF, ...POSES.idle, ...(POSES[name] || {}) });

// ── expressions: brow angle (+ = inner ends down, cross) and lift, eye open, mouth shape
export const EXPR = {
  neutral:  { brow: 0, browUp: 0, eye: 1, mouth: 'flat', mw: 1, mo: 0 },
  happy:    { brow: -.15, browUp: .02, eye: .9, mouth: 'smile', mw: 1.1, mo: 0 },
  grin:     { brow: -.2, browUp: .03, eye: .75, mouth: 'grin', mw: 1.2, mo: .5 },
  smug:     { brow: .28, browUp: 0, eye: .62, mouth: 'smile', mw: .9, mo: 0, browSkew: .4 },
  worried:  { brow: -.5, browUp: .03, eye: 1.05, mouth: 'frown', mw: .8, mo: 0 },
  shocked:  { brow: -.3, browUp: .07, eye: 1.3, mouth: 'open', mw: .8, mo: 1 },
  annoyed:  { brow: .45, browUp: -.02, eye: .6, mouth: 'flat', mw: .9, mo: 0 },
  dazed:    { brow: -.35, browUp: .02, eye: .5, mouth: 'wavy', mw: 1, mo: 0 },
  curious:  { brow: -.25, browUp: .05, eye: 1.1, mouth: 'o', mw: .6, mo: .4, browSkew: -.4 },
};

export function makeChar(who) {
  const L = LOOK[who], isM = who === 'marlo';
  const HIP = .65, root = G(), hips = G([0, HIP, 0]); root.add(hips);
  hips.add(M(sph(.17, 18, 12), L.legs, [0, .02, 0], [1.15, .7, .9]));
  const spine = G([0, .06, 0]); hips.add(spine);
  // torso
  const torso = M(new THREE.CapsuleGeometry(.19, .26, 6, 16), L.top, [0, .22, 0], [1.08, 1, .82]); spine.add(torso);
  if (isM) {
    spine.add(M(new THREE.TorusGeometry(.12, .055, 10, 20), L.topD, [0, .4, -.1], [1.1, .8, 1]));          // hood, folded at the back
    for (const x of [-.05, .05]) spine.add(M(new THREE.CylinderGeometry(.008, .008, .14, 6), '#F4F1EA', [x, .3, .16]));   // drawstrings
    spine.add(M(new THREE.BoxGeometry(.2, .1, .04), L.topD, [0, .1, .16]));                                // front pocket
  } else {
    const vest = M(new THREE.CapsuleGeometry(.2, .2, 6, 16), L.vest, [0, .24, 0], [1.1, .92, .86]); spine.add(vest);
    for (const y of [.14, .27]) spine.add(M(new THREE.TorusGeometry(.205, .018, 6, 28), L.stripe, [0, y, 0], [1.1, 1, .86]).rotateX(Math.PI / 2));
    spine.add(M(new THREE.BoxGeometry(.06, .3, .05), L.top, [0, .26, .17]));                               // jacket front showing
  }
  const neck = G([0, .44, 0]); spine.add(neck);
  neck.add(M(new THREE.CylinderGeometry(.06, .07, .1, 10), L.skin, [0, .02, 0]));
  const head = G([0, .3, 0]); neck.add(head);
  head.add(M(sph(.27, 28, 20), L.skin, [0, 0, 0], [1, 1.04, .98]));
  for (const x of [-.265, .265]) head.add(M(sph(.055, 12, 10), L.skin, [x, -.02, 0], [.6, 1, 1]));     // ears
  head.add(M(sph(isM ? .05 : .04, 14, 10), L.skinD, [0, -.03, .265], [1, .9, .9]));                     // nose
  // eyes: white + pupil; blink scales the eye group
  const eyes = [], pupils = [];
  for (const sx of [-1, 1]) {
    const e = G([sx * .1, .05, .215]); head.add(e);
    e.add(M(sph(.085, 20, 16), '#FFFFFF', [0, 0, 0], [.82, 1.12, .5]));
    const p = M(sph(.042, 14, 10), '#1C1512', [0, -.008, .036], [1, 1.12, .5]); e.add(p);
    e.rotation.y = sx * .36; eyes.push(e); pupils.push(p);
  }
  const brows = [];
  for (const sx of [-1, 1]) {
    const b = G([sx * .1, .185, .228]); head.add(b);
    const bm = M(new THREE.CapsuleGeometry(isM ? .022 : .016, isM ? .085 : .075, 4, 8), L.brow); bm.rotation.z = Math.PI / 2; b.add(bm);
    b.rotation.y = sx * .36; brows.push(b);
  }
  // mouths (one shown at a time)
  const mouth = G([0, -.125, .232]); head.add(mouth); mouth.rotation.x = -.15;
  const arc = (a, flip) => { const g = new THREE.TorusGeometry(.085, .018, 6, 20, a); g.rotateZ(flip ? (Math.PI - a) / 2 : Math.PI + (Math.PI - a) / 2); return g; };
  const MO = {
    smile: M(arc(2.0, false), '#4A1F1A', [0, .045, 0]), frown: M(arc(1.9, true), '#4A1F1A', [0, -.05, 0]),
    flat: M(new THREE.CapsuleGeometry(.012, .07, 4, 6), '#4A1F1A'), open: M(sph(.05, 14, 10), '#4A1F1A', [0, -.01, 0], [1, 1.2, .35]),
    o: M(new THREE.TorusGeometry(.03, .012, 6, 16), '#4A1F1A'),
    grin: (() => { const g = G(); g.add(M(new THREE.CircleGeometry(.075, 20, Math.PI, Math.PI), '#FFFFFF')); g.add(M(arc(2.2, false), '#4A1F1A', [0, .045, .002])); return g; })(),
    wavy: (() => { const g = G(); for (let i = 0; i < 3; i++) { const m = M(new THREE.TorusGeometry(.022, .011, 6, 10, Math.PI), '#4A1F1A', [-.044 + i * .044, 0, 0]); if (i % 2) m.rotation.z = Math.PI; g.add(m); } return g; })(),
  };
  MO.flat.rotation.z = Math.PI / 2;
  for (const m of Object.values(MO)) mouth.add(m);
  // hair
  const hair = G(); head.add(hair);
  if (isM) {
    hair.add(M(new THREE.SphereGeometry(.282, 26, 16, 0, Math.PI * 2, 0, Math.PI * .4), L.hair, [0, .015, -.012]));
    for (const [x, y, z, r, rx, rz] of [[-.12, .25, .06, .07, .5, .6], [0, .29, .08, .08, .6, 0], [.12, .26, .05, .07, .5, -.6], [.06, .27, -.1, .075, -.4, -.3], [-.09, .26, -.1, .07, -.4, .4], [.03, .2, .19, .06, 1.3, -.2]]) {
      const c = M(new THREE.ConeGeometry(r, .17, 8), L.hair, [x, y, z]); c.rotation.set(rx, 0, rz); hair.add(c);
    }
    for (const x of [-.24, .24]) hair.add(M(sph(.06, 10, 8), L.hair, [x, .1, -.02], [.6, 1.1, 1.1]));
  } else {
    hair.add(M(new THREE.SphereGeometry(.285, 26, 18, 0, Math.PI * 2, 0, Math.PI * .42), L.hair, [0, .02, -.02]));
    hair.add(M(new THREE.SphereGeometry(.285, 26, 18, Math.PI * .75, Math.PI * 1.5, 0, Math.PI * .62), L.hair, [0, .0, -.03]));
    hair.add(M(sph(.11, 16, 12), L.hair, [0, .3, -.1]));                                                    // bun
    for (const sx of [-1, 1]) { const s = M(new THREE.CapsuleGeometry(.03, .16, 4, 8), L.hair, [sx * .235, -.06, .1]); s.rotation.z = sx * .12; hair.add(s); }
    hair.add(M(new THREE.SphereGeometry(.2, 18, 10, Math.PI * .1, Math.PI * .8, 0, Math.PI * .22), L.hair, [0, .17, .085], [1.25, 1, 1.0]));   // fringe
  }
  // hard hat (Laura's; hidden unless a key sets hat)
  const hat = G([0, .235, -.015]); hat.scale.setScalar(.92); head.add(hat);
  if (!isM) {
    hat.add(M(new THREE.SphereGeometry(.29, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), L.hat, [0, 0, 0], [1, .85, 1.05]));
    hat.add(M(new THREE.CylinderGeometry(.33, .33, .022, 28), L.hat, [0, .005, .05]));
    hat.add(M(new THREE.CapsuleGeometry(.025, .3, 4, 8), '#E0AE24', [0, .245, 0]).rotateX(Math.PI / 2));
  }
  hat.visible = false;
  // arms
  const arms = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const sh = G([sx * .25, .36, 0]); spine.add(sh);
    sh.add(M(cap(.065, .2), L.top));
    const el = G([0, -.27, 0]); sh.add(el);
    el.add(M(cap(.058, .18), isM ? L.top : L.top));
    el.add(M(new THREE.CylinderGeometry(.068, .068, .05, 12), isM ? L.topD : L.topD, [0, -.2, 0]));   // cuff
    const hand = G([0, -.27, 0]); el.add(hand);
    hand.add(M(sph(.065, 14, 10), L.skin, [0, 0, 0], [.9, 1.05, .9]));
    hand.add(M(new THREE.CapsuleGeometry(.022, .04, 4, 6), L.skin, [sx * -.05, .01, .03]).rotateZ(sx * .6));   // thumb
    arms[side] = { sh, el, hand, sx };
  }
  // legs
  const legs = {};
  for (const [side, sx] of [['L', 1], ['R', -1]]) {
    const hp = G([sx * .1, -.02, 0]); hips.add(hp);
    hp.add(M(cap(.088, .17), L.legs));
    const kn = G([0, -.28, 0]); hp.add(kn);
    kn.add(M(cap(.08, .17), L.legs));
    const ft = G([0, -.28, 0]); kn.add(ft);
    ft.add(M(new THREE.CapsuleGeometry(.07, .12, 4, 10), L.shoe, [0, -.02, .05], [1.05, .8, 1]).rotateX(Math.PI / 2));
    ft.add(M(new THREE.BoxGeometry(.15, .03, .25), L.sole, [0, -.075, .05]));
    ft.position.y = -.28;
    legs[side] = { hp, kn, ft, sx };
  }

  // ── apply a full pose + expression + look
  let blinkSeed = isM ? 0.7 : 2.1;
  function apply(P, X, t, look = [0, 0]) {
    hips.position.y = HIP - P.crouch * HIP;
    spine.rotation.x = P.lean; spine.position.y = .06 + P.shoulder;
    head.rotation.set(P.headPitch, P.headYaw, P.headTilt);
    for (const s of ['L', 'R']) {
      const a = arms[s], f = P['armFwd' + s], o = P['armOut' + s], e = P['elbow' + s], tw = P['twist' + s];
      a.sh.rotation.set(-f, a.sx * tw * .5, a.sx * o, 'YXZ');
      a.el.rotation.set(-e, 0, 0);
      const l = legs[s]; l.hp.rotation.set(-P['thigh' + s], 0, 0); l.kn.rotation.set(P['knee' + s], 0, 0);
      l.ft.rotation.set(P['thigh' + s] - P['knee' + s] - P.lean * 0, 0, 0);   // undo the leg's pitch so the sole stays flat
    }
    // face
    const bl = (() => { const p = (t + blinkSeed) % 3.4; return p < .13 ? Math.sin(p / .13 * Math.PI) : 0; })();
    const eo = X.eye * (1 - .92 * bl);
    for (const e of eyes) e.scale.set(1, Math.max(.06, eo), 1);
    for (const p of pupils) p.position.set(look[0] * .026, -.008 + look[1] * .024, .036);
    brows.forEach((b, i) => {
      const sx = i ? 1 : -1, skew = (X.browSkew || 0) * (i ? 1 : -1);
      b.position.y = .185 + X.browUp + (X.eye - 1) * .03 + skew * .02;
      b.rotation.z = sx * -X.brow + skew * .25;
    });
    for (const [k, m] of Object.entries(MO)) m.visible = k === X.mouth;
    mouth.scale.set(X.mw, 1 + X.mo * .3, 1);
  }
  // characters cast shadows on the set but never receive any: no sun-shadow blotches on faces or clothes (cartoon look)
  root.traverse(m => { if (m.isMesh) m.userData.noRecv = true; });
  return { root, hips, spine, head, hat, arms, legs, apply, who };
}

// blend two pose dicts
const mix = (A, B, k) => { const o = {}; for (const key in A) o[key] = lerp(A[key], B[key] ?? A[key], k); return o; };
const mixX = (A, B, k) => ({ brow: lerp(A.brow, B.brow, k), browUp: lerp(A.browUp, B.browUp, k), eye: lerp(A.eye, B.eye, k), mouth: k < .5 ? A.mouth : B.mouth,
  mw: lerp(A.mw, B.mw, k), mo: lerp(A.mo, B.mo, k), browSkew: lerp(A.browSkew || 0, B.browSkew || 0, k) });
const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };

// track: [{t, x, z, face(deg), pose, expr, look:[x,y], y, fly, fn(t, P, rig)}] (fly: move without the walk cycle) in time order. Position eases between keys; when a
// character moves more than a little, the walk cycle runs (stride 0.62 m per step).
export function animate(rig, track, t) {
  let i = 0; while (i < track.length - 1 && t >= track[i + 1].t) i++;
  const a = track[i], b = track[Math.min(i + 1, track.length - 1)];
  const kPos = b === a ? 0 : eio(seg(t, a.t + (a.hold || 0), b.t));
  const x = lerp(a.x, b.x ?? a.x, kPos), z = lerp(a.z, b.z ?? a.z, kPos);
  const dist = Math.hypot((b.x ?? a.x) - a.x, (b.z ?? a.z) - a.z);
  const walking = !a.fly && dist > .2 && t > a.t + (a.hold || 0) && t < b.t;
  const moveAng = Math.atan2((b.x ?? a.x) - a.x, (b.z ?? a.z) - a.z);
  let face = deg(a.face ?? 0);
  if (walking) face = angLerp(face, moveAng, ss(seg(t, a.t + (a.hold || 0), a.t + (a.hold || 0) + .3)) * (1 - ss(seg(t, b.t - .3, b.t))));
  if (!walking && b !== a && t >= b.t - .3) face = angLerp(face, deg(b.face ?? a.face ?? 0), ss(seg(t, b.t - .3, b.t)));
  const prevPose = i > 0 ? full(track[i - 1].pose) : full(a.pose), prevX = EXPR[(i > 0 ? track[i - 1].expr : a.expr) || 'neutral'];
  const kb = ss(seg(t, a.t, a.t + (a.blend ?? .3)));
  let P = mix(prevPose, full(a.pose), kb);
  const X = mixX(prevX, EXPR[a.expr || 'neutral'], ss(seg(t, a.t, a.t + .15)));
  if (walking) {
    const s = dist * kPos / .62 * Math.PI, sw = Math.sin(s);
    P = { ...P, thighL: .42 * sw, thighR: -.42 * sw, kneeL: .55 * Math.max(0, -sw) + .1, kneeR: .55 * Math.max(0, sw) + .1,
      armFwdL: P.armFwdL - .35 * sw, armFwdR: P.armFwdR + .35 * sw, lean: P.lean + .06 };
    rig.root.position.y = (a.y ?? 0) + .03 * Math.abs(Math.cos(s));
  } else rig.root.position.y = lerp(a.y ?? 0, b.y ?? a.y ?? 0, kPos);
  // idle breathing
  P.shoulder += .006 * Math.sin(t * 2.4 + (rig.who === 'marlo' ? 0 : 1.3));
  if (a.fn) a.fn(t - a.t, P, rig);
  rig.root.position.x = x; rig.root.position.z = z; rig.root.rotation.y = face;
  rig.hat.visible = !!(a.hat);
  rig.apply(P, X, t, a.look || [0, 0]);
  return { x, z, walking };
}

// Build a track from keys: each key keeps the previous key's place, facing and hat unless it sets them. A key with jump: 1
// puts the character straight at its new place (for a cut); without it, a new place means walking there from the key before.
export function track(keys) {
  const out = []; let prev = { x: 0, z: 0, face: 0, hat: 0, y: 0 };
  for (const k0 of keys) {
    const k = { x: prev.x, z: prev.z, face: prev.face, hat: prev.hat, y: 0, ...k0 };
    if (k.jump && out.length) out.push({ ...prev, t: k.t - .001, fn: null, hold: 0, fly: 1, blend: prev.blend });
    out.push(k); prev = k;
  }
  return out;
}
