/* gesicht.js - face: skin that light passes into, make-up painted on the measured lines of the canonical face, eyes with depth. */
import * as THREE from '../lib/three.module.js';
import { lidLinien, starrAn } from './koerper.js';

const X0 = -.075, Y0 = 1.535, FE = .15;                    // painted part of the canonical face, metres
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
    const st = o.staerke === undefined ? 1 : o.staerke, [ob, un] = lidLinien().map(L => { const m = 9, A = []; for (let i = 0; i <= m; i++) { const z = mix(L[0][0], L[L.length - 1][0], i / m); let w = 0, y = 0; for (const p of L) { const k = Math.exp(-(((p[0] - z) / .0022) ** 2)); w += k; y += k * p[1]; } A.push([z, y / w]); } return A; });
    const bauch = t => Math.pow(Math.sin(Math.PI * Math.min(1, t)), .7);

    // ---- skin: warmth, light, soft shadow
    beide(() => {
        fleck(.0430, 1.6130, .0270, .0165, o.wange, .50 * st, .42); fleck(.0395, 1.6165, .0130, .0070, o.wange, .22 * st, .35);
        fleck(.0430, 1.6330, .0150, .0050, '#ffffff', .16, .45);
        fleck(.0600, 1.6050, .0170, .0420, dunkler(o.haut, .35, '#8a3a5c'), .16, -.2);
        fleck(.0055, 1.6010, .0030, .0018, dunkler(o.haut, .5, '#7a2038'), .30); fleck(.0118, 1.6055, .0030, .0050, dunkler(o.haut, .35, '#a04058'), .28);
    });
    fleck(0, 1.6115, .0095, .0060, o.wange, .22 * st); fleck(0, 1.6135, .0032, .0030, '#ffffff', .36); fleck(0, 1.628, .0030, .0200, '#ffffff', .22); fleck(0, 1.5600, .0120, .0040, dunkler(o.haut, .4, '#9a4058'), .26); fleck(0, 1.5480, .0140, .0080, o.wange, .12 * st); fleck(0, 1.5880, .0030, .0050, dunkler(o.haut, .25, '#a04a60'), .18);

    // ---- eyes
    beide(() => {
        const hin = (A, dx, dy, k = 0) => A.map((p, i) => [p[0] + dx + k * i / A.length, p[1] + dy]);
        // shadow: soft wide, deeper to the outer corner, shimmer in the middle and inside
        weichS(kurve([[.0135, 1.6432], [.020, 1.6480], [.0315, 1.6512], [.044, 1.6495], [.0535, 1.6450]]), .0125, o.lid, .62 * st, t => .35 + .65 * bauch(t), 9);
        fleck(.0470, 1.6462, .0120, .0062, dunkler(o.lid, .45), .50 * st, .35); fleck(.0510, 1.6440, .0090, .0035, dunkler(o.lid, .6), .40 * st, .65);
        fleck(.0300, 1.6500, .0085, .0030, heller(o.lid, .75), .50 * st); fleck(.0135, 1.6405, .0045, .0040, '#fff2ea', .50 * st);
        weichS(kurve([[.024, 1.6335], [.034, 1.6318], [.044, 1.6338], [.0505, 1.6400]]), .0052, o.lid, .42 * st, t => .3 + .7 * t, 6);
        weichS(kurve([[.019, 1.6325], [.030, 1.6295], [.042, 1.6312]]), .0035, '#ffffff', .22, bauch, 5);                 // small bright cushion below the eye
        // the line of the lid with a wing, soft shadow of the lashes over it
        const L = kurve([...hin(ob, 0, .0004), [.0515, 1.6432], [.0555, 1.6462]]); weichS(L, .0060, dunkler(o.lid, .75, '#1a0c20'), .55, t => .25 + .75 * Math.pow(t, .8) * (t > .9 ? (1 - t) * 10 : 1)); strich(L, .0026, C('#1a0c1e', .96), t => (.25 + .75 * t) * (t > .86 ? Math.pow((1 - t) / .14, .8) : 1));
        strich(kurve([...un.slice(5), [.0500, 1.6415]]), .0011, C('#4a2438', .75), t => .3 + .7 * t); strich(kurve(hin(un.slice(1, 8), 0, .0006)), .0010, C('#ffd9d6', .75), bauch);
        fleck(.0152, 1.6408, .0026, .0018, '#e8747c', .75);
        // crease above
        const K = kurve([[.0170, 1.6462], [.0230, 1.6502], [.0320, 1.6518], [.0415, 1.6500], [.0495, 1.6455]]); strich(K, .0011, C(dunkler(o.haut, .55, '#5a2038'), .75), t => Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), .6)); weichS(K, .0036, dunkler(o.haut, .5, '#7a3050'), .30, bauch, 5);
        // eyebrow: single hairs along a calm arch
        const B = kurve([[.0125, 1.6560], [.0200, 1.6585], [.0310, 1.6612], [.0425, 1.6614], [.0555, 1.6565]], 90), BW = t => .0054 * (t < .12 ? .55 + t * 3.75 : 1) * Math.pow(1 - Math.max(0, t - .3) / .7 * .92, .9); weichS(B, 1, o.braue, .95, BW, 6);
        let z = 77; const R = () => (z = (z * 16807) % 2147483647) / 2147483647; x.strokeStyle = C(dunkler(o.braue, .25, '#1c0c14'), .50); for (let i = 0; i < 190; i++) { const t = i / 190 * .97, p = B[Math.round(t * 90)], q = B[Math.min(90, Math.round(t * 90) + 3)], a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = BW(t), v = R() * 2 - 1, w = a + mix(1.0, .15, Math.min(1, t * 2.2)) * (v < .2 ? 1 : -.25), l = .0030 + .0016 * R(); x.lineWidth = .00016 + .00014 * R(); const px = p[0], py = p[1] + v * h * .42; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(w) * l * .6, py + Math.sin(w) * l * .6, px + Math.cos((w + a) / 2) * l, py + Math.sin((w + a) / 2) * l * .9); x.stroke(); }
        fleck(.0400, 1.6555, .0140, .0032, '#fff4ec', .30 * st, -.10);
    });

    // ---- lips: gradient towards the middle, soft edge, gloss
    const mitte = 1.5775, OB = kurve([[-.0188, 1.5792], [-.0105, 1.5830], [-.0040, 1.5856], [0, 1.5843], [.0040, 1.5856], [.0105, 1.5830], [.0188, 1.5792]], 70), UB = kurve([[.0188, 1.5792], [.0125, 1.5706], [.0050, 1.5660], [0, 1.5654], [-.0050, 1.5660], [-.0125, 1.5706], [-.0188, 1.5792]], 70);
    const gross = k => OB.concat(UB).map(p => [p[0] * k, mitte - .002 + (p[1] - mitte + .002) * k]); for (let i = 0; i < 9; i++) { flaeche(gross(1.10 - i * .026), C(i < 5 ? heller(o.lippe, .12) : o.lippe, .22)); }
    x.save(); x.beginPath(); gross(1.0).forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.clip(); fleck(0, mitte - .001, .0165, .0052, dunkler(o.lippe, .35, '#a01440'), .60); fleck(0, 1.5700, .0085, .0022, heller(o.lippe, .75), .60); fleck(.0040, 1.5822, .0032, .0012, heller(o.lippe, .7), .42); fleck(-.0040, 1.5822, .0032, .0012, heller(o.lippe, .7), .42);
    x.strokeStyle = C(dunkler(o.lippe, .4), .10); x.lineWidth = .00022; for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(i * .0012, mitte); x.quadraticCurveTo(i * .00145, mitte - .006, i * .00125, mitte - .013); x.stroke(); } x.restore();
    strich(kurve([[-.0196, 1.5795], [-.0110, 1.5784], [-.0035, 1.5781], [0, 1.5772], [.0035, 1.5781], [.0110, 1.5784], [.0196, 1.5795]], 50), .0027, C(dunkler(o.lippe, .7, '#3a0618'), .72), t => .35 + .65 * bauch(t)); beide(() => fleck(.0200, 1.5796, .0026, .0018, dunkler(o.haut, .5, '#8a2a48'), .42));

    // ---- jewellery on the skin
    const F = o.schmuckF || '#ffffff', perle = (px, py, r, f = F) => { fleck(px, py, r * 1.9, r * 1.9, dunkler(o.haut, .5, '#602040'), .35); x.fillStyle = C(f, 1); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); fleck(px - r * .25, py + r * .3, r * .7, r * .7, '#ffffff', 1); }, stern = (px, py, r, f = F, w = 0) => { x.save(); x.translate(px, py); x.rotate(w); x.fillStyle = C(f, 1); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, k = i % 2 ? .20 : i % 4 ? .42 : 1; x[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r * k, Math.cos(a) * r * k); } x.closePath(); x.fill(); x.restore(); fleck(px, py, r * .8, r * .8, '#ffffff', .8); };
    beide(s => { if (o.schmuck === 'perlen') { [[.0300, 1.6278, .00055], [.0350, 1.6272, .0007], [.0400, 1.6282, .0009], [.0448, 1.6306, .0011], [.0490, 1.6343, .0009], [.0522, 1.6386, .0007]].forEach(p => perle(...p)); } if (o.schmuck === 'sterne') { stern(.0530, 1.6385, .0030); stern(.0490, 1.6325, .0020); stern(.0435, 1.6290, .0014); perle(.0558, 1.6430, .0006); perle(.0388, 1.6272, .0005); } if (o.schmuck === 'blatt') { for (const [a, b, r, w] of [[.0560, 1.6400, .0036, .5], [.0525, 1.6335, .0030, .1], [.0480, 1.6290, .0024, -.4]]) { x.save(); x.translate(a, b); x.rotate(w); x.fillStyle = C(F, .95); x.beginPath(); x.moveTo(0, r); x.quadraticCurveTo(r * .75, 0, 0, -r); x.quadraticCurveTo(-r * .75, 0, 0, r); x.fill(); x.restore(); } }
        if (o.schmuck === 'kohl') { const L = kurve([...ob, [.0560, 1.6420], [.0660, 1.6428]]); strich(L, .0048, C('#140a10', 1), t => .45 + .55 * t * (t > .95 ? (1 - t) * 20 : 1)); strich(kurve([...un.slice(1), [.0540, 1.6402]]), .0022, C('#140a10', .95), t => .4 + .6 * t); if (s === 1) { fleck(.03, 1.6515, .016, .0035, F, .5); } else { fleck(.03, 1.6515, .016, .0035, F, .5); } } });
    if (o.stirn === 'blume') { for (let i = 0; i < 5; i++) { const a = i * 1.2566; x.save(); x.translate(0, 1.6700); x.rotate(a); x.fillStyle = C(o.stirnF || '#c8203c', .95); x.beginPath(); x.moveTo(0, .0006); x.bezierCurveTo(.0024, .0018, .0018, .0050, 0, .0042); x.bezierCurveTo(-.0018, .0050, -.0024, .0018, 0, .0006); x.fill(); x.restore(); } perle(0, 1.6700, .0008, '#ffd98a'); }
    x.setTransform(1, 0, 0, 1, 0, 0);
}

/** skin: soft terminator with a warm edge, gloss on lips and cheeks. u: tG face paint, uRand = distance to the garment (attribute 'frei') */
export function machHaut(gemein) {
    const m = new THREE.MeshPhysicalMaterial({ color: '#f7d6c8', roughness: .50, sheen: .35, sheenRoughness: .5, sheenColor: '#ffd0c4', specularIntensity: .5, envMapIntensity: 1.35 });
    const u = m.userData.u = { tG: { value: null }, uLid: { value: 0 }, uLach: { value: 0 }, uHand: { value: new THREE.Vector4(9, 0, 0, 0) }, uNagel: { value: new THREE.Color('#e89aa6') }, uWarm: { value: new THREE.Color(.80, .36, .30) }, ...gemein };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kan; attribute vec3 mLid, mLach; attribute float frei; varying vec4 vK; varying float vFrei; uniform float uLid, uLach;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mLid * uLid + mLach * uLach; vK = kan; vFrei = frei;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vK; varying float vFrei; uniform sampler2D tG; uniform vec3 uWarm; float lippe = 0., gesicht = 0.;')
            .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vFrei < -.004) { discard; }')
            .replace('#include <color_fragment>', `{ vec2 g = (vK.xy - vec2(${X0}, ${Y0})) / ${FE}; gesicht = step(0., vK.z - .03) * step(abs(g.x - .5), .5) * step(abs(g.y - .5), .5); vec4 a = texture2D(tG, g, -.5); a.a *= gesicht * smoothstep(.045, .075, vK.z + .4 * max(0., .04 - abs(vK.x))); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb / max(a.a, 1e-3) * step(1e-3, a.a), clamp(a.a, 0., 1.));
                lippe = gesicht * smoothstep(1.05, .85, length((vK.xy - vec2(0., 1.5755)) / vec2(.0195, .0105)));
                float knoechel = smoothstep(.98, 1.25, vK.w); diffuseColor.rgb *= mix(vec3(1.), vec3(1., .90, .88), knoechel * .7); }`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .27, lippe);')
            .replace('#include <aomap_fragment>', `{ float rk = smoothstep(.45, .88, 1. - abs(dot(normal, normalize(vViewPosition)))); vec3 zu = vec3(0.);
                #pragma unroll_loop_start
                for (int i = 1; i < 3; i++) { zu += saturate(dot(normal, directionalLights[i].direction)) * directionalLights[i].color; }
                #pragma unroll_loop_end
                reflectedLight.directDiffuse -= zu * BRDF_Lambert(material.diffuseColor) * (1. - rk) * .92; }
                { vec3 Ls = directionalLights[0].direction; float nl = dot(normal, Ls), w = saturate((nl + .45) / 1.45); vec3 q = directionalLights[0].color; reflectedLight.directDiffuse += diffuseColor.rgb * uWarm * (w * w - saturate(nl) * .72) * .10 * q;
                reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(vec3(1.), q / max(.5, max(q.r, max(q.g, q.b))), .5) * .17; float hals = smoothstep(1.545, 1.505, vK.y) * smoothstep(1.40, 1.50, vK.y) * smoothstep(.07, .0, abs(vK.x)) * step(vK.w, -.5); reflectedLight.indirectDiffuse *= 1. - .42 * hals; reflectedLight.directSpecular *= .8; float kante = smoothstep(.0, .012, vFrei); reflectedLight.indirectDiffuse *= mix(.62, 1., kante); reflectedLight.directDiffuse *= mix(.80, 1., kante); }`); };
    m.customProgramCacheKey = () => 'haut'; return m;
}

/** the eye: ball with a flat iris inside, light collects at the lower edge, two calm points of light. farben: dunkel, mitte, hell */
export function baueAugen(f, gemein) {
    const u = { uD: { value: new THREE.Color('#1c1440') }, uM: { value: new THREE.Color('#5a55c8') }, uH: { value: new THREE.Color('#bcd8ff') }, uBlick: { value: new THREE.Vector2() }, uLid: { value: 0 }, uHelle: { value: 1 }, ...gemein };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nattribute vec3 lokal; varying vec3 vL, vN, vV; void main() {\n#include <skinbase_vertex>\nvec3 transformed = position;\n#include <skinning_vertex>\nvec4 p = modelViewMatrix * vec4(transformed, 1.); vL = lokal; vec3 n = mat3(boneMatX) * normal; vN = normalize(normalMatrix * n); vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
        fragmentShader: `precision highp float; varying vec3 vL, vN, vV; uniform vec3 uD, uM, uH; uniform vec2 uBlick; uniform float uHelle, uZeit, uUmriss;
            float h1(float n) { return fract(sin(n) * 43758.5453); } float w1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
            void main() { vec2 p = vL.xy - uBlick; float r = length(p) / .60, a = atan(p.y, p.x), px = fwidth(r);
                vec3 weiss = vec3(.74, .70, .75) * mix(.45, 1., smoothstep(.55, .0, vL.y + .12)) * mix(.62, 1., smoothstep(1.0, .45, abs(vL.x))); weiss = mix(weiss, vec3(.90, .62, .62), smoothstep(.72, 1.0, abs(vL.x)) * .35);
                float faser = .55 * w1(a * 22. + 40.) + .45 * w1(a * 47. + 9.), strahl = mix(.72, 1.25, faser * smoothstep(.25, .6, r));
                float unten = smoothstep(.75, -.95, p.y / .60); vec3 iris = mix(uD * .8, uM, smoothstep(.0, .62, unten)) * strahl; iris = mix(iris, uH, smoothstep(.42, 1., unten) * smoothstep(.98, .60, r) * smoothstep(.30, .55, r) * .85 * mix(.7, 1.2, faser));
                iris += uH * exp(-pow((r - .52) / .10, 2.)) * .18 * faser; iris *= mix(1., .16, smoothstep(.80, .97, r)); iris = mix(uD * .10, iris, smoothstep(.34 - px, .42 + px, r + .02 * faser));
                vec3 c = mix(weiss, iris, smoothstep(1.02, .96 - px, r)); c *= mix(.34, 1., smoothstep(.40, .04, vL.y - .06 * abs(vL.x)));                        // shadow of upper lid and lashes
                vec2 g1 = p - vec2(-.19, .17), g2 = p - vec2(.20, -.24), g3 = p - vec2(-.02, .28); float l1 = smoothstep(1.10, .80, length(g1 / vec2(.125, .155))), l2 = smoothstep(1.2, .6, length(g2 / vec2(.060, .060))), l3 = smoothstep(1.2, .5, length(g3 / vec2(.035, .045)));
                c = mix(c, vec3(1.55), l1); c = mix(c, vec3(1.25), l2 * .85); c = mix(c, vec3(1.3), l3 * .8); float fr = pow(1. - max(0., dot(normalize(vV), normalize(vN))), 4.); c += fr * .10; gl_FragColor = vec4(c * uHelle, 1.); if (uUmriss > .5) { gl_FragColor = vec4(.5, .5, clamp(dot(c, vec3(.33)), 0., 1.), .93); } }` });
    mat.name = 'auge'; const teile = [], p = [], n = [], l = [], I = [];
    f.augen.forEach(A => { const g = new THREE.SphereGeometry(1, 40, 28, 0, Math.PI, .5, 2.14), q = g.attributes.position, n0 = p.length / 3; for (let i = 0; i < q.count; i++) { const a = new THREE.Vector3(q.getX(i), q.getY(i), q.getZ(i)); l.push(a.x * 1.0, a.y, a.z); const w = new THREE.Vector3(...A.m).addScaledVector(f.kX, a.x * A.b).addScaledVector(f.kY, a.y * A.b).addScaledVector(f.kZ, a.z * A.r), N = new THREE.Vector3().addScaledVector(f.kX, a.x).addScaledVector(f.kY, a.y).addScaledVector(f.kZ, a.z); p.push(w.x, w.y, w.z); n.push(N.x, N.y, N.z); } for (const i of g.index.array) { I.push(n0 + i); } g.dispose(); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('lokal', new THREE.Float32BufferAttribute(l, 3)); g.setIndex(I); const s = f.netz(g, mat, 4); s.name = 'augen'; return { netz: s, u };
}
export function machWimpern(gemein) { const m = new THREE.MeshBasicMaterial({ color: '#160a1a', side: THREE.DoubleSide }), u = m.userData.u = { uLid: { value: 0 }, ...gemein }; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 mLid; uniform float uLid;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += mLid * uLid;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uUmriss;\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (uUmriss > .5) { gl_FragColor = vec4(.5, .5, 0., .98); }'); }; m.customProgramCacheKey = () => 'wimper'; return m; }
export { starrAn };
