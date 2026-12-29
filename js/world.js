// Şehir: yol, binalar, sokak lambaları, yağmur, trafik
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const L_EXT = 0, L_CAB = 1, L_RAIN = 2, L_GLASS = 4;
const DS = 2, MAXS = 9000, CH = 32;
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export { rnd };

// ---- Yol eğrisi
const N = MAXS / DS + 2, PX = new Float32Array(N), PZ = new Float32Array(N);
const y0 = .35 * Math.sin(1);
export const yawAt = s => .6 * Math.sin(s / 170) + .35 * Math.sin(s / 71 + 1) - y0;
for (let i = 1; i < N; i++) { const a = yawAt((i - .5) * DS); PX[i] = PX[i - 1] - Math.sin(a) * DS; PZ[i] = PZ[i - 1] - Math.cos(a) * DS; }
export function roadPos(s, lat, out = new T.Vector3(), y = 0) {
  s = Math.max(0, Math.min(MAXS - DS, s)); const i = Math.floor(s / DS), f = s / DS - i, a = yawAt(s);
  return out.set(PX[i] + (PX[i + 1] - PX[i]) * f + Math.cos(a) * lat, y, PZ[i] + (PZ[i + 1] - PZ[i]) * f - Math.sin(a) * lat);
}
// 0: şehir, 1: orman yolu, 2: tünel
export function zoneAt(s) { const k = Math.floor(s / 320); if (k < 1) return 0; const r = rnd(k * 3.7 + 2); return r < .56 ? 0 : r < .84 ? 1 : 2; }

const tl = new T.TextureLoader();
export function tex(n, srgb, rx = 1, ry = 1) {
  const t = tl.load('tex/' + n + '.webp'); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { g, c }; return t;
}
const box = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
function uvBox(g, s) { // dünya ölçekli uv
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u.setXY(i, (ax > .5 ? p.getZ(i) : p.getX(i)) / s, (ay > .5 ? p.getZ(i) : p.getY(i)) / s); } return g;
}

// ---- Pencere atlası: 4x4 oda, son satırlar karanlık
function windowAtlas() {
  return canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 256, y = (i >> 2) * 256, r = k => rnd(i * 13.1 + k); g.save(); g.beginPath(); g.rect(x + 2, y + 2, 252, 252); g.clip();
      if (i < 10) {
        const warm = r(1) < .75, c = warm ? [255, 178 + r(2) * 40, 95 + r(3) * 50] : [150, 190, 255], a = .5 + r(4) * .5;
        const G = g.createRadialGradient(x + 60 + r(5) * 140, y + 50, 10, x + 128, y + 128, 210); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(1, `rgba(${c.map(v => v * .35 | 0)},${a})`); g.fillStyle = G; g.fillRect(x, y, 256, 256);
        g.fillStyle = 'rgba(20,10,5,.55)'; g.fillRect(x + r(6) * 150, y + 120 + r(7) * 60, 70 + r(8) * 60, 150); g.fillRect(x + r(9) * 200, y + 60, 40, 30);
        const cw = 40 + r(10) * 50; for (const sx of [x, x + 256 - cw]) for (let k = 0; k < cw; k += 8) { g.fillStyle = `rgba(${c.map(v => v * (.35 + .25 * Math.sin(k)) | 0)},.92)`; g.fillRect(sx + k, y, 8, 256); }
        if (i == 7) { g.filter = 'blur(7px)'; g.fillStyle = 'rgba(6,4,3,.93)'; g.beginPath(); g.ellipse(x + 128, y + 105, 21, 28, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 76, y + 256); g.quadraticCurveTo(x + 78, y + 145, x + 128, y + 134); g.quadraticCurveTo(x + 178, y + 145, x + 180, y + 256); g.fill(); }
      } else { const G = g.createLinearGradient(x, y, x + 256, y + 256); G.addColorStop(0, '#05070b'); G.addColorStop(1, '#0c1017'); g.fillStyle = G; g.fillRect(x, y, 256, 256); if (i == 15) { g.fillStyle = 'rgba(110,120,130,.22)'; g.beginPath(); g.ellipse(x + 128, y + 120, 20, 27, 0, 0, 7); g.fill(); } }
      g.restore();
    }
  });
}
const SIGNS = [['OTEL', '#ff3b30'], ['ECZANE', '#27e06a'], ['24 SAAT', '#4ab8ff'], ['ÇORBACI', '#ffb347'], ['BAR', '#ff4fa3'], ['BERBER', '#e8f1ff'], ['TEKEL', '#ff6a2b'], ['KAHVE', '#ffc46b']];

export class World {
  constructor(scene, renderer, Q) {
    this.scene = scene; this.r = renderer; this.Q = Q; this.chunks = new Map(); this.time = 0; this.clearZones = []; this.wetPos = new T.Vector3();
    scene.fog = new T.FogExp2(0x090d14, .0135); scene.background = new T.Color(0x070a10);
    const M = this.M = {}; const noise = this.noise = tex('gurultu');
    M.siva = [0xb9a78c, 0x8e9aa3, 0xa8897a, 0x9b9a86, 0x7f8894].map(c => new T.MeshStandardMaterial({ map: tex('siva_c', 1), normalMap: tex('siva_n'), color: c, roughness: .82 }));
    M.tugla = [0xffffff, 0xb9a9a0].map(c => new T.MeshStandardMaterial({ map: tex('tugla_c', 1), normalMap: tex('tugla_n'), color: c, roughness: .78 }));
    M.trim = new T.MeshStandardMaterial({ color: 0x9a948a, roughness: .7, normalMap: tex('siva_n') });
    M.metal = new T.MeshStandardMaterial({ color: 0x15181c, roughness: .42, metalness: .7 });
    M.kepenk = new T.MeshStandardMaterial({ color: 0x5b6066, roughness: .45, metalness: .55, normalMap: canvasTex(64, 64, (g) => { for (let y = 0; y < 64; y++) { const n = Math.sin(y / 64 * Math.PI * 8); g.fillStyle = `rgb(128,${128 + n * 90 | 0},220)`; g.fillRect(0, y, 64, 1); } }, false) });
    M.kepenk.normalMap.wrapS = M.kepenk.normalMap.wrapT = T.RepeatWrapping;
    const at = windowAtlas(); M.cam = new T.MeshStandardMaterial({ color: 0x11161d, roughness: .08, metalness: .2, emissive: 0xffffff, emissiveMap: at, emissiveIntensity: 1.15 });
    M.kaldirim = new T.MeshStandardMaterial({ map: tex('kaldirim_c', 1), normalMap: tex('kaldirim_n'), roughness: .34, color: 0x9da3aa });
    M.toprak = new T.MeshStandardMaterial({ map: tex('siva_c', 1), color: 0x1b1f16, roughness: .95 });
    M.agac = new T.MeshStandardMaterial({ color: 0x1d1a17, roughness: .9, normalMap: tex('siva_n') });
    M.lamba = new T.MeshBasicMaterial({ color: new T.Color(9, 5.6, 2.7) });
    M.lambaOlu = new T.MeshStandardMaterial({ color: 0x222222, roughness: .3 });
    M.yansi = new T.SpriteMaterial({ blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, color: new T.Color(34, 20, 9), map: canvasTex(64, 64, (g) => { const G = g.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, '#fff'); G.addColorStop(.35, 'rgba(255,255,255,.35)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); }) }); M.koni = this.coneMat(0xffb066, .055); M.tunelIsik = new T.MeshBasicMaterial({ color: new T.Color(7, 3.4, 1.1) });
    M.signs = SIGNS.map(([t, c]) => new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: new T.Color(2.6, 2.6, 2.6), map: canvasTex(512, 160, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 160); g.font = '700 104px "Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = c; g.shadowBlur = 26; g.strokeStyle = c; g.lineWidth = 5; for (let i = 0; i < 3; i++) g.strokeText(t, 256, 84, 480); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeText(t, 256, 84, 480); }) }));
    this.buildRoadMat(); this.protos = Array.from({ length: 9 }, (_, i) => this.building(i)); this.lampGeo(); this.trees = [0, 1, 2].map(i => this.tree(i)); this.busStop();
    // ışık havuzu
    this.lights = []; for (let i = 0; i < Q.lamps; i++) { const l = new T.SpotLight(0xffb478, 0, 30, 1.12, .75, 1.6); l.layers.enableAll(); scene.add(l, l.target); this.lights.push(l); }
    this.hemi = new T.HemisphereLight(0x33435c, 0x0c0b0a, .55); this.hemi.layers.enableAll(); scene.add(this.hemi);
    this.moon = new T.DirectionalLight(0x9fb8e8, .0); this.moon.position.set(-3, 8, 2); this.moon.layers.enableAll(); scene.add(this.moon);
    this.buildRain(); this.lampList = []; this.fogBase = .0135;
  }
  coneMat(c, a) {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(c) }, a: { value: a } },
      vertexShader: `varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `uniform vec3 c;uniform float a;varying vec2 vUv;varying vec3 vN,vV;void main(){float e=pow(clamp(abs(dot(vN,vV)),0.,1.),1.8);float f=pow(clamp(vUv.y,0.,1.),1.7);gl_FragColor=vec4(c*a*e*f*3.,1.);}` });
  }
  buildRoadMat() {
    const Q = this.Q, w = Q.refl; this.reflRT = new T.WebGLRenderTarget(w, w / 2 | 0, { type: T.HalfFloatType, samples: 0, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    this.vcam = new T.PerspectiveCamera(); this.texM = new T.Matrix4();
    const m = this.M.yol = new T.MeshStandardMaterial({ map: tex('asfalt_c', 1), normalMap: tex('asfalt_n'), roughness: .5, color: 0x8b9096 }); const U = this.roadU = { tRefl: { value: this.reflRT.texture }, tM: { value: this.texM }, tN: { value: this.noise }, uT: { value: 0 }, uWet: { value: 1 } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 tM;varying vec4 vR;varying vec3 vW;varying vec2 vRS;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp=modelMatrix*vec4(transformed,1.);vW=wp.xyz;vR=tM*wp;vRS=uv*4.;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tRefl,tN;uniform float uT,uWet;varying vec4 vR;varying vec3 vW;varying vec2 vRS;float gP=0.,gLine=0.;vec2 gRip=vec2(0.);
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec2 rip(vec2 p,float t){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.6:3.9)+float(k)*7.3;vec2 c=floor(q),f=fract(q)-.5;float h=hs(c+float(k)*13.);float a=fract(t*1.1+h);vec2 of=vec2(hs(c+3.),hs(c+9.))*.5-.25;vec2 d=f-of;float l=length(d);float w=sin((l-a*.42)*70.)*smoothstep(.07,.0,abs(l-a*.42))*(1.-a);o+=d/max(l,.01)*w;}return o;}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec4 nz=texture2D(tN,vW.xz*.021);float n2=texture2D(tN,vW.xz*.11).g;gP=smoothstep(.50,.66,nz.r*.72+n2*.28+abs(vRS.x)*.012)*uWet;
float la=vRS.x,ss=vRS.y;float wear=smoothstep(.25,.55,texture2D(tN,vW.xz*.23).b+.12);
float dash=step(fract(ss/6.),.5)*smoothstep(.075,.055,abs(la));float ed=smoothstep(.07,.05,abs(abs(la)-3.62));gLine=max(dash,ed)*wear*.8;
diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.55,uWet),vec3(.62,.6,.55),gLine);diffuseColor.rgb*=1.-gP*.45;`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(mix(.62,.36,uWet),.05,gP);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(mix(normal,up,gP*.95));float dc=length(vViewPosition);gRip=rip(vW.xz,uT)*smoothstep(26.,4.,dc)*uWet;normal=normalize(normal+vec3(gRip*.25*(.25+gP),0.));`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{vec2 uvr=vR.xy/vR.w;vec3 nn=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;float dist=length(vViewPosition);float rough=mix(.8,.06,gP);vec2 bump=nn.xy*mix(.028,.004,gP)+gRip*.012*(.3+gP);
vec3 acc=vec3(0.);float ws=0.;for(int i=0;i<9;i++){float f=float(i)-4.;float w=exp(-f*f*.12);vec2 o=vec2(fract(sin(float(i)*12.9)*43.7)*.006-.003,f*.017*rough);acc+=min(max(textureLod(tRefl,clamp(uvr+bump+o,.002,.998),rough*3.2).rgb,vec3(0.)),vec3(40.))*w;ws+=w;}
float cs=clamp(dot(normalize(vViewPosition),up),0.,1.);float F=.03+.97*pow(1.-cs,4.2);float k=mix(.8,1.15,gP)*uWet;totalEmissiveRadiance+=min(max(acc/ws,vec3(0.)),vec3(14.))*F*k*(1.-gLine*.5);}`);
    };
  }
  building(id) {
    const r = k => rnd(id * 31.7 + k), W = 16, fl = 3 + Math.floor(r(1) * 4), bays = 4 + Math.floor(r(2) * 2), bw = W / bays, fh = 3.15, gf = 3.9, H = gf + fl * fh + .8, D = 9;
    const wall = [], trim = [], metal = [], glass = [], kep = []; const ww = Math.min(1.5, bw * .48), wh = 1.7;
    const wallQuad = (x, y, w, h) => { const g = new T.PlaneGeometry(w, h); g.translate(x, y, 0); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, p.getX(i) / 3.2, p.getY(i) / 3.2); wall.push(g); };
    const pane = (x, y, w, h, z, cell) => { const g = new T.PlaneGeometry(w, h); g.translate(x, y, z); const u = g.attributes.uv; const cx = cell % 4, cy = cell >> 2; for (let i = 0; i < 4; i++) u.setXY(i, (cx + .02 + u.getX(i) * .96) / 4, 1 - (cy + .98 - u.getY(i) * .96) / 4); glass.push(g); };
    const reveal = (x, y, w, h) => { trim.push(uvBox(box(.1, h, .24, x - w / 2 - .05, y, -.08), 2), uvBox(box(.1, h, .24, x + w / 2 + .05, y, -.08), 2), uvBox(box(w + .2, .12, .24, x, y + h / 2 + .06, -.08), 2), uvBox(box(w + .36, .1, .36, x, y - h / 2 - .05, -.02), 2)); metal.push(box(.05, h, .06, x, y, -.13), box(w, .05, .06, x, y + h * .18, -.13)); };
    const balk = r(9) > .45; for (let f = 0; f < fl; f++) for (let b = 0; b < bays; b++) {
      const x = -W / 2 + bw * (b + .5), y = gf + f * fh + 1.5, k = r(20 + f * 11 + b); const lit = k < .27; pane(x, y, ww, wh, -.17, lit ? Math.floor(k / .27 * 10) : 10 + Math.floor(k * 6) % 6); reveal(x, y, ww, wh);
      wallQuad(x - bw / 2 + (bw - ww) / 4, y, (bw - ww) / 2, wh); wallQuad(x + bw / 2 - (bw - ww) / 4, y, (bw - ww) / 2, wh); wallQuad(x, gf + f * fh + .325, bw, .65); wallQuad(x, y + wh / 2 + (fh - 2.35) / 2, bw, fh - 2.35);
      if (balk && (b + id) % 2 == 0) { trim.push(uvBox(box(ww + .9, .13, 1.05, x, y - wh / 2 - .1, .5), 2)); metal.push(box(ww + .9, .04, .04, x, y + .1, 1.0)); for (let q = -4; q <= 4; q++) metal.push(box(.02, .95, .02, x + q * (ww + .8) / 8, y - .38, 1)); for (const sx of [-1, 1]) metal.push(box(.04, .04, 1, x + sx * (ww + .86) / 2, y + .1, .5)); }
      if (k > .82) { metal.push(box(.75, .52, .3, x + ww * .75, y - .9, .18)); }
    }
    // zemin kat
    for (let b = 0; b < bays; b++) { const x = -W / 2 + bw * (b + .5), k = r(80 + b); if (k < .5) { const g = new T.PlaneGeometry(bw - .5, 2.8); g.translate(x, 1.4, -.05); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 3); kep.push(g); } else pane(x, 1.55, bw - .5, 2.5, -.12, k > .82 ? Math.floor(r(90 + b) * 7) : 11);
      trim.push(uvBox(box(.5, gf, .34, x - bw / 2, gf / 2, .02), 2)); } trim.push(uvBox(box(.5, gf, .34, W / 2, gf / 2, .02), 2)); wallQuad(0, 3.35, W, 1.1); wallQuad(0, H - .4, W, .8);
    trim.push(uvBox(box(W + .1, .22, .5, 0, gf - .1, .1), 2), uvBox(box(W + .2, .3, .7, 0, H, .14), 2), uvBox(box(W + .1, .14, .3, 0, H - .75, .06), 2)); metal.push(box(.12, H, .12, W / 2 - .35, H / 2, .12)); wall.push(uvBox(box(W, H, D, 0, H / 2, -D / 2 - .22), 3.2));
    const mg = a => mergeGeometries(a.map(g => g.index ? g.toNonIndexed() : g)); const wm = id % 3 == 2 ? this.M.tugla[id % 2] : this.M.siva[id % 5];
    return { parts: [[mg(wall), wm], [mg(trim), this.M.trim], [mg(metal), this.M.metal], [mg(glass), this.M.cam], ...(kep.length ? [[mg(kep), this.M.kepenk]] : [])], H, sign: r(5) > .35 ? Math.floor(r(6) * SIGNS.length) : -1, sx: (r(7) - .5) * 9 };
  }
  lampGeo() {
    const p = []; const pole = new T.CylinderGeometry(.055, .09, 6.6, 10); pole.translate(0, 3.3, 0); p.push(pole); const base = new T.CylinderGeometry(.13, .16, .9, 10); base.translate(0, .45, 0); p.push(base);
    const c = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 6.5, 0), new T.Vector3(0, 7.3, 0), new T.Vector3(-1.7, 7.25, 0)), 14, .042, 7); p.push(c); const h = box(.85, .12, .26, -1.95, 7.22, 0); p.push(h);
    this.lampG = mergeGeometries(p.map(g => g.index ? g.toNonIndexed() : g)); this.lampHead = box(.6, .03, .2, -1.95, 7.145, 0); const k = new T.CylinderGeometry(.18, 3.6, 7.0, 28, 1, true); k.translate(-1.95, 3.62, 0); this.coneG = k;
  }
  tree(i) {
    const gs = []; const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); const br = (p, d, l, r, n, s) => { const e = p.clone().addScaledVector(d, l); const g = new T.CylinderGeometry(r * .62, r, l, n > 3 ? 7 : 4, 1, true); g.translate(0, l / 2, 0); g.applyQuaternion(q.setFromUnitVectors(up, d)); g.translate(p.x, p.y, p.z); gs.push(g.toNonIndexed()); if (n <= 0) return; const c = n > 3 ? 3 : 2 + (rnd(s) > .6); for (let k = 0; k < c; k++) { const a = rnd(s * 3.1 + k) * 6.28, t = .35 + rnd(s * 1.7 + k * 5) * .55; const nd = d.clone().multiplyScalar(Math.cos(t)).add(new T.Vector3(Math.cos(a), .15, Math.sin(a)).multiplyScalar(Math.sin(t))).normalize(); br(e.clone().addScaledVector(d, -l * .12 * k), nd, l * (.62 + rnd(s + k) * .2), r * .58, n - 1, s * 2.3 + k * 7.7 + 1); } };
    br(new T.Vector3(), new T.Vector3((rnd(i) - .5) * .15, 1, 0).normalize(), 2.7 + rnd(i + 4), .19, 5, i * 9.1 + 1); return mergeGeometries(gs);
  }
  busStop() {
    const g = this.stop = new T.Group(), M = this.M; const cam = new T.MeshStandardMaterial({ color: 0x9fb4c4, roughness: .06, transparent: true, opacity: .2, depthWrite: false }); const add = (geo, m) => { const o = new T.Mesh(geo, m); g.add(o); return o; };
    add(box(1.5, .1, 3.8, .25, 2.55, 0), M.metal); for (const z of [-1.8, 1.8]) for (const x of [-.35, .85]) add(box(.07, 2.5, .07, x, 1.25, z), M.metal); add(box(.02, 1.9, 3.5, .85, 1.35, 0), cam); add(box(.45, .06, 2.4, .6, .5, 0), M.metal); add(box(.4, .4, .06, .6, .25, -1), M.metal); add(box(.4, .4, .06, .6, .25, 1), M.metal);
    const ad = add(new T.PlaneGeometry(1.1, 1.7), new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.5, 1.5), map: canvasTex(330, 510, (g) => { const G = g.createLinearGradient(0, 0, 0, 510); G.addColorStop(0, '#dfe7ea'); G.addColorStop(1, '#8fa3ab'); g.fillStyle = G; g.fillRect(0, 0, 330, 510); g.fillStyle = '#9b1c1c'; g.font = '700 54px Arial'; g.fillText('KAYIP', 88, 74); g.fillStyle = '#262b30'; g.fillRect(65, 100, 200, 240); g.fillStyle = '#4a525a'; g.beginPath(); g.ellipse(165, 200, 46, 60, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(165, 340, 92, 70, 0, Math.PI, 0); g.fill(); g.fillStyle = '#22272c'; g.font = '24px Arial'; ['Taksi 46', 'En son gece 03:00', 'görüldü.'].forEach((t, i) => g.fillText(t, 65, 384 + i * 34)); }) })); ad.position.set(.25, 1.3, -1.84); ad.rotation.y = 0; const ad2 = ad.clone(); ad2.rotation.y = Math.PI; ad2.position.z = -1.87; g.add(ad2);
  }
  buildRain() {
    const n = this.Q.rain, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = Math.random(); g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
    this.rainU = { t: { value: 0 }, c: { value: new T.Vector3() }, v: { value: new T.Vector3() }, lp: { value: Array.from({ length: 6 }, () => new T.Vector3(0, -99, 0)) }, a: { value: 1 }, fl: { value: 0 }, hp: { value: new T.Vector3() }, hd: { value: new T.Vector3(0, 0, -1) } };
    this.rain = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: this.rainU, vertexShader: `attribute vec4 o;uniform float t;uniform vec3 c,v,hp,hd;uniform vec3 lp[6];uniform float fl;varying float b;varying vec2 q;void main(){vec3 S=vec3(26.,13.,26.);vec3 p=o.xyz*S;p.y-=t*(9.5+o.w*3.);p=mod(p-c,S)-S*.5+c;p.y=mod(o.y*S.y-t*(9.5+o.w*3.),S.y);vec3 dir=normalize(vec3(.9,10.,.3)+v*.55);vec3 e=normalize(cross(dir,cameraPosition-p));float l=.32+o.w*.4;vec3 w=p+e*position.x*(.0065+.0008*length(cameraPosition-p))+dir*position.y*l;float s=.05;for(int i=0;i<6;i++){vec3 d=w-lp[i];float r=length(d.xz);float hh=clamp((7.-w.y)/7.,.05,1.);s+=1.5*smoothstep(4.2*hh+.4,.3,r)/(1.+.05*dot(d,d));}vec3 hv=w-hp;float hl=length(hv);s+=1.1*smoothstep(.86,.97,dot(hv/hl,hd))/(1.+hl*.12);b=(s+fl*.6)*smoothstep(1.,2.6,length(cameraPosition-w));q=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `uniform float a;varying float b;varying vec2 q;void main(){float e=1.-abs(q.x*2.);gl_FragColor=vec4(vec3(.85,.9,1.)*b*e*.3*a*(1.-q.y*.5),1.);}` })); this.rain.frustumCulled = false; this.rain.layers.set(L_RAIN); this.scene.add(this.rain);
  }
  setCar(list) { // park etmiş ve karşıdan gelen arabalar
    this.models = list.map(gltf => { gltf.scene.updateMatrixWorld(true); const parts = []; gltf.scene.traverse(o => { if (o.isMesh) parts.push([o, o.geometry, o.material]); }); const b = new T.Box3().setFromObject(gltf.scene), c = b.getCenter(new T.Vector3()); return { parts, off: [-c.x, -b.min.y, -c.z], len: b.max.z - b.min.z }; });
    this.paints = [0x1b2430, 0x5a1414, 0x74787c, 0x15181a, 0x22403a].map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .3, metalness: .35, clearcoat: 1, clearcoatRoughness: .06 }));
    this.traffic = [0, 1].map(i => { const g = this.makeCar(i * 2 + 2, true); this.scene.add(g); g.visible = false; return { g, s: -99, v: 13 }; });
  }
  makeCar(pi, lit) {
    const md = this.models[lit ? 0 : pi % 3 == 1 ? 1 : 0], g = new T.Group(); for (const [o, geo, m] of md.parts) { let mt = m; if (/paint/.test(m.name)) mt = this.paints[pi % 5]; else if (/glass/.test(m.name)) mt = this.M.carGlass ||= new T.MeshStandardMaterial({ color: 0x0a0d10, roughness: .05, metalness: .4 }); else if (/headlight/.test(m.name)) mt = lit ? (this.M.far ||= new T.MeshBasicMaterial({ color: new T.Color(16, 14, 11) })) : (this.M.farOff ||= new T.MeshStandardMaterial({ color: 0x999999, roughness: .1 })); else if (/tail/.test(m.name)) mt = lit ? (this.M.stop ||= new T.MeshBasicMaterial({ color: new T.Color(4, .15, .1) })) : (this.M.stopOff ||= new T.MeshStandardMaterial({ color: 0x3a0508, roughness: .2 })); else if (/chrome|trim/.test(m.name)) mt = this.M.kromx ||= new T.MeshStandardMaterial({ color: 0x9a9fa4, roughness: .22, metalness: .9 }); else if (/indicator|revers/.test(m.name)) mt = this.M.farOff ||= new T.MeshStandardMaterial({ color: 0x999999, roughness: .1 }); else if (/rubber|dark|uphol/.test(m.name)) mt = this.M.lastik ||= new T.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .75 });
      const x = new T.Mesh(geo, mt); if (!o.isSkinnedMesh) { x.matrixAutoUpdate = false; x.matrix.copy(o.matrixWorld); } else { x.matrixAutoUpdate = false; const s = o.skeleton, b = s.bones[geo.attributes.skinIndex.getX(0)]; x.matrix.multiplyMatrices(b.matrixWorld, s.boneInverses[geo.attributes.skinIndex.getX(0)]).multiply(o.bindMatrix); } g.add(x); }
    const w = new T.Group(); g.position.set(...md.off); w.add(g);
    if (lit) for (const x of [-.62, .62]) { const s = new T.Sprite(this.M.parla ||= new T.SpriteMaterial({ blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(3.2, 2.9, 2.4), map: canvasTex(128, 128, (g) => { const G = g.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(.12, 'rgba(255,245,225,.55)'); G.addColorStop(.4, 'rgba(255,220,170,.1)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); }) })); s.scale.setScalar(2.3); s.position.set(x * 1.15, .68, md.len / 2); w.add(s); }
    return w;
  }
  strip(s0, l0, l1, y, uvs, mat, seg = 16) {
    const pos = [], uv = [], idx = [], nr = []; const v = new T.Vector3(); const nl = Math.max(1, Math.round(Math.abs(l1 - l0) / 3)); for (let i = 0; i <= seg; i++) for (let j = 0; j <= nl; j++) { const s = s0 + CH * i / seg, l = l0 + (l1 - l0) * j / nl; roadPos(s, l, v, y); pos.push(v.x, v.y, v.z); nr.push(0, 1, 0); uv.push(l / uvs, s / uvs); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < nl; j++) { const a = i * (nl + 1) + j, b = a + nl + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return new T.Mesh(g, mat);
  }
  wallStrip(s0, lat, y0, y1, dir, mat, uvs = 3) {
    const pos = [], uv = [], idx = [], nr = [], v = new T.Vector3(), seg = 12; for (let i = 0; i <= seg; i++) { const s = s0 + CH * i / seg, a = yawAt(s); for (const y of [y0, y1]) { roadPos(s, lat, v, y); pos.push(v.x, v.y, v.z); nr.push(dir * Math.cos(a), 0, -dir * Math.sin(a)); uv.push(s / uvs, y / uvs); } } for (let i = 0; i < seg; i++) { const a = i * 2; dir > 0 ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new T.Mesh(g, mat); return m;
  }
  chunk(i) {
    const s0 = i * CH, g = new T.Group(), M = this.M, z = zoneAt(s0 + CH / 2), lamps = []; const own = []; const place = (o, s, lat, y = 0, ry = 0) => { roadPos(s, lat, o.position, y); o.rotation.y = yawAt(s) + ry; g.add(o); return o; }; const strip = (...a) => { const m = this.strip(...a); g.add(m); own.push(m.geometry); return m; };
    const road = strip(s0, -6, 6, 0, 4, M.yol, 16); road.userData.road = 1; g.userData = { road, lamps, own, z };
    const blocked = s => this.clearZones.some(([a, b]) => s > a && s < b);
    if (z == 2) { for (const d of [1, -1]) { const w = this.wallStrip(s0, -d * 7.4, 0, 6.2, d, M.siva[1]); g.add(w); own.push(w.geometry); strip(s0, d * 6, d * 7.4, .22, 3, M.kaldirim); const k = this.wallStrip(s0, d * 6, 0, .22, -d, M.trim); g.add(k); own.push(k.geometry); } const c = strip(s0, 7.5, -7.5, 6.2, 4, M.siva[3]); c.geometry.attributes.normal.array.forEach((_, i, a) => { if (i % 3 == 1) a[i] = -1; });
      for (let k = 0; k < 4; k++) { const s = s0 + 4 + k * 8, dead = rnd(s) > .8; const o = new T.Mesh(this.tl ||= box(.3, .08, 1.6, 0, 0, 0), dead ? M.lambaOlu : M.tunelIsik); place(o, s, 0, 6.1); if (!dead) { const p = roadPos(s, 0, new T.Vector3(), 5.9); p.tun = 1; lamps.push(p); } } return this.addChunk(i, g); }
    for (const d of [1, -1]) { strip(s0, d > 0 ? 6 : -10, d > 0 ? 10 : -6, .15, 3.2, M.kaldirim); const k = this.wallStrip(s0, d * 6, 0, .15, -d, M.trim, 1.2); g.add(k); own.push(k.geometry); }
    if (z == 0) for (const d of [1, -1]) for (let b = 0; b < 2; b++) { const s = s0 + 8 + b * 16, id = Math.floor(rnd(s * 1.3 + d * 7) * 9), P = this.protos[id]; const h = new T.Group(); for (const [ge, m] of P.parts) h.add(new T.Mesh(ge, m)); if (P.sign >= 0 && rnd(s + d) > .35) { const sg = new T.Mesh(this.sg ||= new T.PlaneGeometry(3, .94), M.signs[P.sign]); sg.position.set(P.sx, 3.4, .32); h.add(sg); } place(h, s, d * 10.1, .1, d > 0 ? -Math.PI / 2 : Math.PI / 2); }
    else { for (const d of [1, -1]) strip(s0, d > 0 ? 10 : -60, d > 0 ? 60 : -10, .05, 6, M.toprak, 8); for (const d of [1, -1]) for (let k = 0; k < 11; k++) { const s = s0 + rnd(i * 17 + k + d * 3) * CH, lat = d * (11.5 + rnd(i * 5 + k * 3 + d) ** 1.6 * 34); const t = new T.Mesh(this.trees[k % 3], M.agac); t.scale.setScalar(.9 + rnd(k + i * 7) * .8); place(t, s, lat, 0, rnd(k * 9 + i) * 6); } for (const d of [1, -1]) { for (let k = 0; k < 4; k++) { const o = new T.Mesh(this.fp ||= box(.08, 1.1, .08, 0, .55, 0), M.metal); place(o, s0 + k * 8, d * 9.9, .1); } for (const y of [.55, 1.05]) { const f = this.wallStrip(s0, d * 9.9, y, y + .05, -d, M.metal); g.add(f); own.push(f.geometry); } } }
    // lambalar: orman yolunda seyrek
    for (let k = 0; k < 2; k++) { const d = k ? 1 : -1, s = s0 + 8 + k * 16; if (z == 1 && rnd(i * 3 + k) > .45) continue; const dead = rnd(s * 2.1) > .9; const o = new T.Group(); o.add(new T.Mesh(this.lampG, M.metal)); const hd = new T.Mesh(this.lampHead, dead ? M.lambaOlu : M.lamba); o.add(hd); if (!dead) { const c = new T.Mesh(this.coneG, M.koni); o.add(c); const gl = new T.Sprite(M.yansi); gl.scale.set(1.5, 2.6, 1); gl.position.set(-1.95, 7.1, 0); gl.layers.set(3); o.add(gl); } place(o, s, d * 6.5, .15, d > 0 ? 0 : Math.PI); if (!dead) { const p = roadPos(s, d * 4.55, new T.Vector3(), 7.2); p.o = o; lamps.push(p); } }
    if (z == 0) for (const d of [1, -1]) for (let k = 0; k < 3; k++) { const s = s0 + 5 + k * 10.5; if (rnd(s * 3.3 + d) > .5 || (d > 0 && blocked(s))) continue; const pc = place(this.makeCar(Math.floor(rnd(s) * 5), false), s, d * 4.95, 0, d > 0 ? Math.PI : 0); pc.userData.park = s; pc.userData.plat = d * 4.95; }
    if (z == 0) { // rögar buharı ve yanıp sönen sarı ışık
      if (rnd(i * 5.3 + 1) < .34) { const s = s0 + 20, lat = rnd(i * 2.2) < .5 ? -3.2 : 3.9; const lid = new T.Mesh(this.lid ||= new T.CylinderGeometry(.34, .34, .02, 24), M.metal); place(lid, s, lat, .008); g.userData.steam = []; for (let k = 0; k < 7; k++) { const p = new T.Sprite(this.steamM().clone()); p.userData.k = k / 7; p.userData.b = roadPos(s, lat, new T.Vector3(), .1); g.add(p); g.userData.steam.push(p); } }
      if (rnd(i * 7.9 + 4) < .2) { const o = new T.Group(), w = new T.Mesh(this.wire ||= new T.CylinderGeometry(.012, .012, 20, 5).rotateZ(Math.PI / 2), M.metal); w.position.y = 6.1; o.add(w); const b = new T.Mesh(this.bx ||= new T.BoxGeometry(.32, .9, .28), M.metal); b.position.y = 5.55; o.add(b); const l = new T.Mesh(this.bl ||= new T.SphereGeometry(.1, 16, 12), M.sari ||= new T.MeshBasicMaterial({ color: 0xffaa00 })); l.position.set(0, 5.55, .13); o.add(l); const q = new T.Sprite(M.sariP ||= new T.SpriteMaterial({ map: M.yansi.map, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); q.scale.setScalar(1.5); q.position.set(0, 5.55, .2); o.add(q); const rr = q.clone(); rr.scale.set(2, 3.4, 1); rr.layers.set(3); o.add(rr); place(o, s0 + 27, 0); } }
    return this.addChunk(i, g);
  }
  steamM() { return this._sm ||= new T.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0, color: 0xb59a80, map: canvasTex(128, 128, (g) => { for (let k = 0; k < 26; k++) { const x = 64 + (rnd(k) - .5) * 62, y = 64 + (rnd(k + 40) - .5) * 62, r = 12 + rnd(k + 80) * 24, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, 'rgba(255,255,255,.16)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); } }) }); }
  addChunk(i, g) { g.traverse(o => { if (o.isMesh && !o.userData.road) o.receiveShadow = true; }); g.userData.road.receiveShadow = true; this.scene.add(g); g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; }); this.chunks.set(i, g); }
  dropAll() { for (const i of [...this.chunks.keys()]) this.drop(i); }
  drop(i) { const g = this.chunks.get(i); this.scene.remove(g); g.userData.own.forEach(o => o.dispose()); this.chunks.delete(i); }
  update(dt, s, cam, vel, fear) {
    this.time += dt; const a = Math.floor((s - 50) / CH), b = Math.floor((s + this.Q.dist) / CH); for (const i of this.chunks.keys()) if (i < a || i > b) this.drop(i); let made = 0; for (let i = Math.max(0, a); i <= b; i++) if (!this.chunks.has(i) && (made < 1 || i < a + 4)) { this.chunk(i); made++; }
    // en yakın lambalar
    const L = []; for (const g of this.chunks.values()) for (const p of g.userData.lamps) L.push([p.distanceToSquared(cam), p]); L.sort((x, y) => x[0] - y[0]); const v = new T.Vector3();
    this.lights.forEach((l, i) => { const e = L[i]; if (!e) { l.intensity = 0; return; } const p = e[1], fade = Math.min(1, Math.max(0, (this.lights.length * 13 + 8 - Math.sqrt(e[0])) / 14)); l.position.copy(p); l.target.position.set(p.x, 0, p.z); l.color.setHex(p.tun ? 0xff8a3c : 0xffb478); const fl = this.flick ? (Math.sin(this.time * 47 + i * 9) > .1 ? 1 : .08) : 1; l.intensity = (this.black ? 0 : 1) * (p.tun ? 95 : 175) * fade * fl; });
    if (this.wasB !== this.black) { this.wasB = this.black; this.M.cam.emissiveIntensity = this.black ? .02 : 1.15; for (const m of this.M.signs) m.opacity = this.black ? 0 : 1; } this.M.lamba.color.setRGB(9, 5.6, 2.7).multiplyScalar(this.black ? 0 : this.flick ? (Math.sin(this.time * 47) > .1 ? 1 : .1) : 1); this.M.koni.uniforms.a.value = this.black ? 0 : .055; this.M.yansi.opacity = this.black ? 0 : 1;
    for (let i = 0; i < 6; i++) this.rainU.lp.value[i].copy(L[i] && !this.black ? L[i][1] : v.set(0, -99, 0)); const inT = zoneAt(s) == 2; this.rainA = (this.rainA ?? 1) + ((inT ? 0 : 1) - (this.rainA ?? 1)) * Math.min(1, dt * 2.5); this.rainU.a.value = this.rainA * (this.storm > 1 ? 1.5 : 1); this.rainU.t.value = this.time; this.rainU.c.value.copy(cam); this.rainU.v.value.copy(vel).multiplyScalar(-1); this.roadU.uT.value = this.time; this.rain.visible = this.rainA > .02;
    for (const g of this.chunks.values()) if (g.userData.steam) for (const p of g.userData.steam) { const u = p.userData, a = (this.time * .16 + u.k) % 1; p.position.copy(u.b); p.position.x += Math.sin(this.time * .7 + u.k * 9) * .2 * a + a * .5; p.position.y += a * 2.6; p.scale.setScalar(.5 + a * 2.1); p.material.rotation = u.k * 6 + a; p.material.opacity = Math.sin(a * Math.PI) * (this.black ? .1 : .34); p.updateMatrix(); p.updateMatrixWorld(); }
    if (this.M.sari) { const on = !this.black && Math.sin(this.time * 4.4) > 0 ? 1 : 0; this.M.sari.color.setRGB(.25 + on * 11, .1 + on * 5.4, 0); this.M.sariP.color.setRGB(on * 3.4, on * 1.5, 0); }
    // şimşek
    this.nextL = (this.nextL ?? 14) - dt; if (this.nextL < 0) { this.nextL = (16 + Math.random() * 28) / (this.storm || 1); this.lt = 1; this.onThunder?.(); } this.lt = Math.max(0, (this.lt || 0) - dt * 1.7); const f = this.lt > 0 ? this.lt * (Math.sin(this.time * 60) > -.2 ? 1 : .25) : 0; this.moon.intensity = f * 3.4 * (inT ? 0 : 1); this.rainU.fl.value = f; this.scene.background.setRGB(.0065 + f * .16, .009 + f * .19, .015 + f * .27); this.scene.fog.color.setRGB(.009 + f * .05, .0125 + f * .06, .02 + f * .09); this.scene.fog.density = this.fogBase * (zoneAt(s) == 1 ? 1.5 : 1);
    if (this.traffic) for (const t of this.traffic) { t.s -= t.v * dt; if (t.s < s - 40) { t.wait = (t.wait ?? Math.random() * 9) - dt; t.g.visible = false; if (t.wait < 0 && !this.noTraffic) { t.s = s + 230; t.wait = 4 + Math.random() * 16; t.v = 11 + Math.random() * 6; } } else { t.g.visible = true; roadPos(t.s, -1.85, t.g.position); t.g.rotation.y = yawAt(t.s); } }
  }
  renderReflection(cam) {
    const r = this.r, V = this.vcam, p = new T.Vector3().setFromMatrixPosition(cam.matrixWorld), d = new T.Vector3(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion())), up = new T.Vector3(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion())); if (p.y < .05) return;
    V.position.set(p.x, -p.y, p.z); V.up.set(up.x, -up.y, up.z).multiplyScalar(-1); V.up.set(-V.up.x, -V.up.y, -V.up.z); V.up.set(up.x, -up.y, up.z); V.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); V.far = 230; V.near = .1; V.updateMatrixWorld(); V.projectionMatrix.copy(cam.projectionMatrix); V.layers.set(L_EXT); V.layers.enable(3);
    this.texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(V.projectionMatrix).multiply(V.matrixWorldInverse);
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 0)).applyMatrix4(V.matrixWorldInverse), c = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = V.projectionMatrix.elements, q = new T.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; V.projectionMatrixInverse.copy(V.projectionMatrix).invert();
    for (const g of this.chunks.values()) g.userData.road.visible = false; const o = r.getRenderTarget(); r.setRenderTarget(this.reflRT); r.clear(); r.render(this.scene, V); r.setRenderTarget(o); for (const g of this.chunks.values()) g.userData.road.visible = true;
  }
}
