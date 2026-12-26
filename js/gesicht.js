/* gesicht.js - face: skin that light passes into, make-up painted on the measured lines of the canonical face, eyes with depth. */
import * as THREE from '../lib/three.module.js';
import { lidLinien, starrAn } from './koerper.js';

const X0 = -.078, Y0 = 1.545, FE = .156;                   // painted part of the canonical face, metres
const MUND = [1.5843, .0158];                              // line of the lips and half width on the canonical face (entwurf/kopf.html shows the grid)
const mix = (a, b, t) => a + (b - a) * t;

/** paints the make-up; o: { lippe, lid, wange, braue, haut (hex colours), staerke, schmuck: 'perlen' | 'sterne' | 'kohl' | 'blatt' | '' , schmuckF } */
export function maleGesicht(c, o) {
    const S = c.width, M = S / FE, x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(M, 0, 0, -M, -X0 * M, (Y0 + FE) * M); x.lineCap = x.lineJoin = 'round';
    const rgb = h => { const k = new THREE.Color(h).convertLinearToSRGB(); return [k.r, k.g, k.b].map(v => Math.round(v * 255)); }, C = (h, a) => `rgba(${rgb(h).join(',')},${a})`, dunkler = (h, t, zu = '#2a1030') => '#' + new THREE.Color(h).lerp(new THREE.Color(zu), t).getHexString(), heller = (h, t) => dunkler(h, t, '#ffffff');
    const beide = f => { for (const s of [1, -1]) { x.save(); x.scale(s, 1); f(s); x.restore(); } };
    const fleck = (cx, cy, rx, ry, col, a, w = 0) => { x.save(); x.translate(cx, cy); x.rotate(w); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), k = rgb(col).join(','); for (let i = 0; i <= 12; i++) { const t = i / 12; g.addColorStop(t, `rgba(${k},${a * Math.pow(1 - t * t, 2)})`); } x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); };
    // smooth curve through points
    const kurve = (P, n = 60) => { const A = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const f = i / n * m, k = Math.min(m - 1, f | 0), t = f - k, p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(m, k + 2)]; A.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t))); } return A; };
    const strich = (A, w, col, druck) => { const L = [], R = [], n = A.length - 1; for (let i = 0; i <= n; i++) { const a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w / 2 * druck(i / n), nx = -(b[1] - a[1]) / l * h, ny = (b[0] - a[0]) / l * h; L.push([A[i][0] + nx, A[i][1] + ny]); R.push([A[i][0] - nx, A[i][1] - ny]); } x.fillStyle = col; x.beginPath(); L.concat(R.reverse()).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const weichS = (A, w, h, a, druck, n = 7) => { for (let i = 0; i < n; i++) { strich(A, w * (1 - i / n * .92), C(h, a / n * 1.6), druck); } };
    const flaeche = (A, col) => { x.fillStyle = col; x.beginPath(); A.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
    const st = o.staerke === undefined ? 1 : o.staerke, [ob, un] = lidLinien().map(L => { const m = 11, A = []; for (let i = 0; i <= m; i++) { const z = mix(L[0][0], L[L.length - 1][0], i / m); let w = 0, y = 0; for (const p of L) { const k = Math.exp(-(((p[0] - z) / .0024) ** 2)); w += k; y += k * p[1]; } A.push([z, y / w]); } return A; });
    const bauch = t => Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t))), .7), hin = (A, dx, dy) => A.map(p => [p[0] + dx, p[1] + dy]);
    // measures taken from the face itself: eye (inner, outer, top, bottom), mouth, nose
    const EI = ob[0][0], EA = ob[ob.length - 1][0], EM = (EI + EA) / 2, EW = EA - EI, EO = Math.max(...ob.map(p => p[1])), EU = Math.min(...un.map(p => p[1])), EY = ob[ob.length - 1][1], NY = 1.6045, MY = MUND[0], MW = MUND[1], rosa = dunkler(o.haut, .30, '#d8486c'), zart = dunkler(o.haut, .34, '#a83c5c');

    // ---- skin: a breath of colour over cheeks and nose, light where it curves forward
    fleck(0, NY + .008, .050, .013, o.wange, .16 * st);
    beide(() => {
        fleck(EM + .008, EU - .0145, .0300, .0150, o.wange, .40 * st, .20); fleck(EM + .005, EU - .0125, .0165, .0075, o.wange, .26 * st, .20);
        fleck(.0560, 1.5850, .0140, .0300, zart, .10, -.25);
        fleck(.0046, NY - .0020, .0024, .0013, zart, .42);
    });
    fleck(0, NY - .0028, .0066, .0026, zart, .46); beide(() => { fleck(.0068, NY + .0030, .0022, .0048, zart, .22, .15); fleck(.0072, NY + .030, .0030, .0150, zart, .10); }); { const hl = {}; new THREE.Color(o.haut).getHSL(hl); fleck(0, NY + .0066, .0040, .0036, heller(o.haut, .75), .20 + .30 * hl.l); } fleck(0, NY + .0240, .0024, .0150, '#ffffff', .22); fleck(0, 1.5630, .0110, .0050, o.wange, .20 * st); fleck(0, 1.7000, .0380, .0180, zart, .10);

    // ---- eyes
    beide(() => {
        // shadow of colour: soft over the whole lid, deeper outside, a little shimmer in the middle and in the inner corner
        weichS(kurve([[EI - .001, EO - .0040], [EI + EW * .25, EO + .0022], [EM, EO + .0040], [EI + EW * .78, EO + .0020], [EA + .0035, EY + .0055]]), .0100, o.lid, .52 * st, t => .30 + .70 * bauch(t), 10); fleck(EA - .0030, EY + .0040, .0110, .0050, dunkler(o.lid, .40), .42 * st, -.35); fleck(EM, EO + .0030, .0090, .0024, heller(o.lid, .8), .55 * st); fleck(EI - .0010, ob[0][1] - .0010, .0042, .0034, '#fff4ec', .75 * st);
        // lower lid: bright cushion with a thin warm line below
        weichS(kurve([[EI + .006, EU + .0010], [EM, EU - .0022], [EA - .006, EU + .0008]]), .0040, '#fff2ee', .34, bauch, 8);
        weichS(kurve([[EM - .002, EU + .0003], [EA - .008, un[8][1] - .0008], [EA + .0010, EY - .0016]]), .0034, dunkler(o.lid, .30, '#7a3050'), .50 * st, t => .15 + .85 * t, 6);
        // line of the lashes: broad and dark, warm at the edge, ending in a short lifted wing
        const L = kurve([...hin(ob, 0, .0007), [EA + .0026, EY + .0012], [EA + .0062, EY + .0044]], 80), dr = t => (.22 + .78 * Math.pow(Math.min(1, t * 1.25), .9)) * (t > .84 ? Math.pow(Math.max(0, (1 - t) / .16), .75) : 1); weichS(hin(L, 0, .0009), .0052, '#5a2438', .50, dr, 7); strich(L, .0036, C('#1e0c18', 1), dr);
        strich(kurve([...un.slice(7), [EA + .0012, EY - .0004]]), .0011, C('#5c2c3c', .80), t => .20 + .80 * t); strich(kurve(hin(un.slice(1, 9), 0, .0008)), .0011, C('#ffc8c8', .85), bauch); fleck(EI + .0012, ob[0][1] - .0012, .0024, .0017, '#f08c94', .80);
        // fold of the lid
        const K = kurve([[EI + .0020, EO - .0010], [EI + EW * .28, EO + .0044], [EM + .002, EO + .0060], [EI + EW * .82, EO + .0036], [EA + .0030, EY + .0066]]); strich(K, .0010, C(dunkler(o.haut, .50, '#7a3048'), .72), t => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, .85))), .6)); weichS(hin(K, 0, .0004), .0030, zart, .26, bauch, 5);
        // eyebrow: soft, nearly straight, ends fine; powder first, then hairs
        const B0 = EO + .0138, B = kurve([[EI + .0010, B0 - .0002], [EI + EW * .30, B0 + .0010], [EI + EW * .66, B0 + .0018], [EA - .0010, B0 + .0002], [EA + .0050, B0 - .0040]], 90), BW = t => .0046 * Math.pow(Math.min(1, .06 + t * 3.6), .75) * Math.pow(1 - Math.max(0, t - .35) / .65 * .94, .85); weichS(B, 1, o.braue, 1.05, BW, 10);
        let z = 77; const R = () => (z = (z * 16807) % 2147483647) / 2147483647; x.strokeStyle = C(dunkler(o.braue, .18, '#2c1420'), .34); for (let i = 0; i < 150; i++) { const t = i / 150 * .95, k = Math.round(t * 90), p = B[k], q = B[Math.min(90, k + 3)], a = Math.atan2(q[1] - p[1], q[0] - p[0]), v = R() * 2 - 1, w = a + mix(.85, .10, Math.min(1, t * 2.4)) * (v < .2 ? 1 : -.2), l = .0028 + .0014 * R(); x.lineWidth = .00016 + .00012 * R(); const px = p[0], py = p[1] + v * BW(t) * .40; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(w) * l * .6, py + Math.sin(w) * l * .6, px + Math.cos((w + a) / 2) * l, py + Math.sin((w + a) / 2) * l * .9); x.stroke(); }
    });

    // ---- lips: small and full, colour strongest in the middle and fading to the edge, one calm point of gloss
    { const o1 = .0038, u1 = .0066, OB = kurve([[-MW, MY + .0006], [-MW * .55, MY + o1 * .72], [-MW * .20, MY + o1 * 1.08], [0, MY + o1 * .74], [MW * .20, MY + o1 * 1.08], [MW * .55, MY + o1 * .72], [MW, MY + .0006]], 70), UB = kurve([[MW, MY + .0006], [MW * .62, MY - u1 * .66], [MW * .24, MY - u1 * 1.02], [0, MY - u1 * 1.05], [-MW * .24, MY - u1 * 1.02], [-MW * .62, MY - u1 * .66], [-MW, MY + .0006]], 70), G = k => OB.concat(UB).map(p => [p[0] * k, MY - .0012 + (p[1] - MY + .0012) * k]);
      fleck(0, MY - u1 - .0026, .0085, .0022, zart, .36); for (let i = 0; i < 12; i++) { flaeche(G(1.13 - i * .030), C(i < 6 ? heller(o.lippe, .16) : o.lippe, .13 + i * .006)); }
      x.save(); x.beginPath(); G(1.0).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.clip(); fleck(0, MY - .0004, MW * .72, .0040, dunkler(o.lippe, .22, '#b0103c'), .66); fleck(0, MY - u1 * .56, MW * .42, .0014, '#ffffff', .72); fleck(MW * .20, MY + o1 * .72, MW * .13, .0007, '#ffffff', .50); fleck(-MW * .20, MY + o1 * .72, MW * .13, .0007, '#ffffff', .50); x.restore();
      strich(kurve([[-MW * 1.04, MY + .0014], [-MW * .55, MY + .0001], [-MW * .18, MY + .0004], [0, MY - .0005], [MW * .18, MY + .0004], [MW * .55, MY + .0001], [MW * 1.04, MY + .0014]], 50), .0014, C(dunkler(o.lippe, .62, '#4a0820'), .80), t => .30 + .70 * bauch(t)); beide(() => fleck(MW * 1.06, MY + .0015, .0020, .0014, zart, .42)); }

    // ---- jewellery on the skin
    const F = o.schmuckF || '#ffffff', perle = (px, py, r, f = F) => { fleck(px, py, r * 1.9, r * 1.9, dunkler(o.haut, .5, '#602040'), .35); x.fillStyle = C(f, 1); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); fleck(px - r * .25, py + r * .3, r * .7, r * .7, '#ffffff', 1); }, stern = (px, py, r, f = F, w = 0) => { x.save(); x.translate(px, py); x.rotate(w); x.fillStyle = C(f, 1); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, k = i % 2 ? .20 : i % 4 ? .42 : 1; x[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r * k, Math.cos(a) * r * k); } x.closePath(); x.fill(); x.restore(); fleck(px, py, r * .8, r * .8, '#ffffff', .8); };
    beide(s => { const u = (f, d) => [mix(EI, EA, f), un[Math.round(Math.min(1, f) * 11)][1] - d]; if (o.schmuck === 'perlen') { [[.46, .0066, .0005], [.60, .0070, .0007], [.74, .0072, .0009], [.88, .0068, .0011], [1.0, .0058, .0009], [1.09, .0036, .0007]].forEach(([f, d, r]) => perle(...u(f, d), r)); } if (o.schmuck === 'sterne') { stern(EA + .0030, EY - .0075, .0032); stern(EA - .0035, EU + .0002, .0022); stern(EA - .0110, EU - .0036, .0015); perle(EA + .0068, EY - .0020, .0006); perle(EA - .0170, EU - .0050, .0005); } if (o.schmuck === 'blatt') { for (const [a, b, r, w] of [[EA + .0052, EY - .0050, .0032, .5], [EA + .0010, EY - .0105, .0027, .1], [EA - .0046, EY - .0145, .0021, -.4]]) { x.save(); x.translate(a, b); x.rotate(w); x.fillStyle = C(F, .95); x.beginPath(); x.moveTo(0, r); x.quadraticCurveTo(r * .75, 0, 0, -r); x.quadraticCurveTo(-r * .75, 0, 0, r); x.fill(); x.restore(); } }
        if (o.schmuck === 'kohl') { const L = kurve([...hin(ob, 0, .0008), [EA + .0060, EY + .0004], [EA + .0135, EY + .0014]]); strich(L, .0046, C('#160a12', 1), t => .40 + .60 * t * (t > .95 ? (1 - t) * 20 : 1)); strich(kurve([...un.slice(2), [EA + .0050, EY - .0022]]), .0020, C('#160a12', .95), t => .30 + .70 * t); fleck(EM, EO + .0036, .016, .0032, F, .55); } });
    if (o.stirn === 'blume') { for (let i = 0; i < 5; i++) { const a = i * 1.2566; x.save(); x.translate(0, 1.6790); x.rotate(a); x.fillStyle = C(o.stirnF || '#c8203c', .95); x.beginPath(); x.moveTo(0, .0006); x.bezierCurveTo(.0024, .0018, .0018, .0050, 0, .0042); x.bezierCurveTo(-.0018, .0050, -.0024, .0018, 0, .0006); x.fill(); x.restore(); } perle(0, 1.6790, .0008, '#ffd98a'); }
    x.setTransform(1, 0, 0, 1, 0, 0);
}

/** skin: soft terminator with a warm edge, gloss on lips and cheeks. u: tG face paint, uRand = distance to the garment (attribute 'frei') */
export function machHaut(gemein) {
    const m = new THREE.MeshPhysicalMaterial({ color: '#f7d6c8', roughness: .50, sheen: .35, sheenRoughness: .5, sheenColor: '#ffd0c4', specularIntensity: .5, envMapIntensity: 1.35 });
    const u = m.userData.u = { tG: { value: null }, uLid: { value: 0 }, uLach: { value: 0 }, uHand: { value: new THREE.Vector4(9, 0, 0, 0) }, uNagel: { value: new THREE.Color('#e89aa6') }, uWarm: { value: new THREE.Color(.80, .36, .30) }, uSanft: { value: .66 }, uKR: { value: new THREE.Matrix3() }, ...gemein };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kan; attribute vec3 mLid, mLach; attribute float frei; varying vec4 vK; varying float vFrei, vSanft; uniform mat3 uKR; uniform float uLid, uLach, uSanft;').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n{ // drawn-face light: the surface of the face is lit as if it were a smooth egg, so nose, lids and lips throw no hard shadows\n vec3 e = kan.xyz - vec3(0., 1.655, -.030); vec3 ek = normalize(vec3(e.x * 1.05, e.y * .62, e.z)); float w = smoothstep(.0, .070, kan.z) * smoothstep(1.548, 1.572, kan.y) * smoothstep(.082, .052, abs(kan.x)) * step(kan.w, -.5); objectNormal = normalize(mix(objectNormal, uKR * ek, w * uSanft)); vSanft = w; }`)
            .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mLid * uLid + mLach * uLach; vK = kan; vFrei = frei;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vK; varying float vFrei, vSanft; uniform sampler2D tG; uniform vec3 uWarm; float lippe = 0., gesicht = 0.;')
            .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vFrei < -.004) { discard; }')
            .replace('#include <color_fragment>', `{ vec2 g = (vK.xy - vec2(${X0}, ${Y0})) / ${FE}; gesicht = step(0., vK.z - .03) * step(abs(g.x - .5), .5) * step(abs(g.y - .5), .5); vec4 a = texture2D(tG, g, -.5); a.a *= gesicht * smoothstep(.045, .075, vK.z + .4 * max(0., .04 - abs(vK.x))); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb / max(a.a, 1e-3) * step(1e-3, a.a), clamp(a.a, 0., 1.));
                lippe = gesicht * smoothstep(1.05, .85, length((vK.xy - vec2(0., 1.5826)) / vec2(.0165, .0085)));
                float knoechel = smoothstep(.98, 1.25, vK.w); diffuseColor.rgb *= mix(vec3(1.), vec3(1., .90, .88), knoechel * .7); }`)
            .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, 'directLight.color *= ( directLight.visible && receiveShadow ) ? mix($1, 1.0, vSanft * .80) : 1.0;'))
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(roughness, .62, vSanft), .24, lippe);')
            .replace('#include <aomap_fragment>', `{ float rk = smoothstep(.45, .88, 1. - abs(dot(normal, normalize(vViewPosition)))); vec3 zu = vec3(0.);
                #pragma unroll_loop_start
                for (int i = 1; i < 3; i++) { zu += saturate(dot(normal, directionalLights[i].direction)) * directionalLights[i].color; }
                #pragma unroll_loop_end
                reflectedLight.directDiffuse -= zu * BRDF_Lambert(material.diffuseColor) * (1. - rk) * .92; }
                { vec3 Ls = directionalLights[0].direction; float nl = dot(normal, Ls), w = saturate((nl + .45) / 1.45); vec3 q = directionalLights[0].color; reflectedLight.directDiffuse += diffuseColor.rgb * uWarm * (w * w - saturate(nl) * .72) * .10 * q;
                reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(vec3(1.), q / max(.5, max(q.r, max(q.g, q.b))), .5) * .17; reflectedLight.indirectDiffuse += diffuseColor.rgb * vSanft * q * .055; { float ra = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .42, .40) * ra * vSanft * .16; } float hals = smoothstep(1.558, 1.515, vK.y) * smoothstep(1.40, 1.50, vK.y) * smoothstep(.07, .0, abs(vK.x)) * step(vK.w, -.5); reflectedLight.indirectDiffuse *= 1. - .42 * hals; reflectedLight.directSpecular *= .8; float kante = smoothstep(.0, .012, vFrei); reflectedLight.indirectDiffuse *= mix(.62, 1., kante); reflectedLight.directDiffuse *= mix(.80, 1., kante); }`); };
    m.customProgramCacheKey = () => 'haut'; return m;
}

/** the eye: ball with a flat iris inside, light collects at the lower edge, two calm points of light. farben: dunkel, mitte, hell */
export function baueAugen(f, gemein) {
    const u = { uD: { value: new THREE.Color('#1c1440') }, uM: { value: new THREE.Color('#5a55c8') }, uH: { value: new THREE.Color('#bcd8ff') }, uBlick: { value: new THREE.Vector2() }, uLid: { value: 0 }, uHelle: { value: 1 }, ...gemein };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nattribute vec3 lokal; varying vec3 vL, vN, vV; void main() {\n#include <skinbase_vertex>\nvec3 transformed = position;\n#include <skinning_vertex>\nvec4 p = modelViewMatrix * vec4(transformed, 1.); vL = lokal; vec3 n = mat3(boneMatX) * normal; vN = normalize(normalMatrix * n); vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
        fragmentShader: `precision highp float; varying vec3 vL, vN, vV; uniform vec3 uD, uM, uH; uniform vec2 uBlick; uniform float uHelle, uZeit, uUmriss;
            float h1(float n) { return fract(sin(n) * 43758.5453); } float w1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
            void main() { vec2 p = vL.xy - uBlick; p.y *= .94; float r = length(p) / .69, a = atan(p.y, p.x), px = fwidth(r);
                vec3 weiss = vec3(.83, .80, .86) * mix(.55, 1., smoothstep(.50, -.05, vL.y)) * mix(.74, 1., smoothstep(1.0, .55, abs(vL.x)));
                float faser = .55 * w1(a * 20. + 40.) + .45 * w1(a * 43. + 9.), un = clamp(.5 - p.y * .78, 0., 1.);
                vec3 iris = mix(uD * .55, uM, smoothstep(.10, .62, un)); iris = mix(iris, mix(uM, uH, .75), smoothstep(.50, 1., un) * .85); iris *= mix(.86, 1.18, faser * smoothstep(.2, .7, r));
                iris += uH * exp(-pow((r - .56) / .09, 2.)) * .30 * smoothstep(.25, .9, un); iris += uH * pow(max(0., 1. - length((p - vec2(.02, -.36)) / vec2(.36, .20))), 1.4) * .85;          // light collects below
                iris = mix(uD * .16, iris, smoothstep(.36 - px, .46 + px, r + .02 * faser)); iris *= mix(1., .20, smoothstep(.82, .98, r));
                vec3 c = mix(weiss, iris, smoothstep(1.02 + px, .97 - px, r)); c *= mix(.42, 1., smoothstep(.50, .02, vL.y - .05 * abs(vL.x)));                        // shadow of the upper lid
                float l1 = smoothstep(1.08, .86, length((p - vec2(-.20, .13)) / vec2(.150, .180))), l2 = smoothstep(1.15, .7, length((p - vec2(.23, -.25)) / vec2(.075, .085))), l3 = smoothstep(1.2, .6, length((p - vec2(-.02, .10)) / vec2(.040, .045))), l4 = smoothstep(1.2, .6, length((p - vec2(-.06, -.40)) / vec2(.034, .034)));
                vec2 s = abs(p - vec2(.23, -.25)); float st = max(0., 1. - pow(s.x * s.y * 900., .5) - length(s) * 5.); c = mix(c, vec3(1.7), l1); c = mix(c, vec3(1.45), max(l2 * .9, st * .5)); c = mix(c, vec3(1.4), l3 * .85); c = mix(c, vec3(1.2), l4 * .7);
                float fr = pow(1. - max(0., dot(normalize(vV), normalize(vN))), 4.); c += fr * .08; gl_FragColor = vec4(c * uHelle, 1.); if (uUmriss > .5) { gl_FragColor = vec4(.5, .5, clamp(dot(c, vec3(.33)), 0., 1.), .93); } }` });
    mat.name = 'auge'; const teile = [], p = [], n = [], l = [], I = [];
    f.augen.forEach(A => { const g = new THREE.SphereGeometry(1, 40, 28, 0, Math.PI, .5, 2.14), q = g.attributes.position, n0 = p.length / 3; for (let i = 0; i < q.count; i++) { const a = new THREE.Vector3(q.getX(i), q.getY(i), q.getZ(i)); l.push(a.x * 1.0, a.y, a.z); const w = new THREE.Vector3(...A.m).addScaledVector(f.kX, a.x * A.b).addScaledVector(f.kY, a.y * A.b).addScaledVector(f.kZ, a.z * A.r), N = new THREE.Vector3().addScaledVector(f.kX, a.x).addScaledVector(f.kY, a.y).addScaledVector(f.kZ, a.z); p.push(w.x, w.y, w.z); n.push(N.x, N.y, N.z); } for (const i of g.index.array) { I.push(n0 + i); } g.dispose(); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('lokal', new THREE.Float32BufferAttribute(l, 3)); g.setIndex(I); const s = f.netz(g, mat, 4); s.name = 'augen'; return { netz: s, u };
}
export function machWimpern(gemein) { const m = new THREE.MeshBasicMaterial({ color: '#160a1a', side: THREE.DoubleSide }), u = m.userData.u = { uLid: { value: 0 }, ...gemein }; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mLid; uniform float uLid;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mLid * uLid;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uUmriss;\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (uUmriss > .5) { gl_FragColor = vec4(.5, .5, 0., .98); }'); }; m.customProgramCacheKey = () => 'wimper'; return m; }
export { starrAn };
