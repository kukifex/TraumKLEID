/* haar.js - hair: soft locks that follow the head and then fall freely, a braided crown, all in the frame of the figure. */
import * as THREE from '../lib/three.module.js';
import { GLSL_WIEGE } from './stoff.js';

// head, same numbers as the sculpture
const KY = [-.505, -.49, -.465, -.43, -.37, -.30, -.22, -.12, 0, .10, .20, .30, .38, .44, .48, .505], KW = [.012, .070, .124, .176, .238, .286, .322, .346, .356, .354, .340, .300, .240, .172, .100, .012],
    KF = [.262, .312, .340, .354, .362, .370, .380, .388, .394, .396, .384, .345, .278, .195, .105, 0], KB = [-.225, -.185, -.13, -.065, .045, .160, .28, .365, .425, .445, .435, .395, .325, .24, .145, .01], H = .222;
const MIT = new THREE.Vector3(0, 1.677, .030), DR = new THREE.Vector3(0, 1.590, -.004), ROT = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(13 * Math.PI / 180, -24 * Math.PI / 180, 5 * Math.PI / 180, 'YXZ'));
const kv = (y, V) => { let i = 0; while (i < KY.length - 2 && y > KY[i + 1]) { i++; } const s = Math.min(1, Math.max(0, (y - KY[i]) / (KY[i + 1] - KY[i]))); return V[i] + (V[i + 1] - V[i]) * s; };
/** head frame -> figure */
export const welt = v => v.clone().multiplyScalar(H).add(MIT).sub(DR).applyMatrix4(ROT).add(DR);
export const richt = v => v.clone().transformDirection(ROT);
/** pushes a point (head frame) out to the skull + abstand */
function schaedel(p, abstand) {
    // solve along the ray from an inner centre
    const c = new THREE.Vector3(0, .10, -.02), d = p.clone().sub(c).normalize(); let lo = 0, hi = 1.2;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = c.clone().addScaledVector(d, m), w = kv(q.y, KW), f = kv(q.y, KF), b = kv(q.y, KB), cz = (f - b) / 2, t = Math.max(.01, (f + b) / 2); const r = Math.abs(q.y) > .505 ? 2 : Math.pow(Math.abs(q.x) / w, 2.15) + Math.pow(Math.abs(q.z - cz) / t, 2.15); if (r < 1) { lo = m; } else { hi = m; } }
    return c.addScaledVector(d, lo + abstand);
}
function rnd(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function baueHaar() {
    const R = rnd(7), pos = [], nor = [], tan = [], str = [], idx = [], V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    /* a lock: points (figure frame), widths, flatness; str = [across 0..1, along 0..1, random, freedom to move] */
    function locke(punkte, breite, flach, nach, zufall, frei0 = .35, seg = 72, um = 9) {
        const k = new THREE.CatmullRomCurve3(punkte, false, 'centripetal'), P = k.getPoints(seg), n0 = pos.length / 3; let N = nach.clone();
        for (let i = 0; i <= seg; i++) {
            const t = i / seg, T = P[Math.min(seg, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (i > 0 && typeof nach.y === 'number') { /* carry the frame along */ } N.addScaledVector(T, -N.dot(T)).normalize(); const S = T.clone().cross(N);
            const b = breite * Math.min(1, .35 + t * 5) * Math.pow(Math.max(0, 1 - Math.pow(t, 3.2)), .75) + .0004;
            for (let j = 0; j <= um; j++) { const a = j / um * 6.28318, c = Math.cos(a), s = Math.sin(a), q = P[i].clone().addScaledVector(S, c * b).addScaledVector(N, s * b * flach), m = S.clone().multiplyScalar(c * flach).addScaledVector(N, s).normalize(); pos.push(q.x, q.y, q.z); nor.push(m.x, m.y, m.z); tan.push(T.x, T.y, T.z); str.push(j / um, t, zufall, Math.max(0, (t - frei0) / (1 - frei0))); }
        }
        for (let i = 0; i < seg; i++) { for (let j = 0; j < um; j++) { const a = n0 + i * (um + 1) + j, b = a + um + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    }
    const SCH = .05;                                    // side parting, on her left
    const ansatz = z => schaedel(V3(SCH + (z < .1 ? (.1 - z) * -.12 : 0), .47, z), .02);
    const lauf = [];                                    // for the crown and the jewels
    function straehne(seite, u, lage, o = {}) {
        // u 0 = front hairline .. 1 = back of the head; path over the skull to the nape, then free
        const z0 = .300 - .62 * u, w0 = ansatz(z0); w0.x += seite * .006; const off = .028 + lage * .020;
        const zielZ = .195 - .60 * u, pts = [w0];
        const hoehen = [.36, .22, .08, -.06, -.20, -.32];
        hoehen.forEach((y, i) => { const t = (i + 1) / hoehen.length, z = z0 + (zielZ - z0) * Math.pow(t, .8) - (u < .25 ? .10 * t * t : 0), x = seite * kv(y, KW) * (1.2 - .25 * u); const p = schaedel(V3(x, y, z), off + .035 * Math.sin(t * 3.1) + (i > 3 ? .015 * (i - 3) : 0)); if (i > 2) { p.x += seite * .01; } pts.push(p); });
        const W = pts.map(welt), ende = W[W.length - 1]; const vorn = o.vorn, lang = o.lang || (.62 + .16 * R()), wel = .016 + .012 * R(), ph = (o.ph === undefined ? 0 : o.ph) + seite * 1.1 + lage * .5 + (R() - .5) * 1.1 + u * 1.5, seg = 10, freq = 9 + 1.0 * R();
        const zx = vorn ? seite * (.092 + .03 * (o.q || 0)) : seite * (.030 + .10 * (1 - u) + .02 * R()), zz = vorn ? .098 + .012 * lage : -.125 - .030 * lage - .03 * R();
        for (let i = 1; i <= seg; i++) { const t = i / seg, y = ende.y - lang * t, s = Math.min(1, t * 3.4), g = s * s * (3 - 2 * s); let x = ende.x + (zx - ende.x) * g, z = ende.z + (zz - ende.z) * g;
            if (vorn && t < .4) { z += .02 * Math.sin(t * 7.8); } x += Math.sin(t * freq + ph) * wel * s * (1 + t); z += Math.cos(t * freq * .9 + ph) * wel * .7 * s; if (!vorn) { z -= .05 * t * t; x += seite * .06 * t * t; } else { const br = Math.max(0, 1 - Math.abs(y - 1.30) / .12); z += .022 * br; x += seite * .01 * t; } W.push(V3(x, y, z)); }
        return W;
    }
    const raus = (W, s) => { const m = welt(V3(0, .1, 0)); return W[2].clone().sub(m).normalize(); };
    // three layers: broad ones below, fine ones above
    for (const s of [-1, 1]) {
        for (let l = 0; l < 3; l++) { const n = [15, 17, 13][l]; for (let i = 0; i < n; i++) { const u = Math.min(1, Math.max(0, (i + .5 * R()) / n)), W = straehne(s, u, l); locke(W, [.026, .019, .012][l] * (1 + .3 * R()), .38, raus(W, s), R()); } }
        // over the shoulder to the front: much on her left, a little on her right
        const q = s > 0 ? 11 : 3; for (let i = 0; i < q; i++) { const W = straehne(s, .02 + .20 * i / q, 2.2 + (i % 3) * .35, { vorn: true, q: s > 0 ? (i / q * 2 - 1) : 0, lang: s > 0 ? .42 + .12 * R() : .25 + .07 * R(), ph: i * .12 }); locke(W, .013 + .006 * R(), .5, raus(W, s), R(), .4); }
        // fine single hairs
        for (let i = 0; i < 110; i++) { const f = i < (s > 0 ? 26 : 6), W = straehne(s, f ? .03 + .2 * R() : R(), 2.6 + R() * .9, f ? { vorn: true, q: R() * 2 - 1, lang: (s > 0 ? .34 : .20) + .20 * R() } : { lang: .55 + .3 * R() }); for (let k = 3; k < W.length; k++) { W[k].x += (R() - .5) * .011; W[k].z += (R() - .5) * .009; } locke(W, .0006 + .0006 * R(), .9, raus(W, s), R(), .3, 56, 3); }
        // little hairs that frame the face
        for (let i = 0; i < 4; i++) { const z0 = .30 - i * .02, a = schaedel(V3(SCH + s * (.10 + .07 * i), .345 - i * .03, .34 - i * .03), .02), b = schaedel(V3(s * (.30 + .02 * i), .15, .26 - .03 * i), .035), c = schaedel(V3(s * .36, -.05, .20 - .03 * i), .040), d = V3(s * (.355 + .02 * i), -.26, .22), e = V3(s * (.30 + .05 * i), -.44 - .06 * i, .25 - .02 * i), W = [a, b, c, d, e].map(welt); W.push(W[4].clone().add(V3(s * (.012 + .008 * i), -.05 - .02 * i, .006))); locke(W, .0048 - i * .0007, .55, raus(W, s), R(), .3, 36, 5); }
    }
    // cap under everything, so that no skin shines through
    { const n0 = pos.length / 3, A = 40, B = 18; for (let i = 0; i <= B; i++) { for (let j = 0; j <= A; j++) { const w = j / A * 6.28318, vorn = Math.pow(Math.max(0, Math.cos(w)), 1.0), seitl = Math.abs(Math.sin(w)), y1 = .315 * Math.pow(vorn, .6) - .24 * (1 - Math.pow(vorn, .6)) - .06 * seitl * (vorn > 0 ? 0 : 1); const y = .50 + (y1 - .50) * i / B, p = schaedel(V3(Math.sin(w) * .4 * Math.max(.05, i / B), y, Math.cos(w) * .4 * Math.max(.05, i / B)), .016), q = welt(p), m = q.clone().sub(welt(V3(0, .1, 0))).normalize(), T = V3(Math.sin(w), -.8, -.2).normalize(); pos.push(q.x, q.y, q.z); nor.push(m.x, m.y, m.z); tan.push(T.x, T.y, T.z); str.push(j / 3, i / B, .4, 0); } }
      for (let i = 0; i < B; i++) { for (let j = 0; j < A; j++) { const a = n0 + i * (A + 1) + j, b = a + A + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } } }
    // braided crown: three strands around each other
    const kranz = []; for (let i = 0; i <= 120; i++) { const w = i / 120 * 6.28318, y = .30 + .055 * Math.cos(w); kranz.push(welt(schaedel(V3(Math.sin(w) * .4, y, Math.cos(w) * .4), .058))); }
    const mitte = welt(V3(0, .28, 0)), hoch = richt(V3(0, 1, 0));
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 360; i++) { const f = i / 360 * 120, a = Math.min(119, f | 0), p = kranz[a].clone().lerp(kranz[a + 1], f - a), aus = p.clone().sub(mitte); aus.addScaledVector(hoch, -aus.dot(hoch)).normalize(); const ph = i / 360 * 6.28318 * 11 + k * 2.0944; p.addScaledVector(hoch, Math.sin(ph) * .0085).addScaledVector(aus, Math.sin(ph * 2) * .0050); pts.push(p); }
        const n0 = pos.length / 3, um = 7; for (let i = 0; i <= 360; i++) { const T = pts[Math.min(360, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), aus = pts[i].clone().sub(mitte).normalize(), N = aus.addScaledVector(T, -aus.dot(T)).normalize(), S = T.clone().cross(N); for (let j = 0; j <= um; j++) { const a = j / um * 6.28318, c = Math.cos(a), s = Math.sin(a); pos.push(pts[i].x + (S.x * c + N.x * s * .8) * .0088, pts[i].y + (S.y * c + N.y * s * .8) * .0088, pts[i].z + (S.z * c + N.z * s * .8) * .0088); nor.push(S.x * c + N.x * s, S.y * c + N.y * s, S.z * c + N.z * s); tan.push(T.x, T.y, T.z); str.push(j / um * .8, i / 40, .5 + k * .15, 0); } }
        for (let i = 0; i < 360; i++) { for (let j = 0; j < um; j++) { const a = n0 + i * (um + 1) + j, b = a + um + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('laengs', new THREE.Float32BufferAttribute(tan, 3)); g.setAttribute('str', new THREE.Float32BufferAttribute(str, 4)); g.setIndex(idx);
    return { geo: g, kranz };
}

const BEWEG = `attribute vec4 str; uniform float uZeit; uniform vec3 uHaar; ${GLSL_WIEGE}
    vec3 haarPunkt(vec3 p) { float f = str.w * str.w; float a = -uHaar.x * f; vec3 q = vec3(p.x * cos(a) + p.z * sin(a), p.y, -p.x * sin(a) + p.z * cos(a)); float w = uZeit * 1.1 + str.z * 5. - str.y * 3.4; q.x += (sin(w) * .012 + sin(w * .47 + p.y * 4.) * .016 + uHaar.y * .05) * f; q.z += (cos(w * .83) * .010 - .010 - abs(uHaar.x) * .06) * f; q.y += abs(uHaar.x) * .05 * f; return wiege(q); }`;
export function machHaar(gemein) {
    const u = { uHell: { value: new THREE.Color('#e9e6ff') }, uTief: { value: new THREE.Color('#8f86c4') }, uHaar: { value: new THREE.Vector3() }, ...gemein };
    const m = new THREE.MeshStandardMaterial({ roughness: .45, metalness: 0, side: THREE.DoubleSide }); m.userData.u = u;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 laengs; varying vec3 vT; varying vec4 vS; ${BEWEG}`).replace('#include <begin_vertex>', 'vec3 transformed = haarPunkt(position); vT = normalize(normalMatrix * laengs); vS = str;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vT; varying vec4 vS; uniform vec3 uHell, uTief; uniform sampler2D tRausch; float glanzH(vec3 T, vec3 V, vec3 L, float n) { vec3 H = normalize(L + V); float d = dot(T, H); return smoothstep(-1., 0., d) * pow(sqrt(max(0., 1. - d * d)), n); }`)
            .replace('#include <color_fragment>', `float f1 = texture2D(tRausch, vec2(vS.x * .55 + vS.z * 7.3, vS.y * .06 + vS.z)).a, f2 = texture2D(tRausch, vec2(vS.x * 1.7 + vS.z * 3.1, vS.y * .04)).a, faser = f1 * .55 + f2 * .45;
                float tiefe = smoothstep(-.05, .55, faser); vec3 hf = mix(uTief, uHell, clamp(.18 + .75 * tiefe * (.75 + .5 * vS.z) + .18 * smoothstep(.3, 1., vS.y), 0., 1.)); diffuseColor.rgb = hf * hf * .72;`)
            .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + cross(normal, normalize(vT)) * (faser - .5) * .75);')
            .replace('#include <aomap_fragment>', `{ vec3 V = normalize(vViewPosition), T = normalize(vT + normal * (faser - .5) * .35), T2 = normalize(vT + normal * (.22 + (f2 - .5) * .5)); vec3 g = vec3(0.);
                #pragma unroll_loop_start
                for (int i = 0; i < NUM_DIR_LIGHTS; i++) { g += directionalLights[i].color * (glanzH(T, V, directionalLights[i].direction, 90.) * .10 + uHell * glanzH(T2, V, directionalLights[i].direction, 22.) * .055) * (.35 + .65 * saturate(dot(normal, directionalLights[i].direction) + .3)); }
                #pragma unroll_loop_end
                reflectedLight.directSpecular = reflectedLight.directSpecular * .12 + g * smoothstep(.1, .7, faser) * 1.5; reflectedLight.indirectSpecular *= .35; float k = .55 + .45 * smoothstep(.0, .5, faser); reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= k; }`); };
    const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); d.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEWEG).replace('#include <begin_vertex>', 'vec3 transformed = haarPunkt(position);'); };
    return { stoff: m, schatten: d };
}
