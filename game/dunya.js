// Dünya: çarşı yapısı (ışık haritalı), eşya örnekleri, gökyüzü. Işık Blender'da pişti, eşyalar güneş/gök örnekleriyle aydınlanır.
import * as T from './three.min.js';
const bin = async u => (await fetch(u)).arrayBuffer(), js = async u => (await fetch(u)).json();
export const LIGHT = `uniform vec3 sun; const vec3 SUNC=vec3(1.75,1.42,1.02),SKYC=vec3(.62,.8,1.08),BNC=vec3(.52,.42,.31);
vec3 shade(vec3 a,vec3 n,vec3 v,float sv,float kv,float ao,float metal,float em){float d=max(dot(n,sun),0.);vec3 amb=(mix(BNC*.75,SKYC,n.y*.5+.5)*(.16+.84*kv)+vec3(.13,.1,.07))*ao;vec3 c=a*(amb+SUNC*d*sv);
vec3 r=reflect(-v,n);vec3 env=mix(vec3(.3,.2,.13),mix(vec3(.95,.86,.72),vec3(.75,.92,1.15),smoothstep(.1,.8,r.y)),smoothstep(-.25,.25,r.y))*(.3+.7*kv);float sp=pow(max(dot(r,sun),0.),40.)*sv;
c=mix(c,a*(env*1.5*ao+amb*.25)+sp*2.,metal);c+=(1.-metal)*sp*.12;return mix(c,a*2.4,em);}
vec3 fogc(vec3 c,float d,vec3 v){float f=1.-exp(-pow(d*.0085,1.6));return mix(c,mix(vec3(.93,.87,.76),vec3(1.05,.92,.7),pow(max(dot(-v,sun),0.),4.)),f*.75);}`;
const PV = `in vec4 color;in vec3 ex;in vec3 iT;in vec2 iL;out vec3 vC,vN,vW,vE;out vec2 vL;
void main(){vec4 w=instanceMatrix*vec4(position,1.);mat3 m=mat3(instanceMatrix);vec3 s=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));vN=normalize(m*(normal/s));vW=w.xyz;vec3 c=pow(color.rgb,vec3(2.2));vC=mix(c,c*iT,color.a);vE=ex;vL=iL;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PF = `in vec3 vC,vN,vW,vE;in vec2 vL;${LIGHT}
void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec3 c=shade(vC,normalize(vN),v,vL.x,vL.y,vE.z,vE.y,vE.x);gl_FragColor=vec4(fogc(c,d,v),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const SF = `uniform vec3 sun;in vec3 vN;in float vS;void main(){gl_FragColor=vec4(.07,.06,.11,vS);}`;
export const lin = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v / 255) ** 2.2);
export class World {
  async init(scene, onStep) {
    this.sc = scene; const step = p => p.then(r => (onStep(), r)); const [c, cb, e, eb, dk, lm] = await Promise.all([js('carsi.json'), bin('carsi.bin'), js('esya.json'), bin('esya.bin'), new T.TextureLoader().loadAsync('doku.webp'), new T.TextureLoader().loadAsync('isik.jpg')].map(step));
    this.d = c; this.sun = new T.Vector3(...c.sun); this.uni = { sun: { value: this.sun } };
    // kaplama dizisi
    const S = 512, n = dk.image.height / S, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(S * S * 4 * n);
    for (let i = 0; i < n; i++) { x.setTransform(1, 0, 0, -1, 0, S); x.drawImage(dk.image, 0, i * S, S, S, 0, 0, S, S); data.set(x.getImageData(0, 0, S, S).data, i * S * S * 4); }
    const ta = new T.DataArrayTexture(data, S, S, n); ta.colorSpace = T.SRGBColorSpace; ta.wrapS = ta.wrapT = T.RepeatWrapping; ta.magFilter = T.LinearFilter; ta.minFilter = T.LinearMipmapLinearFilter; ta.generateMipmaps = true; ta.anisotropy = 4; ta.needsUpdate = true; ta.onUpdate = () => { ta.image.data = null; };
    lm.colorSpace = T.SRGBColorSpace; lm.minFilter = lm.magFilter = T.LinearFilter; lm.generateMipmaps = false;
    this.mat = new T.ShaderMaterial({ uniforms: { ...this.uni, tx: { value: ta }, lm: { value: lm } }, vertexShader: `in vec2 l;in vec4 c;out vec2 vU,vL;out vec3 vC,vW;flat out float vA;void main(){vU=uv;vL=l;vC=pow(c.rgb/255.,vec3(2.2));vA=c.a;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2DArray tx;uniform sampler2D lm;in vec2 vU,vL;in vec3 vC,vW;flat in float vA;${LIGHT}
void main(){vec4 t=texture(tx,vec3(vU,vA));vec3 a=vA==7.?t.r*mix(vec3(.94,.9,.8),vC,t.g):t.rgb*vC;vec3 L=texture(lm,vL).rgb*3.;vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec3 c=a*(L+vec3(.045,.035,.025));
if(vA==9.){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));float f=pow(1.-abs(dot(n,v)),3.);c+=vec3(.55,.72,.9)*(.1+.6*f)*(.4+L*.5);}
c=fogc(c,d,v);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    for (const h of c.ch) { const g = new T.BufferGeometry(), dv = new DataView(cb), P = new Float32Array(h.v * 3), U = new Float32Array(h.v * 2), L = new Uint16Array(h.v * 2), C = new Uint8Array(h.v * 4); for (let i = 0; i < h.v; i++) { const o = h.o + i * 28; for (let k = 0; k < 3; k++) P[i * 3 + k] = dv.getFloat32(o + k * 4, true); for (let k = 0; k < 2; k++) { U[i * 2 + k] = dv.getFloat32(o + 12 + k * 4, true); L[i * 2 + k] = dv.getUint16(o + 20 + k * 2, true); } for (let k = 0; k < 4; k++) C[i * 4 + k] = dv.getUint8(o + 24 + k); }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('l', new T.BufferAttribute(L, 2, true)); g.setAttribute('c', new T.BufferAttribute(C, 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(cb, h.i, h.k), 1)); g.computeBoundingSphere(); const m = new T.Mesh(g, this.mat); m.matrixAutoUpdate = false; scene.add(m); }
    // eşya ağları
    this.geo = {}; for (const k in e) { const h = e[k], dv = new DataView(eb), P = new Float32Array(h.v * 3), N = new Int8Array(h.v * 3), C = new Uint8Array(h.v * 4), X = new Uint8Array(h.v * 3); for (let i = 0; i < h.v; i++) { const o = h.o + i * 16; for (let q = 0; q < 3; q++) { P[i * 3 + q] = h.lo[q] + dv.getUint16(o + q * 2, true) / 65535 * h.sp[q]; N[i * 3 + q] = dv.getInt8(o + 8 + q); } X[i * 3] = dv.getUint8(o + 6); X[i * 3 + 1] = dv.getUint8(o + 7); X[i * 3 + 2] = dv.getUint8(o + 11); for (let q = 0; q < 4; q++) C[i * 4 + q] = dv.getUint8(o + 12 + q); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('ex', new T.BufferAttribute(X, 3, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(eb.slice(h.i, h.i + h.k * 2)), 1)); g.computeBoundingSphere(); this.geo[k] = g; }
    this.pm = new T.ShaderMaterial({ uniforms: this.uni, vertexShader: PV, fragmentShader: PF });
    this.sm = new T.ShaderMaterial({ uniforms: this.uni, transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `uniform vec3 sun;in vec2 iL;out vec3 vN;out float vS;void main(){vec4 w=instanceMatrix*vec4(position,1.);w.xz-=sun.xz/sun.y*max(w.y,0.);w.y=.015;vN=normal;vS=.55*iL.x;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: SF });
    // sabit örnekler
    this.sets = []; const f = new Float32Array(cb, 0, cb.byteLength >> 2); const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), s = new T.Vector3();
    for (const k in c.ins) { const { o, n } = c.ins[k], b = this.inst(k, n), all = new Float32Array(n * 16), til = new Float32Array(n * 5), sph = new Float32Array(n * 4), bs = this.geo[k].boundingSphere; for (let i = 0; i < n; i++) { const r = o / 4 + i * 10, sc = Math.max(f[r + 4], f[r + 5], f[r + 6]); p.set(f[r], f[r + 1], f[r + 2]); M.compose(p, Q.setFromAxisAngle(up, f[r + 3]), s.set(f[r + 4], f[r + 5], f[r + 6])); M.toArray(all, i * 16); p.copy(bs.center).applyMatrix4(M); sph.set([p.x, p.y, p.z, bs.radius * sc], i * 4); til.set([...lin(f[r + 9]), f[r + 7], f[r + 8]], i * 5); }
      this.sets.push({ b, all, til, sph, n, far: { cami: 999, carsikapisi: 999, cinar: 120, pkemer: 70, pduz: 70, ppanjur: 70, balkon: 80, bayraklar: 80, ampuller: 60 }[k] || Math.min(70, 18 + bs.radius * 42) }); }
    const G = c.grid; this.gr = new Uint8Array(cb, G.o, G.w * G.h * 2); this.fr = new T.Frustum(); this.vm = new T.Matrix4(); this.sp = new T.Sphere();
    const sky = new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...this.uni, t: this.time = { value: 0 } }, vertexShader: `out vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, fragmentShader: `uniform vec3 sun;uniform float t;in vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(1.05,.93,.76),vec3(.3,.58,.98),pow(y,.55));vec2 q=v.xz/(y+.18)*1.6+t*.006;float f=n(q)*.5+n(q*2.1)*.25+n(q*4.3)*.125+n(q*8.7)*.06;c=mix(c,vec3(1.15,1.08,1.),smoothstep(.48,.72,f)*smoothstep(.02,.25,y)*.85);float s=max(dot(v,sun),0.);c+=vec3(1.,.75,.4)*(pow(s,10.)*.35+pow(s,600.)*6.);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  }
  // n örneklik çizim kovası: matris + boya + ışık
  inst(k, n, shadow) { const g = new T.BufferGeometry(), s = this.geo[k]; g.index = s.index; Object.assign(g.attributes, s.attributes); const iT = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3), iL = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('iT', iT); g.setAttribute('iL', iL); const m = new T.InstancedMesh(g, this.pm, n); m.frustumCulled = false; m.count = 0; for (const a of [iT, iL, m.instanceMatrix]) a.setUsage(T.DynamicDrawUsage); this.sc.add(m); const b = { m, iT, iL, n: 0, max: n }; if (shadow) { const q = new T.InstancedMesh(g, this.sm, n); q.instanceMatrix = m.instanceMatrix; q.frustumCulled = false; q.renderOrder = 5; this.sc.add(q); b.s = q; } return b; }
  cull(cam, q) { this.fr.setFromProjectionMatrix(this.vm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const c = cam.position, sp = this.sp; for (const s of this.sets) { let j = 0; const { b, all, til, sph } = s, M = b.m.instanceMatrix.array, F = s.far * q; for (let i = 0; i < s.n; i++) { const x = sph[i * 4], y = sph[i * 4 + 1], z = sph[i * 4 + 2], r = sph[i * 4 + 3]; if (Math.hypot(x - c.x, z - c.z) > F + r) continue; sp.center.set(x, y, z); sp.radius = r; if (!this.fr.intersectsSphere(sp)) continue; for (let k = 0; k < 16; k++) M[j * 16 + k] = all[i * 16 + k]; b.iT.array[j * 3] = til[i * 5]; b.iT.array[j * 3 + 1] = til[i * 5 + 1]; b.iT.array[j * 3 + 2] = til[i * 5 + 2]; b.iL.array[j * 2] = til[i * 5 + 3]; b.iL.array[j * 2 + 1] = til[i * 5 + 4]; j++; } b.m.count = j; b.m.visible = j > 0; if (j) for (const a of [b.m.instanceMatrix, b.iT, b.iL]) { a.clearUpdateRanges(); a.addUpdateRange(0, j * a.itemSize); a.needsUpdate = true; } } }
  light(x, z) { const G = this.d.grid, u = Math.min(G.w - 2, Math.max(0, (x - G.x) / G.s)), v = Math.min(G.h - 2, Math.max(0, (-z - G.y) / G.s)), i = u | 0, j = v | 0, f = u - i, g = v - j, a = (p, q, k) => this.gr[(q * G.w + p) * 2 + k], r = k => ((a(i, j, k) * (1 - f) + a(i + 1, j, k) * f) * (1 - g) + (a(i, j + 1, k) * (1 - f) + a(i + 1, j + 1, k) * f) * g) / 255; return [r(0), r(1)]; }
}
// ---- düzlem geometrisi: yürünür alan ----
export const inside = (R, x, z) => { let c = false; for (const r of R) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if (b > z != e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export const nearest = (R, x, z) => { let m = 1e9, o = [x, z]; for (const r of R) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [d, e] = r[i], u = d - a, v = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))), p = a + u * t, q = b + v * t, k = (p - x) ** 2 + (q - z) ** 2; if (k < m) { m = k; o = [p, q]; } } return o; };
export const hit = (R, x, z, X, Z) => { let m = 1; for (const r of R) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [d, e] = r[i], u = d - a, v = e - b, p = X - x, q = Z - z, k = p * v - q * u; if (Math.abs(k) < 1e-9) continue; const t = ((a - x) * v - (b - z) * u) / k, s = ((a - x) * q - (b - z) * p) / k; if (t > 0 && t < m && s >= 0 && s <= 1) m = t; } return m; };
