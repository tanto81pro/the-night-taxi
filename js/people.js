// Yolcular, anomali belirtileri ve dönüşüm
import * as T from '../lib/three.module.js';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/libs/meshopt_decoder.module.js';
import { L_EXT, L_CAB } from './world.js';
export const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
export const lite = { people: false, cars: false }; // telefonda ve düşük grafikte hafif modeller
export const load = n => { if (!cache.has(n)) cache.set(n, loader.loadAsync('models/' + ((n == 'sedan' || n == 'cip' ? lite.cars : lite.people) ? 'm/' : '') + n + '.glb')); return cache.get(n); };
export const forget = keep => { for (const [k, p] of cache) if (!keep.includes(k)) { cache.delete(k); p.then(g => g.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const v of Object.values(o.material)) v?.isTexture && v.dispose(); o.material.dispose(); } })); } };
const _p = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _a = new T.Vector3(), _b = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

export class Person {
  constructor(id, gltf) {
    this.id = id; this.g = new T.Group(); this.root = gltf.scene; this.g.add(this.root); this.mx = new T.AnimationMixer(this.root); this.clips = gltf.animations; this.b = {}; this.meshes = []; this.morph = {}; this.t = Math.random() * 10; this.blinkT = 2; this.talk = 0; this.rot = 0; this.jaw = 0; this.creep = 0; this.lookW = 1; this.look = null; this.bend = 0; this.reach = 0; this.neck = 0; this.twist = 0; this.act = null;
    this.root.traverse(o => { if (o.isBone) this.b[o.name] = o; if (o.isMesh) { this.meshes.push(o); o.frustumCulled = false; o.castShadow = !/Skin details|Eyel|Eyeb/.test(o.material.name); o.receiveShadow = true; const m = o.material; if (!m.userData.o) m.userData.o = { c: m.color.clone(), r: m.roughness, tr: m.transparent }; m.color.copy(m.userData.o.c); m.roughness = m.userData.o.r; if (/Eyebrows|Eyelashes|Skin details/.test(m.name)) { m.depthWrite = false; } if (/Skin$/.test(m.name) && !m.userData.h) { m.userData.h = 1; const U = m.userData.U = { rot: { value: 0 }, tm: { value: 0 } }; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float rot,tm;varying vec3 vOP;float hh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <map_fragment>', `#include <map_fragment>\nif(rot>0.){vec3 q=vOP*${m.userData.sc || 1}.0;float n=ns(q*26.)*.6+ns(q*70.)*.4;float v=pow(clamp(1.-abs(ns(q*34.+ns(q*15.)*2.)*2.-1.),0.,1.),7.);float l=dot(diffuseColor.rgb,vec3(.4,.4,.2));vec3 d=mix(vec3(l)*vec3(.72,.76,.72),vec3(.02,.018,.02),v*.8);d*=mix(.55,1.05,n);diffuseColor.rgb=mix(diffuseColor.rgb,d,rot);}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,rot*.8);'); }; } if (m.userData.U) m.userData.U.rot.value = 0; if (/^Eyes$/.test(m.name)) { m.emissive.setRGB(0, 0, 0); this.eyeM = m; } } });
    this.root.traverse(o => { if (o.isBone) { o.userData.s ??= o.scale.clone(); o.scale.copy(o.userData.s); } }); this.root.position.set(0, 0, 0); this.root.rotation.set(0, 0, 0); for (const n in this.b) this.b[n].userData.q = null; this.setMorphs(0); this.play('Idle', 0);
  }
  layer(l) { this.meshes.forEach(o => o.layers.set(l)); }
  play(n, f = .35) { const c = this.clips.find(a => a.name.startsWith(n)); if (!c) return; const a = this.mx.clipAction(c); if (a === this.act) return; a.reset().setEffectiveWeight(1).play(); if (this.act) a.crossFadeFrom(this.act, f, false); this.act = a; }
  m(n, v) { for (const o of this.meshes) { const i = o.morphTargetDictionary?.[n]; if (i !== undefined) o.morphTargetInfluences[i] = v; } }
  setMorphs() { for (const o of this.meshes) o.morphTargetInfluences?.fill(0); }
  wet(k) { for (const o of this.meshes) { const m = o.material, u = m.userData.o; if (/Eyes|Teeth|Tongue|Mouth/.test(m.name)) continue; const skin = /Skin/.test(m.name); m.color.copy(u.c).multiplyScalar(1 - k * (skin ? .12 : .42)); m.roughness = u.r * (1 - k * (skin ? .4 : .3)); } }
  black(k) { if (this.eyeM) { this.eyeM.color.setScalar((1 - k) ** 1.6); this.eyeM.roughness = .05 + k * .3; } }
  setRot(k) { this.rot = k; for (const o of this.meshes) { if (o.material.userData.U) o.material.userData.U.rot.value = k; } }
  aimBone(b, c, target, w = 1) { b.updateWorldMatrix(true, false); c.updateWorldMatrix(false, false); b.getWorldPosition(_a); c.getWorldPosition(_b); const cur = _b.sub(_a).normalize(), want = _p.copy(target).sub(_a).normalize(); _q.setFromUnitVectors(cur, want); b.getWorldQuaternion(_q2); _q.multiply(_q2); b.parent.getWorldQuaternion(_q2).invert(); _q.premultiply(_q2); b.quaternion.slerp(_q, w); b.updateMatrixWorld(true); }
  aimHead(target, w) { const h = this.b.Head; h.updateWorldMatrix(true, false); h.getWorldPosition(_a); _m.lookAt(target, _a, UP); _q.setFromRotationMatrix(_m); if (this.twist) _q.multiply(_q2.setFromAxisAngle(_b.set(0, 0, 1), this.twist)); const base = h.getWorldQuaternion(new T.Quaternion()); const ang = base.angleTo(_q), max = this.freeHead ? 9 : 1.35; const k = Math.min(1, max / Math.max(ang, .001)) * w; base.slerp(_q, k); h.parent.getWorldQuaternion(_q2).invert(); h.quaternion.copy(_q2.multiply(base)); h.updateMatrixWorld(true); }
  headPos(o = new T.Vector3()) { this.b.Head.getWorldPosition(o); const k = this.b.HeadTop_End; if (k) { k.getWorldPosition(_b); o.lerp(_b, .45); } return o; }
  chest(o = new T.Vector3()) { return this.b.Spine2.getWorldPosition(o); }
  update(dt) {
    this.t += dt; for (const n in this.b) { const o = this.b[n]; if (o.userData.q) o.quaternion.copy(o.userData.q); } this.mx.update(dt); for (const n in this.b) { const o = this.b[n]; (o.userData.q ||= new T.Quaternion()).copy(o.quaternion); } const b = this.b, t = this.t;
    if (this.bend) { for (const n of ['Spine', 'Spine1', 'Spine2']) b[n].rotateX(this.bend / 3); }
    if (this.neck) { b.Neck.scale.y = 1 + this.neck; b.Head.scale.set(1, 1 / (1 + this.neck), 1); }
    if (this.sleep) { b.Neck.rotateX(.35); b.Head.rotateX(.3); } if (this.tw) { this.twT = (this.twT ?? 5) - dt; if (this.twT < 0) this.twT = 7 + Math.random() * 6; if (this.twT < .22) { b.Neck.rotateZ(Math.sin(t * 75) * .13); b.Neck.rotateY(Math.sin(t * 61) * .2); } }
    if (this.cold) { b.Spine2.rotateZ(Math.sin(t * 38) * .004); b.Neck.rotateX(Math.sin(t * 43) * .008); }
    if (this.jit) { const j = this.jit; if (Math.random() < .3) this.jr = [(Math.random() - .5), (Math.random() - .5), (Math.random() - .5)]; const r = this.jr || [0, 0, 0]; b.Neck.rotateZ(r[0] * j * .5); b.Spine2.rotateY(r[1] * j * .3); b.Spine1.rotateZ(r[2] * j * .16); }
    this.root.updateMatrixWorld(true); if (this.look && !this.sleep) { this.lk ??= this.look.clone(); this.lk.lerp(this.look, Math.min(1, dt * (this.jit ? 20 : 4))); this.aimHead(this.lk, this.lookW); }
    if (this.reach > 0 && this.reachT) for (const s of ['Left', 'Right']) { const o = _b.clone(); const tg = this.reachT.clone(); if (this.spread) tg.addScaledVector(_p.set(1, 0, 0).applyQuaternion(this.root.getWorldQuaternion(_q)), s == 'Left' ? this.spread : -this.spread); tg.x += Math.sin(t * 5 + (s == 'Left' ? 0 : 2)) * .05; tg.y += Math.cos(t * 6.3) * .04 + (s == 'Left' ? .06 : -.08); this.aimBone(b[s + 'Arm'], b[s + 'ForeArm'], tg, this.reach); this.aimBone(b[s + 'ForeArm'], b[s + 'Hand'], tg, this.reach); }
    // göz kırpma ve konuşma
    if (this.sleep) { this.m('eyeBlinkLeft', 1); this.m('eyeBlinkRight', 1); } else if (this.stare) { this.m('eyeBlinkLeft', 0); this.m('eyeBlinkRight', 0); } else if (!this.noBlink) { this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = 1.6 + Math.random() * 3.6; const k = this.blinkT < .14 ? Math.sin(this.blinkT / .14 * Math.PI) : 0; this.m('eyeBlinkLeft', k); this.m('eyeBlinkRight', k); } else { this.m('eyeWideLeft', .7); this.m('eyeWideRight', .7); this.m('eyeBlinkLeft', 0); this.m('eyeBlinkRight', 0); }
    const v = this.talk; this.m('jawOpen', this.jaw + v * .32); this.m('viseme_aa', v * .35 * (.5 + .5 * Math.sin(t * 9))); this.m('viseme_O', v * .4 * (.5 - .5 * Math.sin(t * 9))); this.m('viseme_E', v * .3 * (.5 + .5 * Math.sin(t * 13)));
    const s = (this.smile || 0); this.m('mouthSmile', s); if (this.rage) { this.m('browDownLeft', this.rage); this.m('browDownRight', this.rage); this.m('noseSneerLeft', this.rage); this.m('noseSneerRight', this.rage); this.m('mouthUpperUp', this.rage * .8); }
  }
}
// İpuçları: her gece bu havuzdan seçilir
// Her anomalide tek bir belirti var. Geceler ilerledikçe belirtiler inceliyor.
export const TELLS = { 1: ['eyes', 'smile', 'hands', 'neck'], 2: ['photo', 'name', 'born', 'expired', 'smile', 'hands'], 3: ['dry', 'dest', 'cardname', 'eyecol', 'twitch', 'photo'], 4: ['breath', 'mirror', 'behind', 'blink', 'cardname', 'expired', 'eyecol'], 5: ['breath', 'blink', 'dest', 'name', 'eyecol', 'photo', 'mirror', 'dry', 'twitch', 'born'], 6: ['eyes', 'smile', 'neck', 'hands', 'photo', 'born', 'name', 'cardname', 'expired', 'dry', 'dest', 'twitch', 'breath', 'mirror', 'behind', 'blink', 'eyecol'] };
export const CREATURE = id => /elif|nermin|selin|deniz|gelin/.test(id) ? 'yaratik2' : 'yaratik';
export function applyTells(P, tells, night) {
  const h = t => tells.includes(t), n = Math.min(5, night), human = !tells.length; P.wet(h('dry') ? 0 : .8 + Math.random() * .2); if (h('eyes')) P.black([0, .86, .78, .7, .64, .6][n]); if (h('smile')) P.smile = [0, .95, .8, .68, .6, .55][n]; if (h('neck')) P.neck = [0, .42, .36, .3, .27, .25][n];
  P.breathes = !h('breath'); P.noMirror = h('mirror'); P.behind = h('behind'); P.tw = h('twitch'); P.noBlink = false; P.stare = h('blink'); if (h('hands')) { const k = [0, 1.6, 1.5, 1.42, 1.38, 1.35][n]; for (const b of ['LeftHand', 'RightHand']) P.b[b]?.scale.set(1.08, k, 1.08); }
  // İnsanlar da kusursuz değil: üşürler, gözlerini kaçırırlar, bazen gülümserler
  P.shy = Math.random() < (human ? .5 : .25); P.cold = Math.random() < .5 ? .06 : 0; if (human && Math.random() < .25) P.smile = .28; if (human && Math.random() < .15) P.neck = .08;
}
