/* welt.js - fifteen stages from one kit: painted sky, a big ornament, silhouettes, plants, a mirroring floor and things that float. */
import * as THREE from '../lib/three.module.js';
import { form } from './schmuck.js';
import { WELTEN } from './welten.js';
import { C, TAU, zufall, misch, maleKulisse, maleSeite, maleScheibe, maleLaterne } from './weltbild.js';
const N = `float h2(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 6; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }`;
/** the big paintings: sky, face of the moon, bank of clouds */
const MAL = {
    himmel: `uniform vec3 c0, c1, c2, c3, cw; uniform float wo; void main() { float a = (vU.x - .5) * 6.28318, e = (vU.y - .5) * 3.14159; vec3 d = vec3(sin(a) * cos(e), sin(e), -cos(a) * cos(e)); float y = d.y; vec3 c = mix(c1, c0, smoothstep(.14, .70, y)); c = mix(c2, c, smoothstep(.02, .30, y)); c = mix(c3, c, smoothstep(-.04, .15, y));
        vec2 p = vec2(a * 1.15, e * 2.6); float n = fbm(p * 1.3 + 2. * fbm(p * 1.1 + 4.)), m = fbm(p * 2.4 + 9.); c += c2 * pow(n, 3.) * .9 * smoothstep(-.02, .4, y) + c3 * pow(m * n, 2.2) * .9 * smoothstep(0., .25, y); float w = smoothstep(.48, .86, fbm(vec2(a * 2.1, e * 9.) + 1.6 * fbm(vec2(a * 3., e * 7.)))) * smoothstep(.50, .05, abs(y - .14)); c = mix(c, cw * (.55 + .5 * m), w * wo); gl_FragColor = vec4(c, 1.); }`,
    mond: `void main() { vec2 q = (vU - .5) * 2.08; float l = length(q); vec2 p = q / (1. + .25 * sqrt(max(0., 1. - l * l))); float m = smoothstep(.42, .66, fbm(p * 1.9 + 5.2)), k = fbm(p * 9.); float kr = 0.; for (int i = 0; i < 34; i++) { float f = float(i); vec2 c = vec2(h2(vec2(f, 1.)), h2(vec2(f, 7.))) * 1.9 - .95; float R = .012 + .055 * pow(h2(vec2(f, 3.)), 3.), d = length(p - c) / R; float an = atan(p.y - c.y, p.x - c.x); kr += .13 * smoothstep(1., .1, d) + .10 * smoothstep(5.5, .6, d) * smoothstep(.45, .8, vn(vec2(an * 3.5, f))) * step(.02, R); }
        float m2 = smoothstep(.40, .70, fbm(p * 3.6 + 1.2)); vec3 c = mix(vec3(1., .965, .90), vec3(.70, .68, .84), m * .60 + m2 * .14) * (.84 + .30 * k) + kr * vec3(1., .97, .9); c *= 1. - .30 * pow(l, 5.); float a = smoothstep(1., .988, l); gl_FragColor = vec4(c * a, a); }`,
    wolke: `void main() { vec2 p = vU * vec2(5., 2.6); float n = fbm(p + 1.4 * fbm(p * 1.3 + 3.)), f = smoothstep(.0, .22, vU.x) * smoothstep(1., .78, vU.x) * smoothstep(.02, .30, vU.y), a = smoothstep(.30, .72, n + .42 - vU.y * .85) * f; float l = smoothstep(.2, .8, fbm(p * 1.7 + 8.) + vU.y * .55); gl_FragColor = vec4(l, l * l, 0., a * smoothstep(1., .72, vU.y)); }`
};
function malstoff(r, f, u) { const L = r.malstoffe = r.malstoffe || new Map(); let m = L.get(f); if (!m) { m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; varying vec2 vU;' + N + f, uniforms: u, depthTest: false, blending: THREE.NoBlending }); L.set(f, m); } for (const k in u) { m.uniforms[k].value = u[k].value; } return m; }          // every program is translated once only
/** the same materials, empty, for the translation beforehand (atelier.js, waermeVor) */
export const malstoffe = r => { const c = () => ({ value: C('#ffffff') }); return [malstoff(r, MAL.himmel, { c0: c(), c1: c(), c2: c(), c3: c(), cw: c(), wo: { value: 0 } }), malstoff(r, MAL.mond, {}), malstoff(r, MAL.wolke, {})]; };
/** draws a shader once into a texture */
export function backe(r, b, h, f, u = {}, opt = {}) {
    if (r.leicht) { b >>= 1; h >>= 1; }
    const z = new THREE.WebGLRenderTarget(b, h, { depthBuffer: false, type: opt.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: opt.wrap || THREE.ClampToEdgeWrapping, wrapT: opt.wrap || THREE.ClampToEdgeWrapping, anisotropy: 4 });
const m = malstoff(r, f, u);
    const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); s.add(q); const alt = r.getRenderTarget(); r.setRenderTarget(z); r.render(s, new THREE.Camera()); r.setRenderTarget(alt); q.geometry.dispose(); z.texture.dispose = () => z.dispose(); return z.texture;
}
/** tileable noise in four channels; a = fine fibres */
export function rauschen() {
    const S = 256, d = new Uint8Array(S * S * 4); let s = 12345; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const lage = (nx, ny) => { const t = Array.from({ length: nx * ny }, R); return (x, y) => { const u = x / S * nx, v = y / S * ny, i = u | 0, j = v | 0, f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), q = (m, n) => t[(n % ny) * nx + m % nx]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
    for (let c = 0; c < 4; c++) { const L = c < 3 ? [4, 8, 16, 32, 64].map(n => lage(n, n)) : [lage(64, 4), lage(128, 8), lage(32, 4), lage(256, 16)], G = c < 3 ? [.5, .25, .13, .07, .05] : [.35, .3, .2, .15]; for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) { let v = 0; for (let k = 0; k < L.length; k++) { v += L[k](x, y) * G[k]; } v = (v - .5) * 1.7 + .5; d[(y * S + x) * 4 + c] = Math.max(0, Math.min(255, v * 255)); } } }
    const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), VU = 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const VORMAL = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };        // colours already multiplied by alpha
const flach = (t, o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...VORMAL, uniforms: { t: { value: t }, a: { value: o.a === undefined ? 1 : o.a }, h: { value: o.hell || 1 }, uTon: o.g.uTon, uZeit: o.g.uZeit, wind: { value: o.wind || 0 }, d: { value: o.d || 0 }, weich: { value: o.weich || 0 } },
    vertexShader: 'varying vec2 vU; uniform float uZeit, wind, d; void main() { vU = uv; vec3 p = position; p.x += wind * sin(uZeit * .5 + d + uv.x * 5. - uv.y * 2.) * .012 * uv.x; p.y += wind * sin(uZeit * .43 + uv.x * 6. + d) * .005; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec2 vU; uniform sampler2D t; uniform float a, h, weich; uniform vec3 uTon; void main() { vec4 c = texture2D(t, vU, weich); if (weich > 1.) { vec2 p = vec2(.0045, .009); c = c * .4 + (texture2D(t, vU + p, weich) + texture2D(t, vU - p, weich) + texture2D(t, vU + vec2(p.x, -p.y), weich) + texture2D(t, vU + vec2(-p.x, p.y), weich)) * .15; } gl_FragColor = vec4(c.rgb * uTon * h * a, c.a * a); }' });

/* floor: one small program per kind (ART), noise comes from a picture. One program for all kinds took the Windows shader compiler so long
   that the browser gave up the graphics process. 0 water 1 ice 2 stone 3 marble 4 sand 5 parquet 6 leaves */
const BODEN = `varying vec3 vP; varying vec4 vS; uniform sampler2D sp, tStein, tRausch; uniform float uZeit, glanz; uniform vec3 uMond, F0, F1, FL, F2, HR, HT, uTon, LK;
    float linie(float v, float b) { float f = fwidth(v) * 1.2; return smoothstep(b + f, b, abs(v)); }
    vec4 ra(vec2 q) { return texture2D(tRausch, q); }
    float licht(vec2 q) { return pow(1. - abs(ra(q * .16 + uZeit * .006).r + ra(q * .23 - uZeit * .005).g - 1.), 9.); }        // moving net of light under water
    void main() { float r = length(vP.xz); vec3 V = normalize(cameraPosition - vP); const float R0 = 1.86; float nah = smoothstep(R0 + .012, R0 - .012, r); vec2 q = vP.xz;
        vec2 w = (ra(q * .11 + uZeit * vec2(.004, .006)).rg - .5) * .75 + (ra(q * .33 - uZeit * vec2(.010, .004)).gb - .5) * .4; w += q / max(r, .1) * sin(r * 15. - uZeit * 1.5) * exp(-(r - R0) * .9) * .06; w *= 1. - nah;
        #if ART == 1
            w *= .14;
        #elif ART > 1
            w *= .4;
        #endif
        float fr = .04 + .96 * pow(1. - max(0., V.y), 5.); vec2 s = vS.xy / vS.w + w * vec2(.05, .16) * min(1., 6. / vS.w); vec3 sb = texture2D(sp, s).rgb, sb2 = (texture2D(sp, s + vec2(.0035, .002)).rgb + texture2D(sp, s + vec2(-.0035, .004)).rgb + texture2D(sp, s + vec2(.0, .007)).rgb) / 3.;
        float no = ra(q * .09).r, fe = ra(q * .47).g; vec4 st = texture2D(tStein, q / (R0 * 2.) + .5); vec3 grund = mix(F0, F1, .30 + .5 * st.b), aussen; float lin = 0., a = atan(q.x, q.y), sm = .05, matt = 1., hell = 1.1;
        #if ART == 0
            aussen = mix(F0 * uTon, sb, clamp(fr * 1.5 + .22, 0., 1.)); vec3 Hh = normalize(normalize(uMond - vP) + V), n = normalize(vec3(w.x * .55, 1., w.y * .55)); aussen += LK * pow(max(0., dot(n, Hh)), 420.) * 1.2 * glanz * smoothstep(.45, .8, ra(q * .56 + uZeit * .04).b); sm = .14; hell = 1.6;
        #elif ART == 1
            aussen = mix(F2 * (.75 + .5 * no) * uTon, sb2, clamp(fr + .16, 0., .8)); aussen += .25 * uTon * smoothstep(.55, .75, no) * F1; sm = .24; st.r *= .6;
        #elif ART == 4
            aussen = F2 * (.55 + .5 * no + .25 * sin(q.y * 9. + 3. * no)) * uTon + F1 * licht(q) * .35; sm = .02; matt = .45; st.r = 0.; grund += F1 * licht(q) * .28;
        #elif ART == 6
            aussen = mix(F0, F1, .25 + .40 * smoothstep(.20, .90, fe)) * (.72 + .30 * no) * uTon; sm = .03; matt = .45; st.r = 0.; grund = mix(grund, F1, .45 * smoothstep(.5, .7, fe));
        #else
            aussen = F0 * (.55 + .45 * no) * uTon; st.r = 0.;
            #if ART == 2
                matt = .45;
            #elif ART == 3
                sm = .20; aussen = mix(aussen, sb2, clamp(fr * .9 + .05, 0., .5)); float ad = ra(q * .19 + .35 * ra(q * .13).rg).b; grund = mix(grund, F1 * 1.1, .55 * smoothstep(.52, .49, abs(ad - .5) * 7.));
            #else
                sm = .13; aussen = mix(aussen, sb2, clamp(fr * .9 + .05, 0., .5)); vec2 z = floor(vec2(a * 8., r * 7.)); grund *= .72 + .42 * fract(sin(dot(z, vec2(12.99, 78.23))) * 437.58) + .10 * sin(r * 160. + 4. * fe);
            #endif
        #endif
        #if ART > 0
            st.g *= .35; lin = linie(r - 1.74, .008) + linie(r - 1.66, .004) * .7 + linie(r - 1.05, .006) + linie(r - .98, .003) * .7; grund *= .84 + .3 * no;
        #endif
        #if ART == 2 || ART == 3 || ART > 4
            #if ART == 5
                const float se = 16.;
            #else
                const float se = 12.;
            #endif
            float k = fract(a / 6.28318 * se) - .5, bo = sin(abs(k) * 3.1416), ring = step(1.05, r) * step(r, 1.66); lin += ring * (linie(k * r * 6.28318 / se, .0025) * .7 + linie(r - (1.12 + .46 * bo), .005) * .9 + linie(r - (1.60 - .40 * bo), .003) * .6);
            float ro = abs(cos(a * 4.)) * .62 + .10; lin += step(r, .98) * (linie(r - ro, .005) + linie(r - abs(cos(a * 4. + .785)) * .80, .003) * .6); grund = mix(grund, F1, .22 * step(r, ro) + .16 * ring * step(.25, abs(k)));
        #endif
        float sch = mix(.26, 1., smoothstep(.30, 1.25, length((q - vec2(0., -.10)) / vec2(.80, .92)))), gm = pow(max(0., dot(reflect(-V, vec3(0., 1., 0.)), normalize(uMond - vP))), 12.); vec3 stein = mix(grund * sch * uTon * hell, sb2, clamp(fr * 1.3 + sm, 0., .8) * matt);
        stein += (st.r + min(1., lin)) * FL * (.10 + .26 * sch + .8 * gm) * uTon + st.g * mix(FL, vec3(.7, .78, 1.), .5) * (.22 + .18 * sin(uZeit * .8 + r * 7.)) * 1.1;
        vec3 c = mix(aussen, stein, nah); c += FL * smoothstep(.026, .0, abs(r - R0)) * .42 * uTon; float f = smoothstep(4., 12.5, r); gl_FragColor = vec4(mix(c, mix(HR, HT, .25) * uTon * .95, f * f), 1. - smoothstep(7.5, 12.5, r)); }`;

export async function baueWelt(r, g, art) {
    const o = WELTEN[art] || WELTEN.mondsee, W = new THREE.Group(), akt = [], muell = [], H = o.himmel.map(C), merk = x => (muell.push(x), x);
    const quad = (m, b, h, x, y, z, ord) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(b, h, m.uniforms.wind && m.uniforms.wind.value ? 12 : 1, 8), m); q.position.set(x, y, z); q.renderOrder = ord; W.add(q); return q; };
    const ruhig = () => new Promise(f => setTimeout(f, 0));                                    // lets the page breathe between two paintings
    // ---- sky, painted once
    const him = merk(backe(r, 1024, 512, MAL.himmel, { c0: { value: H[0] }, c1: { value: H[1] }, c2: { value: H[2] }, c3: { value: H[3] }, cw: { value: C(o.wolken || '#ffffff') }, wo: { value: o.wolken ? .62 : 0 } }, { hdr: true }));
    const kugel = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: him }, uTon: g.uTon, uZeit: g.uZeit, tRausch: g.tRausch, n: { value: o.nordlicht || 0 } }, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
        fragmentShader: `varying vec3 vD; uniform sampler2D t; uniform vec3 uTon; uniform float n, uZeit; uniform sampler2D tRausch; void main() { vec3 d = normalize(vD); vec2 q = vec2(atan(d.x, -d.z) / 6.28318 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159 + .5); vec3 c = textureLod(t, q, 0.).rgb * uTon;
            if (n > .5) { float a = q.x * 6.28318; for (int i = 0; i < 3; i++) { float f = float(i), w = a * (1.6 + f * .5) + f * 2.1, y0 = .10 + .06 * f + .07 * sin(w * 1.3 + uZeit * .06 + f) + .05 * texture2D(tRausch, vec2(w * .12, uZeit * .003 + f * .4)).r, h = d.y - y0, s = smoothstep(0., .018, h) * exp(-max(0., h) * (5.5 - f)); s *= .45 + .55 * texture2D(tRausch, vec2(w * .8 + uZeit * .013, f * .19)).g; c += mix(vec3(.10, .95, .55), vec3(.55, .25, .95), smoothstep(.02, .30, h) * (.6 + .2 * f)) * s * .85; } } gl_FragColor = vec4(c, 1.); }` })); kugel.renderOrder = -10; kugel.frustumCulled = false; W.add(kugel);
    if (o.sterne) {
        const n = 900 * o.sterne | 0, p = [], q = [], R = zufall(77); for (let i = 0; i < n; i++) { const a = (R() - .5) * 4.2, e = .10 + Math.pow(R(), 1.2) * 1.2; p.push(Math.sin(a) * Math.cos(e) * 36, Math.sin(e) * 36, -Math.cos(a) * Math.cos(e) * 36); q.push(R() < .06 ? 3.2 + R() * 2.6 : .7 + R() * 1.4, R() * 6.28, R()); }
        const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('g', new THREE.Float32BufferAttribute(q, 3)); const P = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit, uPunkt: g.uPunkt }, vertexShader: 'attribute vec3 g; uniform float uZeit, uPunkt; varying vec2 vG; void main() { vG = vec2(.62 + .38 * sin(uZeit * (.5 + g.z) + g.y), g.x); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = (g.x * 3.4 + 2.) * uPunkt; }', fragmentShader: 'varying vec2 vG; void main() { vec2 q = gl_PointCoord - .5; float l = length(q), s = exp(-l * l * 90.) * 1.6 + (vG.y > 3. ? .35 * exp(-abs(q.x * q.y) * 900.) * smoothstep(.5, .0, l) : 0.); gl_FragColor = vec4(vec3(.86, .90, 1.) * s * vG.x * 1.7, 1.); }' })); P.frustumCulled = false; P.renderOrder = -9; W.add(P);
    }
    // ---- haze on the horizon: the floor ends in the same colour as the sky begins
    quad(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { f: { value: misch(H[3], H[2], .25).multiplyScalar(.95) }, uTon: g.uTon }, vertexShader: VU, fragmentShader: 'varying vec2 vU; uniform vec3 f, uTon; void main() { float y = abs(vU.y - .5) * 2.; gl_FragColor = vec4(f * uTon, pow(max(0., 1. - y), 2.2) * .8); }' }), 70, 5.2, 0, 0, -16, -7.5);
    // ---- big ornament with its ring of light
    const D = o.scheibe, MP = V(D.x, D.y, -8.5), MR = D.r, glut = C(D.farbe || (D.art === 'mond' ? '#fff0dc' : D.gold));
    if (D.art === 'mond') { const mt = merk(backe(r, 1024, 1024, MAL.mond)); quad(flach(mt, { g, hell: 1.38 }), MR * 2.08, MR * 2.08, MP.x, MP.y, MP.z, -7); }
    else { quad(flach(merk(maleScheibe(D)), { g, hell: ['uhr', 'sonne'].includes(D.art) ? 1.2 : 1 }), MR * 2.56, MR * 2.56, MP.x, MP.y, MP.z, D.art === 'sonne' ? -7 : -5.6); }
    quad(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit, uTon: g.uTon, G: { value: C(D.gold) }, L: { value: glut }, n: { value: D.strahl || 0 } }, vertexShader: VU.replace('vU = uv', 'vU = uv * 2. - 1.'), fragmentShader: `varying vec2 vU; uniform float uZeit, n; uniform vec3 G, L, uTon; float ring(float l, float r, float b) { return smoothstep(b, b * .3, abs(l - r)); }
        void main() { float l = length(vU) * 3.4, w = atan(vU.y, vU.x); vec3 c = L * (exp(-max(0., l - 1.) * 1.5) * .20 * smoothstep(3.4, 2.0, l) + exp(-max(0., l - 1.) * 6.) * .24) * uTon;
            if (n > 30.) { float dr = w + uZeit * .012, px = .0045; c += G * (ring(l, 1.33, px * 1.6) * .8 + ring(l, 1.37, px) * .5 + ring(l, 1.56, px * 1.3) * .55); float z = fract(dr * n / 6.28318) - .5; c += G * smoothstep(1.375, 1.38, l) * smoothstep(1.56, 1.54, l) * smoothstep(.05, .02, abs(z)) * (.30 + .3 * sin(dr * 6.)); float z2 = fract(dr * 12. / 6.28318) - .5; vec2 k = vec2(z2 * 6.28318 / 12. * 1.66, l - 1.66); float p2 = .006; c += G * smoothstep(p2, -p2, abs(k.x) * 1.5 + abs(k.y) - .030 - .012 * step(.5, fract(dr * 6. / 6.28318))) * .8; } gl_FragColor = vec4(c, 1.); }` }), MR * 6.8, MR * 6.8, MP.x, MP.y, MP.z - .05, -8);
    if (o.strahlen) { quad(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit, f: { value: C(o.strahlen) }, uTon: g.uTon, tRausch: g.tRausch }, vertexShader: VU, fragmentShader: `varying vec2 vU; uniform float uZeit; uniform vec3 f, uTon; uniform sampler2D tRausch; void main() { vec2 p = vec2(vU.x - .42, 1.25 - vU.y); float a = atan(p.x, p.y), s = texture2D(tRausch, vec2(a * .56 + uZeit * .003, .1)).r * texture2D(tRausch, vec2(a * 1.4 - uZeit * .005, .7)).g; gl_FragColor = vec4(f * uTon * s * s * 1.1 * smoothstep(0., .55, vU.y) * smoothstep(0., .1, vU.x) * smoothstep(1., .9, vU.x), 1.); }` }), 12, 6.2, 0, 3, -4.6, -3); }
    await ruhig();
    // ---- silhouettes and drifting clouds
    for (const [i, k] of (o.kulisse || []).entries()) { const b = k.h * 3 * 1.35, m = quad(flach(merk(maleKulisse(k, H[3])), { g, weich: k.z < -12 ? 2.2 : 1.3 }), b * (k.z < -12 ? 1.5 : 1.35), k.h, 0, k.h / 2 - .08, k.z, -6.5 + i * .1); m.name = 'kulisse'; await ruhig(); }
    if (o.wolken) {
        const wolke = merk(backe(r, 1024, 512, MAL.wolke)), wf = C(o.wolken);
        for (const [x, y, z, b, h, a, hell, v] of [[-6, .7, -14, 20, 4.2, .70, .85, .05], [7, .6, -13, 19, 3.6, .70, .80, -.04], [0, .10, -9.6, 22, 1.9, .50, 1.0, .06], [-7, .05, -8, 14, 1.5, .36, .72, -.05], [7.5, .05, -7.5, 14, 1.4, .36, .75, .05]]) { const m = quad(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: wolke }, f: { value: wf.clone().multiplyScalar(hell) }, a: { value: a }, uTon: g.uTon }, vertexShader: VU, fragmentShader: 'varying vec2 vU; uniform sampler2D t; uniform vec3 f, uTon; uniform float a; void main() { vec4 c = texture2D(t, vU); gl_FragColor = vec4(mix(f * .62, f * 1.05, c.r) * uTon, c.a * a); }' }), b, h, x, y + h / 2 - .02, z, -6 + z * -.001); akt.push(t => { m.position.x = x + Math.sin(t * v) * 1.6; }); }
    }
    // ---- both sides
    if (o.seite) { const t = merk(maleSeite(o.seite)), haeng = ['glyzinie', 'ranken'].includes(o.seite.art), h = 4.7; for (const [x, z, s, k, d] of [[-3.15, -3.6, 1, 1, 0], [3.3, -4.1, -1, 1.06, 1.7]]) { const m = quad(flach(t, { g, hell: .92, weich: .9, wind: ['saeule', 'eis'].includes(o.seite.art) ? 0 : 1, d }), h * .75 * k, h * k, x, haeng ? 3.1 : h * k / 2 - .10, z, -4); m.scale.x = s; } await ruhig(); }
    function lichter(p, f, gr) { const G = new THREE.BufferGeometry(), R = zufall(9); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('g', new THREE.Float32BufferAttribute(Array.from({ length: p.length }, R), 3)); const P = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit, uPunkt: g.uPunkt, f: { value: C(f) }, gr: { value: gr } }, vertexShader: 'attribute vec3 g; uniform float uZeit, uPunkt, gr; varying float vA; void main() { vec4 v = modelViewMatrix * vec4(position, 1.); vA = .75 + .25 * sin(uZeit * (1. + g.x) + g.y * 6.28); gl_Position = projectionMatrix * v; gl_PointSize = gr * (150. + 130. * g.z) / -v.z * uPunkt; }', fragmentShader: 'varying float vA; uniform vec3 f; void main() { vec2 q = gl_PointCoord - .5; float l = length(q); gl_FragColor = vec4((f * (exp(-l * 13.) * .55 + exp(-l * l * 700.) * 2.6) + .10 * f * exp(-abs(q.x * q.y) * 2400.)) * vA * smoothstep(.5, .3, l), 1.); }' })); P.frustumCulled = false; P.renderOrder = -2; W.add(P); }
    { const R = zufall(91), p = [], q = []; for (let i = 0; i < 46; i++) { p.push((R() - .5) * 11, .2 + R() * 4.2, -7.6 + R() * 2.4); q.push(R(), R(), R()); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('g', new THREE.Float32BufferAttribute(q, 3)); const P = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit, uPunkt: g.uPunkt, uTon: g.uTon, A: { value: C(D.gold) }, B: { value: misch(H[3], C('#ffffff'), .35) } }, vertexShader: 'attribute vec3 g; uniform float uZeit, uPunkt; varying vec3 vG; void main() { vG = vec3(.35 + .65 * pow(.5 + .5 * sin(uZeit * (.25 + .3 * g.x) + g.y * 6.28), 2.), g.y, g.z); vec3 p = position; p.y += sin(uZeit * .12 + g.x * 9.) * .15; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = (360. + 780. * g.x * g.x) / -v.z * uPunkt; }', fragmentShader: 'varying vec3 vG; uniform vec3 A, B, uTon; void main() { float l = length(gl_PointCoord - .5) * 2., k = smoothstep(1., .86, l) * (.55 + .45 * smoothstep(.55, .95, l)); gl_FragColor = vec4(mix(A, B, vG.y) * uTon * k * vG.x * (.05 + .07 * vG.z), 1.); }' })); P.frustumCulled = false; P.renderOrder = -3.5; W.add(P); }          // soft discs of light far behind: depth like in a photo
    if (o.leuchter) { const p = [], R = zufall(3); for (const [cx, cy, cz, k] of [[-2.5, 3.0, -5, 1], [2.7, 3.15, -5.6, 1], [0, 3.55, -7.4, 1.3]]) { for (let e = 0; e < 3; e++) { for (let i = 0; i < 12 - e * 3; i++) { const a = i / (12 - e * 3) * TAU, rr = (.52 - e * .15) * k; p.push(cx + Math.cos(a) * rr, cy + e * .20 * k + .02 * Math.sin(a * 3), cz + Math.sin(a) * rr); } } for (let i = 0; i < 46; i++) { const a = R() * TAU, rr = .5 * k * Math.sqrt(R()); p.push(cx + Math.cos(a) * rr, cy - .05 - (.5 * k - rr) * .7 * R(), cz + Math.sin(a) * rr); } } lichter(p, '#ffd89c', 1); }
    const viele = (geo, n, seed, ort, mat) => { const G = new THREE.InstancedBufferGeometry(); G.index = geo.index; G.attributes = { ...geo.attributes }; const R = zufall(seed), P = []; for (let i = 0; i < n; i++) { P.push(...ort(R)); } G.setAttribute('ort', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); G.instanceCount = n; const m = new THREE.Mesh(G, mat); m.frustumCulled = false; m.renderOrder = -1; W.add(m); return m; };
    if (o.laternen) { viele(new THREE.PlaneGeometry(1, 1.5), o.laternen, 23, R => { let px = (R() - .5) * 9; const z = -7.6 + R() * 7.6; if (Math.abs(px) < 1.1 && z > -4) { px += Math.sign(px || 1) * 1.6; } return [px, .6 + R() * 3.6, z, R()]; }, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...VORMAL, uniforms: { t: { value: merk(maleLaterne()) }, uZeit: g.uZeit }, vertexShader: 'attribute vec4 ort; varying vec2 vU; varying float vA; uniform float uZeit; void main() { vU = uv; vec3 p = ort.xyz; p.y = .5 + mod(p.y + uZeit * (.025 + .03 * ort.w), 4.); p.x += sin(uZeit * .2 + ort.w * 30.) * .18; vA = smoothstep(.5, 1., p.y) * smoothstep(4.5, 3.8, p.y); vec4 v = viewMatrix * vec4(p, 1.); v.xy += position.xy * (.16 + .10 * ort.w); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 vU; varying float vA; uniform sampler2D t; void main() { vec4 c = texture2D(t, vU); vec2 q = vU - vec2(.5, .48); gl_FragColor = vec4((c.rgb * 1.7 + vec3(1., .55, .20) * exp(-dot(q, q) * 14.) * .22 * smoothstep(.5, .3, length(q))) * vA, c.a * vA); }' })); }
    if (o.quallen) { viele(new THREE.PlaneGeometry(1, 1.8, 6, 14), o.quallen, 31, R => { let px = (R() - .5) * 8; if (Math.abs(px) < 1.1) { px += Math.sign(px || 1) * 1.4; } return [px, .9 + R() * 2.6, -6.8 + R() * 5.6, R()]; }, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uZeit: g.uZeit }, vertexShader: 'attribute vec4 ort; varying vec2 vU; varying float vZ; uniform float uZeit; void main() { vU = uv; vZ = ort.w; float w = uZeit * (.7 + .3 * ort.w) + ort.w * 20.; vec3 p = ort.xyz; p.y += sin(w * .4) * .35; p.x += sin(uZeit * .13 + ort.w * 9.) * .4; vec2 q = position.xy; q.x *= 1. + .10 * sin(w) * step(.5, uv.y); q.x += sin(w - uv.y * 6.) * .07 * (1. - uv.y); vec4 v = viewMatrix * vec4(p, 1.); v.xy += q * (.42 + .42 * ort.w); gl_Position = projectionMatrix * v; }',
        fragmentShader: 'varying vec2 vU; varying float vZ; uniform float uZeit; void main() { vec2 q = vec2(vU.x - .5, vU.y); vec3 f = mix(vec3(.25, .95, 1.), vec3(.80, .40, 1.), vZ); float k = length(vec2(q.x * 2.1, max(0., q.y - .66) * 3.1)), d = step(.62, q.y) * (smoothstep(1., .90, k) * (.16 + .9 * smoothstep(.55, 1., k)) + .30 * smoothstep(1., .2, k) * abs(sin(atan(q.x, q.y - .60) * 9.))); float t = 0.; for (int i = -3; i <= 3; i++) { float x0 = float(i) * .115, e = (q.x - x0 * (.7 + .3 * q.y) - .018 * sin(q.y * 22. + float(i) * 2. + uZeit)) / .0075; t += exp(-e * e) * smoothstep(.64, .60, q.y) * smoothstep(.0, .55, q.y); } gl_FragColor = vec4(f * (d * .95 + t * .38), 1.); }' })); }
    // ---- wreath of flowers at the edge of the round floor
    if (o.rand) {
        const R = zufall(57), K = o.rand, F = K.f.map(C), M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler();
        for (const [i, fo] of K.form.entries()) {
            const glatt = fo === 'beere' || fo === 'perle', steh = fo === 'eis' || fo === 'koralle', laub = fo === 'blatt' || fo === 'tanne', geo = form(glatt ? 'kugel' : fo === 'tanne' ? 'blatt' : fo), z = Math.round(K.n * (i ? .55 : 1)), I = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: glatt ? .2 : .6, sheen: .5, sheenColor: '#ffffff', envMapIntensity: .8, flatShading: fo === 'eis' }), z);
            for (let j = 0; j < z; j++) { let a = R() * TAU; if (Math.cos(a) > .72 && R() < .75) { a += Math.PI * (.35 + .5 * R()); } const vo = Math.cos(a) > .5, rr = 1.88 + R() * (vo ? .06 : .24), gr = fo === 'eis' ? .16 + .34 * R() * (vo ? .3 : 1) : fo === 'koralle' ? .14 + .24 * R() * (vo ? .5 : 1) : fo === 'beere' ? .016 : fo === 'perle' ? .02 + .03 * R() : laub ? .09 : .050 + .045 * R(), s = gr * (K.s || 1) * (vo ? .75 : 1); E.set(steh ? (R() - .5) * .5 : -1.15 + (R() - .5) * 1.1, a + (R() - .5) * 1.4, (R() - .5) * (steh ? .5 : 2), 'YXZ'); q.setFromEuler(E); M.compose(V(Math.sin(a) * rr, steh ? 0 : .03 + R() * .08 * (vo ? .5 : 1), Math.cos(a) * rr), q, V(s, s, s)); I.setMatrixAt(j, M); I.setColorAt(j, i ? (laub ? misch(F[2] || F[1], F[0], .1 * R()) : F[1].clone()) : misch(F[0], F[1], fo === 'tanne' ? 0 : R())); }
            I.receiveShadow = true; I.frustumCulled = false; I.name = 'rand'; W.add(I);
        }
    }
    // ---- floor with the mirror picture
    const B0 = o.boden, steinT = merk(await new THREE.TextureLoader().loadAsync('modelle/stein.webp')), NR = { wasser: 0, eis: 1, stein: 2, marmor: 3, sand: 4, parkett: 5, laub: 6 }[B0.art], spZiel = merk(new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 0 })), spKam = new THREE.PerspectiveCamera(), spMat = new THREE.Matrix4(); steinT.anisotropy = 8;
    const boden = new THREE.Mesh(new THREE.CircleGeometry(13, 96), new THREE.ShaderMaterial({ transparent: true, defines: { ART: NR }, uniforms: { uZeit: g.uZeit, tRausch: g.tRausch, uTon: g.uTon, sp: { value: spZiel.texture }, spM: { value: spMat }, tStein: { value: steinT }, uMond: { value: MP }, F0: { value: C(B0.f[0]) }, F1: { value: C(B0.f[1]) }, FL: { value: C(B0.linie) }, F2: { value: C(B0.f2 || B0.f[0]) }, HR: { value: H[3] }, HT: { value: H[2] }, glanz: { value: B0.mond ? 1 : 0 }, LK: { value: glut } }, vertexShader: 'varying vec3 vP; varying vec4 vS; uniform mat4 spM; void main() { vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vS = spM * p; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: BODEN })); boden.rotation.x = -Math.PI / 2; boden.renderOrder = -5; W.add(boden);
    const schatten = new THREE.Mesh(new THREE.CircleGeometry(1.86, 64), new THREE.ShadowMaterial({ opacity: .34, color: '#1a0c28' })); schatten.rotation.x = -Math.PI / 2; schatten.position.y = .0015; schatten.receiveShadow = true; schatten.renderOrder = -4.5; W.add(schatten);
    W.spiegel = (szene, k, aus, fein) => {
        const b = r.getDrawingBufferSize(new THREE.Vector2()).multiplyScalar(fein), bx = Math.max(64, b.x | 0), by = Math.max(64, b.y | 0); if (spZiel.width !== bx || spZiel.height !== by) { spZiel.setSize(bx, by); }
        k.updateMatrixWorld(); spKam.projectionMatrix.copy(k.projectionMatrix); const m = new THREE.Matrix4().makeScale(1, -1, 1).multiply(k.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1)); spKam.matrixAutoUpdate = false; spKam.matrix.copy(m); spKam.matrixWorld.copy(m); spKam.matrixWorldInverse.copy(m).invert(); spKam.matrixWorldNeedsUpdate = false; spKam.projectionMatrixInverse.copy(k.projectionMatrixInverse);
        spMat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(spKam.projectionMatrix).multiply(spKam.matrixWorldInverse);
        // cut everything below the ground: oblique near plane
        const e = new THREE.Plane(V(0, 1, 0), .004).applyMatrix4(spKam.matrixWorldInverse), c = new THREE.Vector4(e.normal.x, e.normal.y, e.normal.z, e.constant), pm = spKam.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(c.x) + pm[8]) / pm[0], (Math.sign(c.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]); c.multiplyScalar(2 / c.dot(q)); pm[2] = c.x; pm[6] = c.y; pm[10] = c.z + 1; pm[14] = c.w;
        const L = [boden, schatten, ...aus], sicht = L.map(x => x.visible); L.forEach(x => { x.visible = false; }); const z = r.getRenderTarget(); r.setRenderTarget(spZiel); r.clear(); r.render(szene, spKam); r.setRenderTarget(z); L.forEach((x, i) => { x.visible = sicht[i]; });
    };
    // ---- things in the air: petals 0, snow 1, leaves 2, feathers 3, bubbles 4, sparks 5
    const A = o.luft, F = A.f.map(C), n = 380, p = [], q = [], R = zufall(5), viel = { bluete: .30, schnee: .75, blasen: .35, blatt: .34, federn: .16 }[A.art] || 0, NL = ['bluete', 'schnee', 'blatt', 'federn', 'blasen', 'funken'].indexOf(A.art); for (let i = 0; i < n; i++) { p.push((R() - .5) * 9, R() * 4, -5 + R() * 7.4); q.push(R(), R(), R() < viel ? 1 : 0); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('g', new THREE.Float32BufferAttribute(q, 3));
    const lm = new THREE.ShaderMaterial({ defines: { ART: Math.max(0, NL) }, transparent: true, depthWrite: false, ...VORMAL, uniforms: { uZeit: g.uZeit, uPunkt: g.uPunkt, uTon: g.uTon, fa: { value: F[0] }, fb: { value: F[1] }, wirbel: { value: 0 } },
        vertexShader: `attribute vec3 g; uniform float uZeit, uPunkt, wirbel; varying vec4 vG; varying float vW, vNah; void main() { vec3 p = position; float t = uZeit * (.05 + .05 * g.x), gross = step(.5, g.z);
            #if ART > 3
                float dy = t * 2.2, gr = 40. + 40. * g.x;
            #elif ART == 1
                float dy = mix(t, -t * 3.4, gross), gr = 24. + 22. * g.x;
            #else
                float dy = mix(t, -t * 2.2, gross), gr = ART == 0 ? 60. : ART == 2 ? 84. : 105.;
            #endif
            p.y = mod(p.y + dy, 4.); p.x += sin(uZeit * .23 + g.y * 40.) * .35; p.z += cos(uZeit * .19 + g.x * 30.) * .3; float aw = wirbel * (1.6 - p.y * .2), ca = cos(aw), sa = sin(aw); p = vec3(ca * p.x - sa * p.z, p.y, sa * p.x + ca * p.z); vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float d = max(.3, -v.z); vNah = smoothstep(2.6, 1.2, d);
            gl_PointSize = clamp(mix(26. + 30. * g.x, gr, gross) / d * (1. + vNah * 1.4), 1., 100.) * uPunkt; vG = vec4(g, smoothstep(0., .4, p.y) * smoothstep(4., 3.4, p.y) * smoothstep(.5, 1.1, d)); vW = uZeit * (.4 + g.x) + g.y * 6.28; }`,
        fragmentShader: `varying vec4 vG; varying float vW, vNah; uniform vec3 fa, fb, uTon; void main() { vec2 q = gl_PointCoord - .5; float l = length(q), w = mix(.03, .22, vNah), a = 0.; vec3 f = mix(fa, fb, vG.y);
            #if ART == 1
                a = smoothstep(.45, .05, l) * .85;
            #elif ART > 3
                a = (smoothstep(.46, .43, l) * (.05 + .75 * smoothstep(.28, .45, l)) + smoothstep(.09, .03, length(q - vec2(-.15, -.17)))) * .8;
            #else
                float c = cos(vW), s = sin(vW); vec2 k = vec2(c * q.x - s * q.y, s * q.x + c * q.y); k.x /= .35 + .6 * abs(sin(vW * 1.7)); float t = clamp(k.y + .5, 0., 1.), z = 4. * t * (1. - t);
                #if ART == 0
                    a = smoothstep(.26 + w * .5, .26 - w, length(vec2(k.x, k.y * .62 + k.y * k.y * .6))) * .9; f = mix(fa, fb, clamp(k.y * 1.6 + .5, 0., 1.));
                #elif ART == 2
                    float b = .24 * z * (1. + .22 * sin(t * 26.)); a = smoothstep(b + w * .4, b - w * .3 - .001, abs(k.x)); f *= 1. - .35 * smoothstep(.014, .0, abs(k.x));
                #else
                    k.x += .10 * sin(t * 3.); float b = .085 * z; a = smoothstep(b + w * .3, b - w * .2 - .001, abs(k.x)) * (.7 + .3 * sin(k.x * 130. + t * 90.));
                #endif
            #endif
            a *= vG.w * mix(1., .45, vNah); float a2 = exp(-l * l * 60.) * (.55 + .45 * sin(vW * 2.)) * vG.w; gl_FragColor = mix(vec4(f * a2 * 1.35, 0.), vec4(f * uTon * a, a), step(.5, vG.z)); }` });
    const P = new THREE.Points(G, lm); P.frustumCulled = false; P.renderOrder = 30; W.add(P); W.luft = P; W.wirbel = x => { lm.uniforms.wirbel.value = x; };
    { const hell = H[2].clone().lerp(H[3], .4), l = hell.r * .3 + hell.g * .55 + hell.b * .15; W.dimm = Math.min(1, .30 / Math.max(.05, l)); }                    // pale stages must not wash out the dress
    W.umgebung = merk(lichtraum(r, { oben: misch(H[1], C('#8088c0'), .25).multiplyScalar(.75 * W.dimm).toArray(), mitte: misch(H[2], H[3], .4).multiplyScalar(.62 * W.dimm).toArray(), rand: H[3].clone().multiplyScalar(.75 * W.dimm).toArray() })); W.ohne = [W.luft]; spKam.layers.enable(1); W.traverse(x => { if (x.renderOrder < -5.2) { x.layers.set(1); } }); W.tick = t => akt.forEach(f => f(t));
    W.frei = () => { W.traverse(x => { if (x.isInstancedMesh) { x.dispose(); } else if (x.geometry) { x.geometry.dispose(); } if (x.material) { x.material.dispose(); } }); muell.forEach(m => m.dispose && m.dispose()); }; return W;
}

/** the light that the fabrics mirror: moon panel, warm fill, two coloured edges */
export function lichtraum(r, o = {}) {
    let R = r.raumbau; if (!R) { const s = new THREE.Scene(), k = (f, i, b, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uO: { value: new THREE.Color() }, uM: { value: new THREE.Color() }, uR: { value: new THREE.Color() } }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; uniform vec3 uO, uM, uR; void main() { float y = normalize(d).y; vec3 c = mix(uM, uO, smoothstep(-.1, .8, y)); c = mix(uM * .32, c, smoothstep(-.5, .05, y)); c += uR * exp(-y * y * 26.); gl_FragColor = vec4(c, 1.); }' })));
    k('#fff1e2', 7, 5, 6, [-7, 6, 7]); k('#cfdcff', 9, 5, 7, [-7, 5, -8]); k('#ff9fd0', 4, 3, 8, [10, 2, -4]); k('#8fb4ff', 2.6, 3, 8, [9, 3, 6]); k('#fff', 5, 1.2, 9, [2, 9, 3]); k('#ffd9b8', 2, 6, 2, [0, -3, 9]);
    R = r.raumbau = { s, u: s.children[0].material.uniforms, p: new THREE.PMREMGenerator(r) }; }          // built once: its programs take the longest of a whole stage
    R.u.uO.value.setRGB(...(o.oben || [.10, .12, .34])); R.u.uM.value.setRGB(...(o.mitte || [.16, .10, .24])); R.u.uR.value.setRGB(...(o.rand || [.35, .17, .28])); const z = R.p.fromScene(R.s, .015); z.texture.dispose = () => z.dispose(); return z.texture;
}

/** threads of light between points, always turned towards the eye */
export function machFaeden(gemein, max) {
    const seg = 48, pos = new Float32Array(max * (seg + 1) * 2 * 3), a = new Float32Array(max * (seg + 1) * 2 * 4), nx = new Float32Array(max * (seg + 1) * 2 * 3), idx = [];
    for (let f = 0; f < max; f++) { for (let i = 0; i < seg; i++) { const q = (f * (seg + 1) + i) * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('naechst', new THREE.BufferAttribute(nx, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...gemein, uGlut: { value: 1 } }, vertexShader: 'attribute vec3 naechst; attribute vec4 a; varying vec4 vA; varying float vS; uniform vec2 uGr; void main() { vec4 p = projectionMatrix * viewMatrix * vec4(position, 1.), q = projectionMatrix * viewMatrix * vec4(naechst, 1.); vec2 d = normalize((q.xy / q.w - p.xy / p.w) * uGr + 1e-5); float b = max(1.6, a.z * uGr.y / p.w); p.xy += vec2(-d.y, d.x) * a.x * b / uGr * 2. * p.w; vA = a; vS = b; gl_Position = p; }', fragmentShader: 'varying vec4 vA; varying float vS; uniform float uZeit, uGlut; void main() { float q = abs(vA.x) * vS, k = exp(-q * q * .9) + .16 * exp(-abs(vA.x) * 3.2) * smoothstep(1., .5, abs(vA.x)); float l = fract(vA.y * 1.6 - uZeit * .16 + vA.w * 7.3), z = smoothstep(.0, .02, l) * smoothstep(.16, .02, l), e = smoothstep(0., .02, vA.y) * smoothstep(1., .985, vA.y); gl_FragColor = vec4(mix(vec3(.80, .84, 1.), vec3(1., .90, .74), fract(vA.w * 3.7)) * k * (.20 + 2.4 * z) * e * uGlut, 1.); }' }));
    m.frustumCulled = false; m.renderOrder = 25; g.setDrawRange(0, 0);
    /* liste: { p: [Vector3 x4 bezier], b: width, s: random } */
    m.setze = liste => { let k = 0; const P = new THREE.Vector3(), Q = new THREE.Vector3(), bz = (p, t, o) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(p[0], u * u * u).addScaledVector(p[1], 3 * u * u * t).addScaledVector(p[2], 3 * u * t * t).addScaledVector(p[3], t * t * t); };
        liste.forEach(f => { for (let i = 0; i <= seg; i++) { const t = i / seg; bz(f.p, t, P); bz(f.p, t + .004, Q); for (const s of [-1, 1]) { pos.set([P.x, P.y, P.z], k * 3); nx.set([Q.x, Q.y, Q.z], k * 3); a.set([s, t, f.b, f.s], k * 4); k++; } } }); g.setDrawRange(0, liste.length * seg * 6); g.attributes.position.needsUpdate = g.attributes.naechst.needsUpdate = g.attributes.a.needsUpdate = true; };
    return m;
}
