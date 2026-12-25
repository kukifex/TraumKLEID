/* stoff.js - the fabrics of version A: MeshPhysicalMaterial, extended by cloth surface from a position texture, colour that flows
   from the finger, embroidery, glitter in the depth and the shadow inside the folds. */
import * as THREE from '../lib/three.module.js';

/* one fabric = eight numbers: roughness, metalness, sheen, iridescence | anisotropy, star depth, velvet, weave */
export const STOFFE = {
    seide:  { name: 'Seide', a: [.27, .46, .12, .0], b: [.70, 0, 0, .25] },
    samt:   { name: 'Samt', a: [.92, 0, 1, 0], b: [0, 0, 1, .2] },
    perle:  { name: 'Perlmutt', a: [.24, .42, .12, 1], b: [.15, 0, 0, .1] },
    sterne: { name: 'Sternenstoff', a: [.34, .28, .22, .22], b: [.25, 1, 0, .1] }
};

export const GLSL_TUCH = `
uniform highp sampler2D tPos; uniform vec3 gitter;     // the texture carries one more point at every edge
void tuchPunkt(vec2 u, out vec3 P, out vec3 dU, out vec3 dV, out vec3 kr) {
    vec2 g = vec2(u.x * (gitter.z > .5 ? gitter.x : gitter.x - 1.), u.y * (gitter.y - 1.)); vec2 i = min(floor(g), gitter.xy - (gitter.z > .5 ? vec2(1., 2.) : vec2(2.))), f = g - i;
    vec2 f2 = f * f, f3 = f2 * f, q = 1. - f;
    vec2 w0 = q * q * q / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w2 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6., w3 = f3 / 6.;
    vec2 d0 = -q * q / 2., d1 = (3. * f2 - 4. * f) / 2., d2 = (1. + 2. * f - 3. * f2) / 2., d3 = f2 / 2.;
    vec2 e0 = q, e1 = 3. * f - 2., e2 = 1. - 3. * f, e3 = f;
    P = dU = dV = vec3(0.); vec3 k1 = vec3(0.), k2 = vec3(0.);
    float wx[4] = float[4](w0.x, w1.x, w2.x, w3.x), wy[4] = float[4](w0.y, w1.y, w2.y, w3.y), dx[4] = float[4](d0.x, d1.x, d2.x, d3.x), dy[4] = float[4](d0.y, d1.y, d2.y, d3.y), ex[4] = float[4](e0.x, e1.x, e2.x, e3.x);
    for (int b = 0; b < 4; b++) { for (int a = 0; a < 4; a++) { vec3 p = texelFetch(tPos, ivec2(int(i.x) + a, int(i.y) + b), 0).xyz; P += p * wx[a] * wy[b]; dU += p * dx[a] * wy[b]; dV += p * wx[a] * dy[b]; k1 += p * ex[a] * wy[b]; } }
    kr = k1 / max(1e-5, dot(dU, dU));      // bend across the folds, 1/m
}`;

export const GLSL_WIEGE = `
uniform vec4 uWiege; uniform vec2 uDreh;
vec3 wiege(vec3 p) { float h = max(0., p.y - 1.10); return p + vec3(uWiege.x * h, -.5 * uWiege.x * uWiege.x * h, uWiege.y * h) + vec3(0., uWiege.z * smoothstep(1.12, 1.40, p.y), uWiege.w * smoothstep(1.15, 1.32, p.y) * smoothstep(1.52, 1.38, p.y) * step(0., p.z)); }`;

const GLSL_STOFF = `
uniform vec3 cA1, cA2, cB1, cB2; uniform vec4 pA, pA2, pB, pB2; uniform vec4 uFluss; uniform float uZeit, uArt, uFertig; uniform sampler2D tStick, tRausch; uniform vec3 uFaden; uniform vec4 uStick;
varying vec3 vLeib; varying vec2 vUvT, vFlach; varying vec4 vFalte;
float zuf(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
// points of light in a grid; every one has its own direction in which it flashes
float funken(vec2 p, float n, float s, vec3 h, float schaerfe, out float kern) {
    vec2 c = p * n, i = floor(c), f = fract(c) - .5; float a = zuf(i + s), b = zuf(i * 1.7 + s + 3.1), d = zuf(i * 2.3 + s + 7.7); kern = 0.;
    vec2 o = (vec2(a, b) - .5) * .6; float r = mix(.05, .16, d * d), px = length(fwidth(c)) * .7; vec2 q = f - o; float l = length(q);
    float strahl = max(0., 1. - l / (r * 2.6)); strahl *= strahl * (1. / (1. + 90. * abs(q.x * q.y) / (r * r)));
    kern = (smoothstep(r * .5 + px, r * .5 - px, l) + strahl * .7) * step(.35, d) * min(1., r / max(px, 1e-4));
    vec3 t = normalize(vec3(a - .5, b - .5, .55)); float z = pow(max(0., dot(t, h)), schaerfe); return kern * (z + .05);
}
vec4 stick(vec2 u) { return texture2D(tStick, u); }
`;

/* art: 0 skirt outside, 1 under skirt, 2 bodice, 3 band */
export function machStoff(o) {
    const m = new THREE.MeshPhysicalMaterial({ side: o.tuch ? THREE.DoubleSide : THREE.FrontSide, roughness: .5, metalness: .1, sheen: 1, sheenRoughness: .4, sheenColor: 0xffffff, iridescence: .5, iridescenceIOR: 1.6, iridescenceThicknessRange: [120, 420], anisotropy: .5, envMapIntensity: 1 });
    const u = m.userData.u = {
        cA1: { value: new THREE.Color() }, cA2: { value: new THREE.Color() }, cB1: { value: new THREE.Color() }, cB2: { value: new THREE.Color() },
        pA: { value: new THREE.Vector4() }, pA2: { value: new THREE.Vector4() }, pB: { value: new THREE.Vector4() }, pB2: { value: new THREE.Vector4() },
        uFluss: { value: new THREE.Vector4(0, 1, 0, 9) }, uFertig: { value: 1 }, uArt: { value: o.art }, uFaden: { value: new THREE.Color(o.faden || '#ffdb9a') }, uStick: { value: new THREE.Vector4(1, 1, 1, 1) },
        tPos: { value: null }, gitter: { value: new THREE.Vector3() }, ...o.gemein };
    m.defines = { ...m.defines, ...(o.tuch ? { TUCH: 1 } : {}) };
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
            varying vec3 vLeib; varying vec2 vUvT, vFlach; varying vec4 vFalte; ${GLSL_WIEGE}
            #ifdef TUCH
            ${GLSL_TUCH}
            uniform vec4 uFlach;
            #else
            attribute vec2 kante;
            #endif`)
            .replace('#include <beginnormal_vertex>', `
            #ifdef TUCH
                vec3 tP, tU, tV, tK; tuchPunkt(uv, tP, tU, tV, tK); vec3 objectNormal = normalize(cross(tV, tU)); { float bo = smoothstep(.012, .070, tP.y); objectNormal = normalize(mix(normalize(vec3(tP.x * .25 + sin(tP.z * 9.) * .18, 1., tP.z * .25 + sin(tP.x * 8.) * .18)), objectNormal, mix(.12, 1., bo))); }
                #ifdef USE_TANGENT
                vec3 objectTangent = normalize(tV);
                #endif
                vUvT = uv; vFalte = vec4(dot(tK, objectNormal), tP); vLeib = vec3(tP.x * uDreh.x - tP.z * uDreh.y, tP.y, tP.x * uDreh.y + tP.z * uDreh.x);
                float rr = uFlach.x + uv.y * uFlach.y, ph = uv.x * uFlach.z; vFlach = vec2(cos(ph), sin(ph)) * rr;
            #else
                vec3 objectNormal = normal;
                #ifdef USE_TANGENT
                vec3 objectTangent = normalize(vec3(0., 1., 0.) - normal * normal.y);
                #endif
                vUvT = kante; vFalte = vec4(0.); vLeib = position; vFlach = vec2(kante.x * .115, position.y);
            #endif`)
            .replace('#include <begin_vertex>', `
            #ifdef TUCH
                vec3 transformed = tP;
            #else
                vec3 transformed = wiege(position);
            #endif`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_STOFF)
            .replace('#include <color_fragment>', `
            float fl = distance(vLeib, uFluss.xyz) + (texture2D(tRausch, vLeib.xy * 1.3 + vLeib.z).r - .5) * .34 * min(1., uFluss.w * 2.);
            float M = uFertig > .5 ? 1. : smoothstep(uFluss.w, uFluss.w - .16, fl), saum = uFertig > .5 ? 0. : smoothstep(uFluss.w - .26, uFluss.w - .07, fl) * smoothstep(uFluss.w + .03, uFluss.w - .05, fl);
            vec4 P1 = mix(pA, pB, M), P2 = mix(pA2, pB2, M); float hoch = uArt < 1.5 ? smoothstep(.05, .95, vUvT.y) : 0.;
            vec3 farbe = mix(mix(cA1, cA2, hoch), mix(cB1, cB2, hoch), M); float faden = 0., perle = 0., relief = 0.;
            #ifdef TUCH
                if (uArt > .5 && uArt < 1.5) { float w = atan(vLeib.x, vLeib.z); if (abs(w) > 1.02) { discard; } }
            #endif
            // embroidery: at the hem, along the opening, in the middle of the bodice
            vec4 st = vec4(0.);
            #ifdef TUCH
                if (uArt < .5) {
                    float vH = (1. - vUvT.y) * uFlach2.x; vec2 a = vec2(vUvT.x * 30., 1. - vH / .34); st = vH < .34 ? stick(vec2(a.x, 1. - a.y)) : vec4(0.);
                    float vK = min(vUvT.x, 1. - vUvT.x) * (uFlach.x + vUvT.y * uFlach.y) * uFlach.z; float g = vUvT.y * uFlach.y / .62; if (vK < .155 && vH > .10) { vec4 s2 = stick(vec2(g * 2.2, vK / .155 * .62)); st = max(st * smoothstep(.0, .16, vK), s2 * smoothstep(.10, .16, vH)); }
                } else { float vH = (1. - vUvT.y) * uFlach.y; if (vH < .22) { st = stick(vec2(vUvT.x * 34., vH / .22)) * .9; } }
            #else
                if (uArt > 1.5 && uArt < 2.5) { float x = vLeib.x / .20, y = (vLeib.y - 1.03) / .36; st = texture2D(tMieder, vec2(x + .5, y)); st *= step(0., vLeib.z) * step(abs(x), .5); }
            #endif
            faden = st.r * uStick.x; perle = st.g * uStick.x; relief = st.b * uStick.x;
            float tief = P2.y;                        // star fabric: colour sinks towards night, a thin cloud inside
            vec3 nebel = texture2D(tRausch, vFlach * .55).rgb; farbe = mix(farbe, farbe * (.20 + .95 * pow(nebel.g, 1.6)) + farbe.bgr * .10 * nebel.b, tief);
            farbe = mix(farbe, pow(farbe, vec3(1.35)) * .46, P2.z);              // velvet: deep middle
            farbe = mix(farbe, sqrt(farbe) * .55 + .42, P1.w * .55 * (1. - tief));       // mother of pearl: milky
            float web = texture2D(tRausch, vFlach * 7.).a; farbe *= 1. + (web - .5) * .09 * P2.w;
            diffuseColor.rgb = mix(farbe, uFaden, clamp(faden * .92 + perle, 0., 1.));`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(P1.x, .30, clamp(faden + perle, 0., 1.)) + (web - .5) * .10 * P2.w;')
            .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(P1.y, .60, clamp(faden, 0., 1.)); metalnessFactor = mix(metalnessFactor, .25, perle);')
            // folded cloth on the floor always shows its good side
            .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', o.tuch ? '( gl_FrontFacing || vLeib.y < .055 ) ? 1.0 : - 1.0' : '1.0'))
            .replace('#include <normal_fragment_maps>', `
            { vec2 k = (texture2D(tRausch, vFlach * 1.9 + .37).ba - .5) * mix(.16, .05, P2.z) + (texture2D(tRausch, vFlach * 5.3).ba - .5) * .07;
              vec3 pX = dFdx(-vViewPosition), pY = dFdy(-vViewPosition); float hX = dFdx(relief), hY = dFdy(relief); vec3 r1 = cross(pY, normal), r2 = cross(normal, pX); float det = dot(pX, r1) * faceDirection; vec3 gr = sign(det) * (hX * r1 + hY * r2) * .0011;
              normal = normalize(normal + tbn[0] * k.x + tbn[1] * k.y); normal = normalize(abs(det) * normal - gr); }`)
            .replace('#include <emissivemap_fragment>', `
            { vec3 V = normalize(vViewPosition), Lm = normalize(vec3(-.45, .62, .65)), Hh = normalize(V + Lm); vec3 h = normalize(vec3(dot(Hh, tbn[0]), dot(Hh, tbn[1]), dot(Hh, normal))), vt = vec3(dot(V, tbn[0]), dot(V, tbn[1]), max(.25, dot(V, normal)));
              float k1, k2, k3; vec2 par = vt.xy / vt.z; float g = 0.; vec3 e = vec3(0.);
              if (tief > .01) { e += vec3(.85, .92, 1.) * funken(vFlach - par * .012, 26., 1., h, 6., k1) * 5.; e += vec3(1., .82, .95) * funken(vFlach - par * .035, 15., 5., h, 4., k2) * 5.; e += vec3(.75, .85, 1.) * funken(vFlach - par * .060, 48., 9., h, 3., k3) * 2.6; e *= tief; e += farbe * (.10 + .9 * pow(nebel.r, 3.)) * tief * .55; }
              { float nv = max(0., dot(normal, V)), li = .35 + .65 * smoothstep(-.4, .8, dot(normal, Lm)); e += pow(max(farbe, vec3(.004)), vec3(.62)) * pow(1. - nv, 2.1) * P2.z * 1.05 * li * (1. - faden); }      // velvet: bright edges of every fold
              float fein = funken(vFlach, 95., 2., h, 22., k1); e += (farbe * .6 + .5) * fein * 2.6 * (1. - P2.z * .75) * (.35 + .65 * hoch) * uStick.y;
              float glanz = funken(vFlach, 160., 4., h, 14., k2); e += uFaden * (glanz * 3.5 + .10) * faden; e += uFaden * perle * pow(max(0., dot(normal, Hh)), 40.) * 2.2;
              totalEmissiveRadiance += e; totalEmissiveRadiance += (mix(cB1, cB2, hoch) * .8 + .35) * saum * (1.2 + 2.5 * funken(vFlach, 60., 6., vec3(0., 0., 1.), 1., k3)); }`)
            .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
              material.sheenColor = mix(mix(vec3(.5), farbe * 2.2 + .10, .85), sqrt(farbe * 2.4) * .95 + .08, P2.z) * P1.z * (1. - faden); material.sheenRoughness = mix(.45, .30, P2.z);
              material.iridescence = P1.w * (1. - faden); material.iridescenceThickness = 250. + 190. * nebel.r + 60. * vFalte.x * .1; material.anisotropy = P2.x * (1. - faden); material.alphaT = mix(pow2(material.roughness), 1., pow2(material.anisotropy));`)
            .replace('#include <aomap_fragment>', `
              float hohl = clamp(vFalte.x * -faceDirection * .040, -1., 1.); float ao = mix(1., .34, smoothstep(0., .85, -hohl)) ;
              #ifdef TUCH
                ao *= mix(.45, 1., smoothstep(.0, .11, vLeib.y)) * mix(.55, 1., smoothstep(1.11, .98, vLeib.y)); if (uArt > .5) { float w = abs(atan(vLeib.x, vLeib.z)); ao *= mix(1., .30, smoothstep(.22, .62, w)); }
                if (faceDirection < 0.) { ao *= .55; }
              #endif
              reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao; reflectedLight.directDiffuse *= mix(1., ao, .55); reflectedLight.directSpecular *= mix(1., ao, .5);
              #ifdef USE_SHEEN
              sheenSpecularIndirect *= ao; sheenSpecularDirect *= mix(1., ao, .5);
              #endif`)
            .replace('uniform vec4 uStick;', 'uniform vec4 uStick; uniform vec4 uFlach, uFlach2; uniform sampler2D tMieder;');
    };
    m.customProgramCacheKey = () => 'stoff' + (o.tuch ? 't' : 'k');
    u.uFlach = { value: new THREE.Vector4(.17, 1.2, 5, 0) }; u.uFlach2 = { value: new THREE.Vector4(1.13, 0, 0, 0) };
    return m;
}

/* shadow pass of a cloth */
export function schattenStoff(u) {
    const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    d.onBeforeCompile = s => { Object.assign(s.uniforms, { tPos: u.tPos, gitter: u.gitter }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_TUCH).replace('#include <begin_vertex>', 'vec3 transformed, a1, a2, a3; tuchPunkt(uv, transformed, a1, a2, a3); transformed += normalize(vec3(2.2, -2.75, -3.4)) * .022;'); };
    d.customProgramCacheKey = () => 'tuchschatten'; return d;
}

/* tulle: sheer, gets denser where one looks along it; stars sewn on; light shines through */
export function machTuell(o) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, defines: { TUCH: 1 },
        uniforms: { tPos: { value: null }, gitter: { value: new THREE.Vector3() }, uFarbe: { value: new THREE.Color('#cfd8ff') }, uFarbe2: { value: new THREE.Color('#ffffff') }, uDicht: { value: o.dicht }, uFlach: { value: new THREE.Vector4(.11, .8, 4, 0) }, uSaum: { value: o.saum }, uMuster: { value: o.muster || 1 }, ...o.gemein },
        vertexShader: `${GLSL_TUCH} ${GLSL_WIEGE} uniform vec4 uFlach; varying vec3 vN, vP; varying vec2 vU, vF; varying float vK;
            void main() { vec3 a, b, k, p; tuchPunkt(uv, p, a, b, k); vN = normalize(cross(b, a)); vK = dot(k, vN); vP = p; vU = uv; float r = uFlach.x + uv.y * uFlach.y, f = uv.x * uFlach.z; vF = vec2(cos(f), sin(f)) * r; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader: `precision highp float; varying vec3 vN, vP; varying vec2 vU, vF; varying float vK; uniform vec3 uFarbe, uFarbe2; uniform float uDicht, uSaum, uMuster, uZeit; uniform vec4 uFlach; uniform sampler2D tStick, tRausch; ${GLSL_STOFF.match(/float zuf[\s\S]*?\n}\n(?=vec4 stick)/)[0]}
            void main() { vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) { N = -N; } float nv = max(.06, dot(N, V));
                float a = 1. - pow(1. - uDicht, 1. / nv); a = min(a, .72); float vH = (1. - vU.y) * uFlach.y;
                vec4 st = vH < uSaum ? texture2D(tStick, vec2(vU.x * uMuster, vH / uSaum)) : vec4(0.); float saum = smoothstep(.010, .004, vH);
                vec3 L = normalize(vec3(-.5, .75, .5)), R = normalize(vec3(-.55, .45, -.75)); float d = .5 + .5 * dot(N, L), ruck = pow(max(0., dot(-V, R)), 3.);
                vec3 c = mix(uFarbe, uFarbe2, vU.y * vU.y) * (.30 + .62 * d + 1.3 * ruck + .55 * pow(1. - nv, 3.));
                float k1, k2; vec3 H = normalize(V + L), T = normalize(cross(N, vec3(0., 1., .01))), B = cross(N, T); vec3 h = vec3(dot(H, T), dot(H, B), dot(H, N));
                float s = funken(vF, 24., 3., h, 5., k1), s2 = funken(vF, 80., 8., h, 18., k2); float f = clamp(st.r * .75 + st.g, 0., 1.) + saum;
                c += vec3(.95, .97, 1.) * (s * 3.4 + s2 * 2.2) * (.4 + .6 * vU.y) + f * vec3(.75, .8, 1.) * (.35 + .5 * d); a = clamp(a + k1 * .55 + f * .55, 0., .95); a *= smoothstep(0., .03, vU.y);
                gl_FragColor = vec4(c, a); }` });
}
