/* stoff.js - the fabrics of version A: MeshPhysicalMaterial, extended by cloth surface from a position texture, colour that flows
   from the finger, embroidery, glitter in the depth and the shadow inside the folds. */
import * as THREE from '../lib/three.module.js';

/* one fabric = 16 numbers: a roughness, metalness, sheen, iridescence | b anisotropy, star depth, velvet, weave
   | c sheer, lace, crystals, flowing light | d brocade, two-tone, pleats, scales (1 = shell, 2 = leaf, 3 = petal) */
const S = (name, a, b, c = [0, 0, 0, 0], d = [0, 0, 0, 0], so = 0) => ({ name, a, b, c, d, so });     // so = special: 1 galaxy 2 opal 3 water 4 sequins 5 crushed velvet 6 moire 7 batik 8 boucle 9 ice 10 feathers 11 fire
export const STOFFE = {
    seide: S('Seide', [.30, .40, .15, 0], [.62, 0, 0, .25]), satin: S('Satin', [.21, .40, .05, 0], [.85, 0, 0, .05]), samt: S('Samt', [.92, 0, 1, 0], [0, 0, 1, .2]),
    tuell: S('Tüll', [.62, 0, .3, 0], [0, 0, 0, 0], [.62, 0, .12, 0]), spitze: S('Spitze', [.70, 0, .4, 0], [0, 0, 0, .2], [0, 1, 0, 0]), brokat: S('Brokat', [.42, .25, .2, 0], [.2, 0, 0, .7], [0, 0, 0, 0], [1, 0, 0, 0]),
    perle: S('Perlmutt', [.24, .42, .12, 1], [.15, 0, 0, .1]), sterne: S('Sternenstoff', [.34, .28, .22, .22], [.25, 1, 0, .1]), chiffon: S('Chiffon', [.60, 0, .5, 0], [.1, 0, 0, .1], [.40, 0, 0, 0]),
    organza: S('Organza', [.20, .25, .1, .45], [.4, 0, 0, .1], [.52, 0, .05, 0]), kristall: S('Glasperlen', [.30, .30, .1, .25], [0, 0, 0, .1], [0, 0, 1, 0]), lame: S('Lamé', [.26, 1, 0, 0], [.55, 0, 0, .5]),
    taft: S('Taft', [.34, .35, .1, 0], [.35, 0, 0, .5], [0, 0, 0, 0], [0, 1, 0, 0]), plissee: S('Plissee', [.62, .02, .35, 0], [.1, 0, 0, .5], [0, 0, 0, 0], [0, 0, 1, 0]), nordlicht: S('Nordlicht', [.34, .20, .2, .4], [.3, 0, 0, .1], [0, 0, .08, 1]),
    schuppen: S('Schuppen', [.24, .50, 0, .75], [.1, 0, 0, 0], [0, 0, .08, 0], [0, 0, 0, 1]), blaetter: S('Blätter', [.40, .35, .15, 0], [.1, 0, 0, .1], [0, 0, .05, 0], [0, 0, 0, 2]), blueten: S('Blütentüll', [.60, 0, .5, 0], [0, 0, 0, .1], [.25, 0, .05, 0], [0, 0, 0, 3]),
    galaxie: S('Galaxie', [.34, .20, .2, .30], [.2, 1, 0, 0], [0, 0, .25, 0], [0, 0, 0, 0], 1), opal: S('Opal', [.16, .30, .1, 1], [.1, 0, 0, 0], [0, 0, .06, 0], [0, 0, 0, 0], 2), mondstein: S('Mondstein', [.20, .25, .2, .8], [.2, 0, 0, 0], [0, 0, .10, .35]), wasser: S('Wasserseide', [.10, .35, 0, .25], [.4, 0, 0, 0], [0, 0, .05, 0], [0, 0, 0, 0], 3),
    pailletten: S('Pailletten', [.26, .70, 0, .25], [0, 0, 0, 0], [0, 0, .08, 0], [0, 0, 0, 0], 4), panne: S('Pannesamt', [.55, .05, 1, 0], [0, 0, .75, .3], [0, 0, 0, 0], [0, 0, 0, 0], 5), moire: S('Moiré', [.26, .35, .1, 0], [.5, 0, 0, .3], [0, 0, 0, 0], [0, 0, 0, 0], 6), damastseide: S('Damastseide', [.34, .25, .2, 0], [.4, 0, 0, .3], [0, 0, 0, 0], [.5, 0, 0, 0]),
    batik: S('Farbnebel', [.50, .05, .3, 0], [.2, 0, 0, .3], [0, 0, 0, 0], [0, 0, 0, 0], 7), boucle: S('Bouclé', [.85, .05, .6, 0], [0, 0, 0, 1], [0, 0, .08, 0], [0, 0, 0, 0], 8), eisglas: S('Eisglas', [.10, .20, 0, .6], [.2, 0, 0, 0], [.18, 0, .12, 0], [0, 0, 0, 0], 9), federn: S('Federn', [.70, 0, .8, .12], [0, 0, .15, 0], [0, 0, 0, 0], [0, 0, 0, 0], 10),
    feuer: S('Feuerseide', [.32, .25, .2, .1], [.4, 0, 0, 0], [0, 0, .12, 0], [0, 0, 0, 0], 11), sternentuell: S('Sternentüll', [.55, 0, .3, .1], [0, 0, 0, 0], [.55, 0, .85, 0]), regenbogen: S('Regenbogen', [.22, .40, .1, .8], [.5, 0, 0, 0], [0, 0, .06, 0], [0, .8, 0, 0], 12), blattgold: S('Blattgold', [.30, .85, 0, 0], [.2, 0, 0, .2], [0, 0, .10, 0], [0, 0, 0, 0], 13),
    // 5.0
    glitzersamt: S('Glitzersamt', [.80, .05, 1, 0], [0, .35, .85, .15], [0, 0, .55, 0]), diamanttuell: S('Diamanttüll', [.34, .20, .2, .45], [.1, 0, 0, 0], [.42, 0, 1, 0]), lackseide: S('Lackseide', [.06, .30, 0, .12], [.30, 0, 0, 0]), nebel: S('Nebelseide', [.55, .05, .5, .35], [.1, 0, 0, 0], [.34, 0, .06, 0], [0, 0, 0, 0], 7),
    jacquard: S('Jacquard', [.46, .30, .35, .10], [.35, 0, .10, .9], [0, 0, .05, 0], [.8, .5, 0, 0]), kupfer: S('Kupfergewebe', [.32, .80, 0, .10], [.65, 0, 0, .9], [0, 0, .05, 0], [0, .7, 0, 0]), strick: S('Strick', [.95, 0, .8, 0], [0, 0, .2, 1], [0, 0, 0, 0], [0, 0, .55, 0]), sternensamt: S('Nachthimmelsamt', [.75, .05, 1, .10], [0, 1, .7, .1], [0, 0, .20, 0])
};

export const GLSL_TUCH = `
uniform highp sampler2D tPos; uniform vec3 gitter; uniform highp float uZeit;     // the texture carries one more point at every edge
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
    { float h = 1. - smoothstep(.15, 1.05, P.y), b = smoothstep(.0, .10, P.y); P += vec3(sin(uZeit * .8 + P.y * 1.7), 0., cos(uZeit * .63 + P.y * 1.3)) * .0075 * h * b; }          // a skirt at rest still breathes, calmly and as a whole
}`;

const GLSL_STOFF = `
uniform vec3 cA1, cA2, cB1, cB2; uniform vec4 pA, pA2, pB, pB2, qA, qA2, qB, qB2, uMu, uFein; uniform vec2 uSo; uniform vec3 cMu; uniform vec2 uMuD; uniform sampler2D tMuster; uniform vec4 uFluss; uniform float uZeit, uArt, uFertig; uniform sampler2D tStick, tRausch; uniform vec3 uFaden; uniform vec4 uStick;
varying vec3 vLeib; varying vec2 vUvT, vFlach; varying vec4 vFalte;
float zuf(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
// points of light in a grid; every one has its own direction in which it flashes
float funken(vec2 p, float n, float s, vec3 h, float schaerfe, float weite, out float kern) {          // weite = how much of the cloth one dot of the picture shows
    vec2 c = p * n, i = floor(c), f = fract(c) - .5; float a = zuf(i + s), b = zuf(i * 1.7 + s + 3.1), d = zuf(i * 2.3 + s + 7.7); kern = 0.;
    vec2 o = (vec2(a, b) - .5) * .6; float r = mix(.05, .16, d * d), px = weite * n; vec2 q = f - o; float l = length(q);
    float strahl = max(0., 1. - l / (r * 2.6)); strahl *= strahl * (1. / (1. + 90. * abs(q.x * q.y) / (r * r)));
    kern = (smoothstep(r * .5 + px, r * .5 - px, l) + strahl * .7) * step(.35, d) * min(1., r / max(px, 1e-4));
    vec3 t = normalize(vec3(a - .5, b - .5, .55)); float z = pow(max(0., dot(t, h)), schaerfe); return kern * (z + .05);
}
vec4 stick(vec2 u) { return texture2D(tStick, u); }
float faserN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(zuf(i), zuf(i + vec2(1., 0.)), f.x), mix(zuf(i + vec2(0., 1.)), zuf(i + 1.), f.x), f.y); }
// overlapping rows: x = height, y = random of the piece, z = distance to its edge
vec3 schuppe(vec2 p, float art) { vec3 best = vec3(0., 0., 1.); for (int r = 1; r >= 0; r--) { vec2 q = p; float z = floor(q.y) + float(r), v = mod(z, 2.) * .5, sp = floor(q.x + v); vec2 c = vec2(sp - v + .5, z), d = q - c; d.y = -d.y; float zu = zuf(vec2(sp, z)); float l;
    if (art < 1.5) { l = length(vec2(d.x * 1.9, max(0., d.y + .55) * .92)) ; l = d.y > 1.0 ? 2. : l; l /= 1.06; } else if (art < 2.5) { d.x += (zu - .5) * .16; float t = clamp((d.y + .5) / 1.7, 0., 1.), w = .56 * pow(max(0., sin(3.1416 * pow(t, .75))), .8) + .02; l = abs(d.x) / w; if (t <= 0. || t >= 1.) { l = 2.; } } else { float t = clamp((d.y + .5) / 1.55, 0., 1.), w = .60 * sqrt(max(0., t * (1.25 - t))) * (1. - .15 * smoothstep(.12, 0., abs(d.x)) * step(.8, t)); l = abs(d.x) / max(w, .001); if (t <= 0. || t >= 1.) { l = 2.; } }
    if (l < 1.) { best = vec3(1. - l * l * .75, zu, 1. - l); } } return best; }
`;

/** light version for slow devices: no sheen, no iridescence, no anisotropy, a hint of them painted instead. Has to be chosen before the first material is made */
let LEICHT = false; export const setzeLeicht = x => { LEICHT = x; };
/** mother of pearl costs a lot of light sums: only fabrics that have it get the program with it */
export function schiller(m) { const u = m.userData.u, w = !LEICHT && (u.pA.value.w > .02 || u.pB.value.w > .02) ? .5 : 0; if (m.iridescence !== w) { m.iridescence = w; m.needsUpdate = true; } }
/* The light version of the fabric, for devices without a graphics chip: same colours, patterns, embroidery and folds, but one lamp with a sheen, one lamp from behind and
   a painted room instead of real light sums. About a fifth of the work. The names (faden, perle, druck, blatt, vH, P4, normal) are the ones the outline picture asks for. */
const LEICHT_F = `#define STANDARD
#include <common>
#include <lights_pars_begin>
uniform vec3 uRaum; varying vec3 vViewPosition, vNormal, vTa; ${GLSL_STOFF.replace('uniform vec4 uStick;', 'uniform vec4 uStick; uniform vec4 uFlach, uFlach2; uniform float uOeff; uniform vec4 uFutter; uniform sampler2D tSpitze; varying float vFrei;\n#ifdef VOLANT\nvarying float vVol;\n#endif\n')}
void main() {
    if (vFrei < 0.) { discard; }
    float M = uFertig > .5 ? 1. : smoothstep(uFluss.w, uFluss.w - .16, distance(vLeib, uFluss.xyz)); vec4 P1 = mix(pA, pB, M), P2 = mix(pA2, pB2, M), P3 = mix(qA, qB, M), P4 = mix(qA2, qB2, M);
    float hoch = uArt < 1.5 ? smoothstep(.05, .95, vUvT.y) : uArt < 2.5 ? smoothstep(1.36, 1.06, vUvT.y) : uArt < 3.5 ? smoothstep(-.1, .95, vUvT.x) : 0.; vec3 farbe = mix(mix(cA1, cA2, hoch), mix(cB1, cB2, hoch), M), cZ = mix(cA2, cB2, M); float deck = 1., vH = 9., ao = 1.; vec4 st = vec4(0.);
    float seite = gl_FrontFacing{V} ? 1. : -1.;
    #ifdef TUCH
        if (uArt > .5 && uOeff < 1.5) { float w = abs(atan(vLeib.x, vLeib.z)); if (w > uOeff + .68) { discard; } ao = mix(1., .30, smoothstep(uOeff - .12, uOeff + .28, w)); }
        vH = (1. - vUvT.y) * (uArt < .5 ? uFlach2.x : uFlach.y);
        if (uArt < .5) { if (vH < .30) { st = stick(vec2(floor(uFlach2.z + .5) * vUvT.x, vH / .30)); }
            if (uFlach2.y < .5) { float vK = min(vUvT.x, 1. - vUvT.x) * (uFlach.x + vUvT.y * uFlach.y) * uFlach.z; if (vK < .15 && vH > .10) { vec4 s2 = stick(vec2(vUvT.y * uFlach.y / .30, vK / .15 * .62)); st = max(st * smoothstep(.0, .16, vK), s2 * smoothstep(.10, .16, vH)); } }
        } else if (vH < .24) { st = stick(vec2(vUvT.x * 26., vH / .24)); }
        ao *= mix(1., .34, smoothstep(0., .85, vFalte.x * seite * .040)) * mix(.45, 1., smoothstep(.0, .11, vLeib.y)) * mix(.72, 1., smoothstep(.02, .14, vUvT.y)); if (seite < 0.) { ao *= .55; }
    #else
        ao *= mix(.72, 1., smoothstep(.0, .010, vFrei));
    #endif
    #ifdef VOLANT
        st = vec4(max(smoothstep(.955, .975, vVol), smoothstep(.040, .026, vVol)), 0., 0., 0.); vH = 9.; farbe *= mix(.62, 1., smoothstep(.0, .45, vVol));
    #endif
    float faden = st.r * uStick.x, perle = st.g * uStick.x, tief = P2.y, blatt = 0., druck = 0., glanz = 0.; vec3 e = vec3(0.), nebel = texture2D(tRausch, vFlach * .55).rgb;
    vec3 V = normalize(vViewPosition), normal = normalize(vNormal) * seite, T = normalize(vTa - normal * dot(vTa, normal)); normal = normalize(normal + T * (nebel.r - .5) * .16); float nv = max(0., dot(normal, V)), kipp = 1. - nv;
    if (tief > .01) { farbe = mix(farbe, farbe * (.20 + .95 * nebel.g * nebel.g) + farbe.bgr * .10 * nebel.b, tief); }
    if (P2.z > .01) { farbe = mix(farbe, farbe * .60, P2.z); } farbe = mix(farbe, sqrt(farbe) * .55 + .42, P1.w * .45 * (1. - tief)); farbe = mix(farbe, farbe.brg * .55 + farbe * .55, kipp * P4.y);
    if (P3.w > .01) { float a = sin(vFlach.x * 13. - vFlach.y * 2. - uZeit * .5 + 5. * nebel.g) * .5 + .5; farbe = mix(farbe, farbe * .6 + (cZ * 1.4 + .02) * a * a * a, P3.w); }
    if (P4.z > .01) { farbe *= 1. - P4.z * .38 * smoothstep(.45, 0., abs(fract(vUvT.x * uFlach2.w) - .5) * 2.); }
    if (P4.w > .05) { float art = floor(max(qA2.w, qB2.w) + .5); vec2 n = art < 1.5 ? vec2(46., 62.) : art < 2.5 ? vec2(26., 30.) : vec2(24., 27.); if (uArt > 1.5) { n *= 1.5; } vec2 pp = uArt < 1.5 ? vec2(vUvT.x * uFlach.z * (uFlach.x + uFlach.y * .62), -vUvT.y * uFlach.y) : vFlach; vec3 q = schuppe(vec2(pp.x, -pp.y) * n, art); float k = min(1., P4.w); blatt = q.x * k; farbe *= mix(1., (.50 + .62 * q.x) * (.80 + .4 * q.y), k); }
    if (uMu.y > .01 || P4.x > .01) { vec2 g = vec2(vFlach.x * uMuD.x - vFlach.y * uMuD.y, vFlach.x * uMuD.y + vFlach.y * uMuD.x) * uMu.x * (uUmriss > .5 ? .42 : 1.); if (uMu.z > .5) { g = vec2(vUvT.x * max(1., floor(uFlach.z * .55 * uMu.x + .5)), vUvT.y * uFlach.y * uMu.x); } vec4 mu = texture2D(tMuster, g) * uMu.y;
        if (P4.x > .01) { float b0 = texture2D(tMuster, uMu.y > .01 ? g * 2. + .25 : vFlach * (uUmriss > .5 ? 2.6 : 7.)).r * P4.x * (uUmriss > .5 && uMu.y > .01 ? 0. : 1.); if (P4.x > .7) { faden = max(faden, b0 * .75); } else { farbe = mix(farbe, sqrt(farbe) * .6 + farbe * .6, b0 * 1.6); } }
        druck = max(mu.r, mu.g); farbe = mix(farbe, cMu * (mu.g > mu.r ? 1.15 : 1.), druck * (1. - faden)); }
    vec3 L = directionalLights[0].direction, H = normalize(V + L), h = vec3(dot(H, T), dot(H, cross(normal, T)), dot(H, normal)); float we = length(fwidth(vFlach)) * .7, k1;
    float so = M > .5 ? uSo.y : uSo.x; if (so > .5) {
        if (so > 3.5 && so < 4.5) { vec2 g = vFlach * 105.; g.x += mod(floor(g.y), 2.) * .5; float d = length(fract(g) - .5), z = zuf(floor(g)); farbe *= mix(.35, .75 + .5 * z, smoothstep(.50, .42, d)); e += (farbe * 1.2 + .35) * pow(fract(z * 7. + dot(normal.xy, vec2(1.7, 1.1)) + uZeit * .03), 14.) * 1.7 * smoothstep(.48, .40, d); }
        else if (so > 1.5 && so < 2.5 || so > 11.5 && so < 12.5) { farbe = mix(farbe, .5 + .5 * cos(6.283 * (vFlach.x * .9 + vFlach.y * 1.3 + nebel.r + kipp + vec3(0., .33, .67))), so < 3. ? .4 : .7); }
        else if (so > 5.5 && so < 6.5) { farbe *= .78 + .42 * (sin(vFlach.y * 60. + nebel.r * 30.) * .5 + .5); }
        else if (so > 2.5 && so < 3.5) { float l = pow(1. - abs(texture2D(tRausch, vFlach * vec2(1.6, 1.1) + uZeit * vec2(.010, .016)).r + texture2D(tRausch, vFlach * vec2(2.2, 1.5) - uZeit * vec2(.013, -.009)).g - 1.), 10.); e += mix(cZ, vec3(1.), .45) * l * .75; farbe *= .72 + .4 * nebel.g; }
        else if (so > 4.5 && so < 5.5) { farbe *= .55 + 1.1 * smoothstep(.30, .75, texture2D(tRausch, vFlach * vec2(2.6, 1.2)).b); }
        else if (so > 7.5 && so < 8.5) { float n = zuf(floor(vFlach * 330.)); farbe *= .70 + .55 * n; farbe = mix(farbe, cZ * 1.2 + .1, step(.80, n) * .8); }
        else if (so > 8.5 && so < 9.5) { float k = smoothstep(.05, .0, abs(texture2D(tRausch, vFlach * 2.7).r + texture2D(tRausch, vFlach * 4.1).g - 1.)); farbe = mix(farbe, sqrt(farbe) * .5 + .5, .35 + .5 * k); }
        else if (so > 9.5 && so < 10.5) { vec2 g = (uArt < 1.5 ? vec2(vUvT.x * uFlach.z * (uFlach.x + uFlach.y * .62), vUvT.y * uFlach.y) : vFlach) * vec2(15., 9.); g.x += mod(floor(g.y), 2.) * .5; vec2 d = fract(g); farbe = mix(farbe, cZ, d.y * .45) * (.78 + .26 * d.y) * (1. - .3 * smoothstep(.06, .0, abs(d.x - .5))) * (.85 + .15 * sin((d.y * 5. + abs(d.x - .5) * 7.) * 16.)); }
        else { float n = smoothstep(so > 12.5 ? .46 : .40, so > 12.5 ? .52 : .66, nebel.r * .6 + texture2D(tRausch, vFlach * 2.3 + (so > 10.5 && so < 11.5 ? vec2(0., uZeit * .05) : vec2(0.))).g * .4); farbe = so > 12.5 ? mix(farbe * .55, uFaden * 1.1, n) : mix(farbe * (so < 1.5 ? .45 : .80), mix(cZ, vec3(1.), so < 1.5 ? 0. : .12), n * .75); if (so < 1.5 || so > 10.5 && so < 11.5) { e += cZ * n * n * .35; } } }
    { float a = P3.x > .01 ? 1. - pow(P3.x, 1. / max(.10, nv)) : 1.; if (P3.y > .01) { vec4 sp = texture2D(tSpitze, vFlach * 9.); float f = max(sp.r, sp.g); a = min(a, mix(1., .10 + .90 * smoothstep(.22, .42, f), P3.y)); farbe = mix(farbe, sqrt(farbe) * .4 + farbe * .7, P3.y * f * .5); }
      deck = max(deck * a, clamp(faden + perle + druck + step(.05, blatt) * step(2.5, max(qA2.w, qB2.w)) * .85, 0., 1.)); if (vH < .006) { deck = 1.; }
      if (uArt > 1.5 && (uArt < 2.5 || uArt > 3.5)) { farbe = mix(mix(farbe, vec3(1.), .55) * .55, farbe, deck); deck = 1.; } if (uFutter.a > .5) { farbe = mix(uFutter.rgb * (.72 + .28 * nv), farbe, deck); deck = 1.; } }
    farbe = mix(farbe, uFaden, clamp(faden * .92 + perle, 0., 1.)); float rau = mix(clamp(P1.x * uFein.y, .05, 1.), .30, clamp(faden + perle, 0., 1.)), met = mix(mix(P1.y, .55, druck * uMu.w), .60, clamp(faden, 0., 1.));
    // light: key with a band of shine along the threads, the two lamps behind her as a rim, the room by height
    float nl = max(0., dot(normal, L)), th = dot(T, H), s1 = pow(max(0., h.z), 2. / (rau * rau + .01)), s2 = pow(max(0., 1. - th * th), 1.2 / (rau * rau + .02)) * smoothstep(0., .5, h.z), sp = mix(s1, s2 * .55, P2.x) * (1. - rau) * .9; vec3 R = reflect(-V, normal); float himmel = .5 + .5 * normal.y;
    vec3 K = directionalLights[0].color * .32, c = farbe * (1. - .55 * met) * (K * nl + uRaum * (.55 + .45 * himmel)); vec3 F = mix(vec3(.06), farbe, met); c += F * (K * sp * 3.2 * step(.001, nl) + uRaum * (.35 + 1.3 * smoothstep(-.3, .7, R.y + R.x * .3)) * (1.1 - rau));
    { float g = 1. - rau, sb = pow(max(0., dot(normal, normalize(V + vec3(-.22, .16, 0.)))), 3. + 26. * g * g); c *= mix(1., .42 + .58 * nv, met * g); c += (farbe * .80 + .20 * met + .05) * K * sb * g * g * (.30 + 2.6 * met); }          // the big soft lamp in front: the bright band down every silken fold
    for (int i = 1; i < 3; i++) { vec3 l = directionalLights[i].direction; float d = max(0., dot(normal, l)); c += directionalLights[i].color * d * (farbe * .30 * (1. - .5 * met) + F * pow(kipp, 3.) * (1. - rau) * .9); } c *= mix(ao, 1., .12);
    c += pow(max(farbe, vec3(.004)), vec3(.62)) * pow(kipp, 2.1) * P2.z * .85 * (1. - faden) + farbe * kipp * kipp * kipp * P1.z * .35 * (1. - P2.z); if (P1.w > .02) { c += (.5 + .5 * cos(6.283 * (kipp * 1.3 + nebel.r * .6 + vec3(0., .33, .67)))) * (farbe * .5 + .12) * P1.w * (.15 + kipp) * .5; }
    if (tief > .01) { float a = funken(vFlach, 26., 1., h, 5., we, k1); a += funken(vFlach, 15., 5., h, 4., we, k1); e += vec3(.92, .92, 1.) * a * 5. * tief + farbe * nebel.r * nebel.r * .4 * tief; }
    if (P3.z > .01) { e += (farbe * .5 + .75) * funken(vFlach, 60., 3., h, 8., we, k1) * 12. * P3.z; } else if (uFein.x * uStick.y > .01) { e += (farbe * .6 + .5) * funken(vFlach, 95., 2., h, 22., we, k1) * 2.6 * uStick.y * uFein.x * (1. - P2.z * .75); }
    e += uFaden * (.12 + .5 * s1) * faden + uFaden * perle * s1 * 2.; if (uFertig < .5) { float fl = distance(vLeib, uFluss.xyz); e += (mix(cB1, cB2, hoch) * .8 + .35) * smoothstep(uFluss.w - .26, uFluss.w - .07, fl) * smoothstep(uFluss.w + .03, uFluss.w - .05, fl) * 1.4; }
    if (deck < .98 && uUmriss < .5) { float ko = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (deck < ko) { discard; } }
    gl_FragColor = vec4(c + e, 1.);
    #include <dithering_fragment>
}`;
/* art: 0 skirt outside, 1 under skirt, 2 bodice, 3 band */
export function machStoff(o) {
    const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, roughness: .5, metalness: .1, sheen: LEICHT ? 0 : 1, sheenRoughness: .4, sheenColor: 0xffffff, iridescence: 0, iridescenceIOR: 1.6, iridescenceThicknessRange: [120, 420], anisotropy: LEICHT ? 0 : .5, envMapIntensity: 1 });
    const u = m.userData.u = {
        cA1: { value: new THREE.Color() }, cA2: { value: new THREE.Color() }, cB1: { value: new THREE.Color() }, cB2: { value: new THREE.Color() },
        pA: { value: new THREE.Vector4() }, pA2: { value: new THREE.Vector4() }, pB: { value: new THREE.Vector4() }, pB2: { value: new THREE.Vector4() }, qA: { value: new THREE.Vector4() }, qA2: { value: new THREE.Vector4() }, qB: { value: new THREE.Vector4() }, qB2: { value: new THREE.Vector4() }, uMu: { value: new THREE.Vector4(1, 0, 0, 0) }, uMuD: { value: new THREE.Vector2(0, 0) }, cMu: { value: new THREE.Color('#ffffff') }, tMuster: { value: null }, uOeff: { value: 9 }, uFutter: { value: new THREE.Vector4(1, 1, 1, 0) }, uSo: { value: new THREE.Vector2() }, uFein: { value: new THREE.Vector4(1, 1, 0, 0) },
        uFluss: { value: new THREE.Vector4(0, 1, 0, 9) }, uFertig: { value: 1 }, uArt: { value: o.art }, uFaden: { value: new THREE.Color(o.faden || '#ffdb9a') }, uStick: { value: new THREE.Vector4(1, 1, 1, 1) },
        tPos: { value: null }, gitter: { value: new THREE.Vector3() }, ...o.gemein };
    m.defines = { ...m.defines, ...(o.tuch ? { TUCH: 1 } : {}), ...(o.volant ? { VOLANT: 1 } : {}), ...(LEICHT ? { LEICHT: 1 } : {}) }; if (o.volant) { u.uVol = { value: new THREE.Vector4(300, .012, 0, 0) }; }
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
            varying vec3 vLeib; varying vec2 vUvT, vFlach; varying vec4 vFalte; varying float vFrei; uniform vec2 uDreh;
            #ifdef LEICHT
            varying vec3 vTa;
            #endif
            #ifdef VOLANT
            varying float vVol;
            #endif
            #ifdef TUCH
            ${GLSL_TUCH}
            uniform vec4 uFlach;
            #ifdef VOLANT
            attribute vec3 vol; uniform vec4 uVol;
            #endif
            #else
            attribute vec2 flach; attribute float frei; attribute vec4 kan;
            #endif`)
            .replace('#include <beginnormal_vertex>', `
            #ifdef TUCH
                vec3 tP, tU, tV, tK; vec2 uvT = uv;
                #ifdef VOLANT
                uvT.y = min(.999, vol.y + vol.x * vol.z);
                #endif
                tuchPunkt(uvT, tP, tU, tV, tK); vec3 objectNormal = normalize(cross(tV, tU)); { float bo = smoothstep(.012, .070, tP.y); objectNormal = normalize(mix(normalize(vec3(tP.x * .25 + sin(tP.z * 9.) * .18, 1., tP.z * .25 + sin(tP.x * 8.) * .18)), objectNormal, mix(.12, 1., bo))); }
                #ifdef VOLANT
                { float ph = uv.x * uVol.x + sin(uv.x * uVol.x * .37) * 1.6, am = uVol.y * vol.x * (.55 + .45 * vol.x), of = am * (1.15 + sin(ph)); vec3 n0 = objectNormal; tP += n0 * (of + .004); if (tP.y < .012) { tP.y = .012; } float sl = am * cos(ph) * uVol.x / max(1e-4, length(tU) * gitter.x); objectNormal = normalize(n0 - normalize(tU) * sl - normalize(tV) * .35 * step(.01, vol.x)); }
                #endif
                #ifdef USE_TANGENT
                vec3 objectTangent = normalize(tV);
                #endif
                #ifdef LEICHT
                vTa = normalMatrix * tV;
                #endif
                vFrei = 1.; vUvT = uvT; vFalte = vec4(dot(tK, objectNormal), tP); vLeib = vec3(tP.x * uDreh.x - tP.z * uDreh.y, tP.y, tP.x * uDreh.y + tP.z * uDreh.x);
                float rr = uFlach.x + uvT.y * uFlach.y, ph = uv.x * uFlach.z; vFlach = vec2(cos(ph), sin(ph)) * rr;
            #else
                vec3 objectNormal = normal;
                #ifdef USE_TANGENT
                vec3 objectTangent = normalize(vec3(.011, 1., .017) - normal * dot(normal, vec3(.011, 1., .017)) + vec3(1e-4, 0., 2e-4));      // never zero, also under the sole
                #endif
                #ifdef LEICHT
                vTa = normalMatrix * vec3(.011, 1., .017);
                #endif
                vFrei = frei; vUvT = vec2(kan.w, kan.y); vFalte = vec4(0.); vLeib = position; vFlach = flach;
            #endif`)
            .replace('#include <begin_vertex>', `
            #ifdef TUCH
                vec3 transformed = tP;
                #ifdef VOLANT
                vVol = vol.x;
                #endif
            #else
                vec3 transformed = position;
            #endif`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_STOFF)
            .replace('#include <clipping_planes_fragment>', 'if (vFrei < 0.) { discard; }')
            .replace('#include <color_fragment>', `
            float fl = distance(vLeib, uFluss.xyz) + (texture2D(tRausch, vLeib.xy * 1.3 + vLeib.z).r - .5) * .34 * min(1., uFluss.w * 2.);
            float M = uFertig > .5 ? 1. : smoothstep(uFluss.w, uFluss.w - .16, fl), saum = uFertig > .5 ? 0. : smoothstep(uFluss.w - .26, uFluss.w - .07, fl) * smoothstep(uFluss.w + .03, uFluss.w - .05, fl);
            vec4 P1 = mix(pA, pB, M), P2 = mix(pA2, pB2, M), P3 = mix(qA, qB, M), P4 = mix(qA2, qB2, M); float hoch = uArt < 1.5 ? smoothstep(.05, .95, vUvT.y) : uArt < 2.5 ? smoothstep(1.36, 1.06, vUvT.y) : uArt < 3.5 ? smoothstep(-.1, .95, vUvT.x) : 0.;
            vec3 farbe = mix(mix(cA1, cA2, hoch), mix(cB1, cB2, hoch), M); float faden = 0., perle = 0., relief = 0., deck = 1.;
            #ifdef TUCH
                if (uArt > .5 && uOeff < 1.5) { float w = atan(vLeib.x, vLeib.z); if (abs(w) > uOeff + .68) { discard; } }
            #endif
            // embroidery: at the hem and along the opening
            vec4 st = vec4(0.); float vH = 9.;
            #ifdef TUCH
                vH = (1. - vUvT.y) * (uArt < .5 ? uFlach2.x : uFlach.y);
                if (uArt < .5) {
                    st = vH < .30 ? stick(vec2(floor(uFlach2.z + .5) * vUvT.x, vH / .30)) : vec4(0.);
                    if (uFlach2.y < .5) { float vK = min(vUvT.x, 1. - vUvT.x) * (uFlach.x + vUvT.y * uFlach.y) * uFlach.z; float g = vUvT.y * uFlach.y / .60; if (vK < .15 && vH > .10) { vec4 s2 = stick(vec2(g * 2., vK / .15 * .62)); st = max(st * smoothstep(.0, .16, vK), s2 * smoothstep(.10, .16, vH)); } }
                } else if (vH < .24) { st = stick(vec2(vUvT.x * 26., vH / .24)); }
            #endif
            #ifdef VOLANT
                st = vec4(max(smoothstep(.955, .975, vVol), smoothstep(.040, .026, vVol)), 0., smoothstep(.93, .97, vVol) * .4, 0.); vH = 9.; farbe *= mix(.62, 1., smoothstep(.0, .45, vVol));
            #endif
            faden = st.r * uStick.x; perle = st.g * uStick.x; relief = st.b * uStick.x;
            float tief = P2.y;                        // star fabric: colour sinks towards night, a thin cloud inside
            vec3 nebel = texture2D(tRausch, vFlach * .55).rgb; farbe = mix(farbe, farbe * (.20 + .95 * pow(nebel.g, 1.6)) + farbe.bgr * .10 * nebel.b, tief);
            farbe = mix(farbe, pow(farbe, vec3(1.10)) * .64, P2.z);              // velvet: deep middle
            farbe = mix(farbe, sqrt(farbe) * .55 + .42, P1.w * .55 * (1. - tief) * (1. - P3.w) * (1. - min(1., P4.w)));       // mother of pearl: milky
            vec3 nV = normalize(vViewPosition); float kipp = 1. - abs(dot(normalize(vNormal), nV)); farbe = mix(farbe, mix(farbe, farbe.brg * .55 + farbe * .55, smoothstep(.15, .85, kipp)), P4.y);           // two threads, two colours
            { vec3 z = cB2 * 1.4 + .02; float a = sin(vFlach.x * 7. + vFlach.y * 3. + uZeit * .35 + 3. * nebel.r) * .5 + .5, b = pow(max(0., sin(vFlach.x * 13. - vFlach.y * 2. - uZeit * .5 + 5. * nebel.g)), 3.); farbe = mix(farbe, farbe * (.35 + .5 * a) + z * b * .5, P3.w); }     // northern light
            float web = texture2D(tRausch, vFlach * 7.).a; farbe *= 1. + (web - .5) * .09 * P2.w;
            // pleats, scales, leaves, petals
            { float e = vUvT.x * uFlach2.w; float pl = abs(fract(e) - .5) * 2.; relief += P4.z * pl * .55; farbe *= 1. - P4.z * .38 * smoothstep(.45, 0., pl); }
            float blatt = 0.; if (P4.w > .05) { float art = floor(max(qA2.w, qB2.w) + .5); vec2 n = art < 1.5 ? vec2(46., 62.) : art < 2.5 ? vec2(26., 30.) : vec2(24., 27.); if (uArt > 1.5) { n *= 1.5; } vec2 pp = uArt < 1.5 ? vec2(vUvT.x * uFlach.z * (uFlach.x + uFlach.y * .62), -vUvT.y * uFlach.y) : vec2(vFlach.x, vFlach.y); vec3 q = schuppe(vec2(pp.x, -pp.y) * n, art); float k = min(1., P4.w); blatt = q.x * k; relief += q.x * .9 * k; farbe *= mix(1., (.50 + .62 * q.x) * (.80 + .4 * q.y), k); farbe = mix(farbe, farbe * mix(vec3(1.), art < 1.5 ? vec3(.8, 1.1, 1.15) : art < 2.5 ? vec3(1.25, .85, .5) : vec3(1.15, 1.02, 1.05), q.y), k * .7); if (art > 2.5) { deck = max(deck * 1., step(.02, q.x)); } }
            // brocade: raised gold pattern
            vec4 mu = vec4(0.); { vec2 g = vec2(vFlach.x * uMuD.x - vFlach.y * uMuD.y, vFlach.x * uMuD.y + vFlach.y * uMuD.x) * uMu.x * (uUmriss > .5 ? .42 : 1.); if (uMu.z > .5) { g = vec2(vUvT.x * max(1., floor(uFlach.z * .55 * uMu.x + .5)), vUvT.y * uFlach.y * uMu.x); } mu = texture2D(tMuster, g) * uMu.y; vec4 b0 = P4.x > .01 ? texture2D(tMuster, uMu.y > .01 ? g * 2. + .25 : vFlach * (uUmriss > .5 ? 2.6 : 7.)) * P4.x * (uUmriss > .5 && uMu.y > .01 ? 0. : 1.) : vec4(0.); if (P4.x > .7) { faden = max(faden, b0.r * .75); } else if (P4.x > .01) { farbe = mix(farbe, sqrt(farbe) * .6 + farbe * .6, b0.r * 1.6); } relief += b0.b * .5 + mu.b * .35 * uMu.w; }
            float so = M > .5 ? uSo.y : uSo.x, eF = 0.; vec3 eC = vec3(0.); vec4 r1 = texture2D(tRausch, vFlach * .8), r2 = texture2D(tRausch, vFlach * 2.7 + r1.rg * .25); vec3 cZ = mix(cA2, cB2, M);
            if (so > .5) {
                if (so < 1.5) { float n = r1.r * .6 + r2.g * .4; eC = mix(cZ, farbe.brg + .05, smoothstep(.35, .7, r1.b)) * pow(smoothstep(.38, .85, n), 2.) * 1.5 + vec3(1., .75, .9) * pow(smoothstep(.55, .9, n), 3.) * .6; farbe *= .35 + .5 * n; }
                else if (so < 2.5) { float h = r1.r * 2.2 + r2.g * 1.6 + kipp * 1.4; vec3 r = .5 + .5 * cos(6.283 * (h + vec3(0., .33, .67))); farbe = mix(farbe, r * .55 + .42, .34 + .30 * smoothstep(.4, .7, r2.b)); eC = r * pow(smoothstep(.5, .85, r2.r), 2.) * .28; }
                else if (so < 3.5) { vec2 g = vFlach * vec2(1.6, 1.1); float l = pow(1. - abs(texture2D(tRausch, g + vec2(uZeit * .010, uZeit * .016)).r + texture2D(tRausch, g * 1.4 - vec2(uZeit * .013, uZeit * -.009)).g - 1.), 10.); eC = mix(cZ, vec3(1.), .45) * l * .75; farbe *= .72 + .5 * r1.g; relief += l * .5; }
                else if (so < 4.5) { vec2 g = vFlach * 105.; g.x += mod(floor(g.y), 2.) * .5; vec2 c = floor(g), q = fract(g) - .5; float d = length(q), z = zuf(c); farbe *= mix(.35, .75 + .5 * z, smoothstep(.50, .42, d)); relief += smoothstep(.5, .3, d) * .25; float bl = pow(fract(z * 7. + dot(normalize(vNormal).xy, vec2(1.7, 1.1)) + uZeit * .03), 14.); eC = (farbe * 1.2 + .35) * bl * 1.7 * smoothstep(.48, .40, d); }
                else if (so < 5.5) { float n = texture2D(tRausch, vFlach * vec2(2.6, 1.2) + r1.rg * .5).b; farbe *= .55 + 1.1 * smoothstep(.30, .75, n); relief += n * .5; }
                else if (so < 6.5) { float n = sin((vFlach.y * 60. + r1.r * 26. + r2.g * 5.)) * .5 + .5; farbe *= .78 + .42 * n; eF = n * .35; }
                else if (so < 7.5) { farbe = mix(farbe, cZ, smoothstep(.32, .68, r1.r * .65 + r2.g * .35)); }
                else if (so < 8.5) { float n = zuf(floor(vFlach * 330.)), m2 = texture2D(tRausch, vFlach * 11.).r; farbe *= .70 + .55 * n; farbe = mix(farbe, cZ * 1.2 + .1, step(.80, n) * .8); relief += m2 * .8 + n * .3; }
                else if (so < 9.5) { float n = abs(r2.r + texture2D(tRausch, vFlach * 4.1).g - 1.), k = smoothstep(.045, .0, n); farbe = mix(farbe, sqrt(farbe) * .5 + .5, .35 + .5 * k); relief += k * .6; eC = vec3(.8, .95, 1.) * k * .18; }
                else if (so < 10.5) { vec2 g = (uArt < 1.5 ? vec2(vUvT.x * uFlach.z * (uFlach.x + uFlach.y * .62), vUvT.y * uFlach.y) : vec2(vFlach.x, -vFlach.y)) * vec2(15., 9.); float hell = .50, rd = .1; for (int r = 0; r < 2; r++) { float z = floor(g.y) - float(r), v = mod(z, 2.) * .5, sp = floor(g.x + v), zu = zuf(vec2(sp, z)); vec2 d = vec2(g.x + v - sp - .5 + (zu - .5) * .2, g.y - z); float t = d.y * .55, w = .52 * pow(max(0., sin(3.1416 * pow(clamp(t, 0., 1.), .55))), .55), l = abs(d.x) / max(w, .01); if (t < 1. && l < 1.) { float ba = .5 + .5 * sin((d.y * 5. + abs(d.x) * 7.) * 16.); hell = (.55 + .45 * t) * (.86 + .14 * ba) * (1. - .3 * smoothstep(.06, .0, abs(d.x))) * (.85 + .3 * zu); rd = t; } } farbe = mix(farbe, cZ, rd * .45) * hell; relief += hell; }
                else if (so < 11.5) { float n = texture2D(tRausch, vec2(vFlach.x * 1.3, vFlach.y * .7 + uZeit * .035)).r * .6 + texture2D(tRausch, vec2(vFlach.x * 3.1 + 5., vFlach.y * 1.6 + uZeit * .07)).g * .4; float f = smoothstep(.40, .75, n); farbe = mix(farbe * .7, cZ * 1.1, f); eC = mix(cZ, vec3(1., .85, .5), f) * f * f * .55; }
                else if (so < 12.5) { float h = vFlach.x * .9 + vFlach.y * 1.3 + r1.r * .5 + kipp * .5; farbe = mix(farbe, .5 + .5 * cos(6.283 * (h + vec3(0., .33, .67))), .72); }
                else { float n = smoothstep(.45, .52, r2.r * .5 + texture2D(tRausch, vFlach * 5.7).b * .5); farbe = mix(farbe * .55, uFaden * 1.1, n); relief += n * .8; eF = n * .4; }
            }
            float druck = max(mu.r, mu.g); farbe = mix(farbe, cMu * (mu.g > mu.r ? 1.15 : 1.), druck * (1. - faden)); float glanzM = druck * uMu.w;
            // sheer fabrics: the threads close where one looks along them
            { float nv = max(.10, 1. - kipp), a = 1. - pow(max(1e-3, P3.x), 1. / nv); a = mix(1., a, step(.01, P3.x));
              if (P3.y > .01) { vec4 sp = texture2D(tSpitze, vFlach * 9.); float f = max(sp.r, sp.g); relief += f * .5 * P3.y; a = min(a, mix(1., .10 + .90 * smoothstep(.22, .42, f), P3.y)); farbe = mix(farbe, sqrt(farbe) * .4 + farbe * .7, P3.y * f * .5); }
              deck = max(deck * a, clamp(faden + perle + druck + step(.05, blatt) * step(2.5, max(qA2.w, qB2.w)) * .85, 0., 1.)); if (vH < .006) { deck = 1.; }
              if (uArt > 1.5 && (uArt < 2.5 || uArt > 3.5)) { farbe = mix(mix(farbe, vec3(1.), .55) * .55, farbe, deck); deck = 1.; }                // body parts have a lining
              if (uFutter.a > .5) { float na = clamp(1. - kipp, .2, 1.); farbe = mix(uFutter.rgb * (.72 + .28 * na), farbe, deck); deck = 1.; } }             // skirts next to the body are lined: nothing shows through
            diffuseColor.rgb = mix(farbe, uFaden, clamp(faden * .92 + perle, 0., 1.));
            #ifdef TUCH
                deck *= 1.;
            #endif`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(clamp(P1.x * uFein.y - eF * .3, .05, 1.), .28, glanzM), .30, clamp(faden + perle, 0., 1.)) + (web - .5) * .10 * P2.w;')
            .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(mix(P1.y, .55, glanzM), .60, clamp(faden, 0., 1.)); metalnessFactor = mix(metalnessFactor, .25, perle);')
            // folded cloth on the floor always shows its good side
            .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', o.tuch ? '( gl_FrontFacing || vLeib.y < .055 ) ? 1.0 : - 1.0' : '1.0'))
            .replace('#include <normal_fragment_maps>', `
            { vec2 k = (texture2D(tRausch, vFlach * 1.9 + .37).ba - .5) * mix(.16, .05, P2.z) + (texture2D(tRausch, vFlach * 5.3).ba - .5) * .07;
              vec3 pX = dFdx(-vViewPosition), pY = dFdy(-vViewPosition); float hX = dFdx(relief), hY = dFdy(relief); vec3 r1 = cross(pY, normal), r2 = cross(normal, pX); float det = dot(pX, r1) * faceDirection; vec3 gr = sign(det) * (hX * r1 + hY * r2) * .0011;
              normal = normalize(normal + tbn[0] * k.x + tbn[1] * k.y); normal = abs(det) > 1e-14 ? normalize(abs(det) * normal - gr) : normal; }`)
            .replace('#include <emissivemap_fragment>', `
            { vec3 V = normalize(vViewPosition), Lm = normalize(vec3(-.45, .62, .65)), Hh = normalize(V + Lm); vec3 h = normalize(vec3(dot(Hh, tbn[0]), dot(Hh, tbn[1]), dot(Hh, normal))), vt = vec3(dot(V, tbn[0]), dot(V, tbn[1]), max(.25, dot(V, normal)));
              float k1, k2, k3; vec2 par = vt.xy / vt.z; float g = 0., we = length(fwidth(vFlach)) * .7; vec3 e = vec3(0.);
              if (tief > .01) { e += vec3(.85, .92, 1.) * funken(vFlach - par * .012, 26., 1., h, 6., we, k1) * 5.; e += vec3(1., .82, .95) * funken(vFlach - par * .035, 15., 5., h, 4., we, k2) * 5.; e += vec3(.75, .85, 1.) * funken(vFlach - par * .060, 48., 9., h, 3., we, k3) * 2.6; e *= tief; e += farbe * (.10 + .9 * pow(nebel.r, 3.)) * tief * .55; }
              { float nv = max(0., dot(normal, V)), li = .35 + .65 * smoothstep(-.4, .8, dot(normal, Lm)); e += pow(max(farbe, vec3(.004)), vec3(.62)) * pow(1. - nv, 2.1) * P2.z * 1.05 * li * (1. - faden); }      // velvet: bright edges of every fold
              float fein = uFein.x * uStick.y > .01 ? funken(vFlach, 95., 2., h, 22., we, k1) : 0.; e += (farbe * .6 + .5) * fein * 2.6 * (1. - P2.z * .75) * (1. - .8 * step(.01, P3.y)) * (.35 + .65 * hoch) * uStick.y * uFein.x; e += eC;
              if (P3.z > .01) { float g1 = funken(vFlach, 70., 3., h, 9., we, k2), g2 = funken(vFlach + .13, 120., 6., h, 14., we, k3), g3 = funken(vFlach + .37, 34., 11., h, 7., we, k1); e += (vec3(1.) * .75 + farbe * .5) * (g1 * 6. + g2 * 4. + g3 * 7.) * P3.z + farbe * (k2 + k3) * .10 * P3.z; }
              if (P3.w > .01) { float a = pow(max(0., sin(vFlach.x * 13. - vFlach.y * 2. - uZeit * .5 + 5. * nebel.g)), 3.), b = pow(max(0., sin(vFlach.x * 8. + vFlach.y * 4. + uZeit * .3 + 4. * nebel.r)), 4.); e += (cB2 * a + mix(cB1, cB2.brg, .4) * b * .6) * .55 * P3.w; }
              if (faden > .004) { float glanz = funken(vFlach, 160., 4., h, 14., we, k2); e += uFaden * (glanz * 3.5 + .10) * faden; } e += uFaden * perle * pow(max(0., dot(normal, Hh)), 40.) * 2.2;
              totalEmissiveRadiance += e; if (saum > .004) { totalEmissiveRadiance += (mix(cB1, cB2, hoch) * .8 + .35) * saum * (1.2 + 2.5 * funken(vFlach, 60., 6., vec3(0., 0., 1.), 1., we, k3)); }
            }`)
            // the shadow of the own hand on the bodice stays a hint, otherwise it looks like a stain
            .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g, `directLight.color *= ( directLight.visible && receiveShadow ) ? mix($1, 1.0, ${o.tuch ? '.15' : '.62'}) : 1.0;`))
            .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
              #ifdef USE_SHEEN
              material.sheenColor = mix(mix(vec3(.5), farbe * 2.2 + .10, .85), sqrt(farbe * 2.4) * .95 + .08, P2.z) * P1.z * (1. - faden); material.sheenRoughness = mix(.45, .30, P2.z);
              #endif
              #ifdef USE_IRIDESCENCE
              material.iridescence = P1.w * (1. - faden); material.iridescenceThickness = 250. + 190. * nebel.r + 60. * vFalte.x * .1;
              #endif
              #ifdef USE_ANISOTROPY
              material.anisotropy = P2.x * (1. - faden); material.alphaT = mix(pow2(material.roughness), 1., pow2(material.anisotropy));
              #endif`)
            .replace('#include <aomap_fragment>', `
              float hohl = clamp(vFalte.x * -faceDirection * .040, -1., 1.); float ao = mix(1., .34, smoothstep(0., .85, -hohl)) ;
              #ifdef TUCH
                ao *= mix(.45, 1., smoothstep(.0, .11, vLeib.y)) * mix(.72, 1., smoothstep(.02, .14, vUvT.y)); if (uArt > .5 && uOeff < 1.5) { float w = abs(atan(vLeib.x, vLeib.z)); ao *= mix(1., .30, smoothstep(uOeff - .12, uOeff + .28, w)); }
                if (faceDirection < 0.) { ao *= .55; }
              #endif
              ao *= mix(1., .62, smoothstep(.5, .0, blatt) * step(.05, P4.w));
              #ifndef TUCH
                ao *= mix(.72, 1., smoothstep(.0, .010, vFrei));
              #endif
              reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao; reflectedLight.directDiffuse *= mix(1., ao, .55); reflectedLight.directSpecular *= mix(1., ao, .5);
              #ifdef TUCH
                { float am = smoothstep(.01, .11, vLeib.y); reflectedLight.directSpecular *= mix(.22, 1., am); reflectedLight.indirectSpecular *= mix(.5, 1., am); }     // cloth on the floor stays calm
              #endif
              #ifdef USE_SHEEN
              sheenSpecularIndirect *= ao; sheenSpecularDirect *= mix(1., ao, .5);
              #endif`)
            .replace('#include <opaque_fragment>', '{ float ko = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); diffuseColor.a = deck > .98 ? 1. : clamp(deck + (ko - .5) * .25, 0., 1.); if (uUmriss > .5) { diffuseColor.a = 1.; } if (diffuseColor.a < .04) { discard; } }\n#include <opaque_fragment>')
            .replace('uniform vec4 uStick;', 'uniform vec4 uStick; uniform vec4 uFlach, uFlach2; uniform float uOeff; uniform vec4 uFutter; uniform sampler2D tSpitze; varying float vFrei;\n#ifdef VOLANT\nvarying float vVol;\n#endif\n');
    };
    if (LEICHT) { const ganz = m.onBeforeCompile; m.onBeforeCompile = s => { ganz(s); s.fragmentShader = LEICHT_F.replace('{V}', o.tuch ? ' || vLeib.y < .055' : ''); }; }
    m.customProgramCacheKey = () => (LEICHT ? 'leicht' : 'stoff') + (o.tuch ? 't' : 'k') + (o.volant ? 'v' : '');
    u.uFlach = { value: new THREE.Vector4(.17, 1.2, 5, 0) }; u.uFlach2 = { value: new THREE.Vector4(1.13, 0, 30, 60) };
    return m;
}

/** how far away a skirt is, nothing else. Drawn first, so that the costly fabric is only computed where one really sees it (folds behind folds are most of a skirt) */
export function tiefenStoff(u) {
    return new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4, uniforms: { tPos: u.tPos, gitter: u.gitter, uZeit: u.uZeit, uArt: u.uArt, uOeff: u.uOeff, uDreh: u.uDreh },
        vertexShader: GLSL_TUCH + 'uniform vec2 uDreh; varying vec2 vX; void main() { vec3 p, a, b, k; tuchPunkt(uv, p, a, b, k); vX = vec2(p.x * uDreh.x - p.z * uDreh.y, p.x * uDreh.y + p.z * uDreh.x); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'varying vec2 vX; uniform float uArt, uOeff; void main() { if (uArt > .5 && uOeff < 1.5 && abs(atan(vX.x, vX.y)) > uOeff + .68) { discard; } gl_FragColor = vec4(1.); }' });
}
/** nothing shines through this fabric, neither the old one nor the one that flows in */
export const blickdicht = u => { const f = q => q.value.x < .005 && q.value.y < .005, g = q => q.value.w < 2.5; return f(u.qA) && f(u.qB) && g(u.qA2) && g(u.qB2); };

/* shadow pass of a cloth */
export function schattenStoff(u) {
    const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    d.onBeforeCompile = s => { Object.assign(s.uniforms, { tPos: u.tPos, gitter: u.gitter, uZeit: u.uZeit }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_TUCH).replace('#include <begin_vertex>', 'vec3 transformed, a1, a2, a3; tuchPunkt(uv, transformed, a1, a2, a3); transformed += normalize(vec3(2.2, -2.75, -3.4)) * .022;'); };
    d.customProgramCacheKey = () => 'tuchschatten'; return d;
}

/* tulle: sheer, gets denser where one looks along it; stars sewn on; light shines through */
export function machTuell(o) {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, defines: { TUCH: 1 },
        uniforms: { tPos: { value: null }, gitter: { value: new THREE.Vector3() }, uFarbe: { value: new THREE.Color('#cfd8ff') }, uFarbe2: { value: new THREE.Color('#ffffff') }, uDicht: { value: o.dicht }, uFlach: { value: new THREE.Vector4(.11, .8, 4, 0) }, uSaum: { value: o.saum }, uMuster: { value: o.muster || 1 }, ...o.gemein },
        vertexShader: `${GLSL_TUCH} uniform vec4 uFlach; varying vec3 vN, vP; varying vec2 vU, vF; varying float vK;
            void main() { vec3 a, b, k, p; tuchPunkt(uv, p, a, b, k); vec3 n = normalize(cross(b, a)); vK = dot(k, n); vN = mat3(modelMatrix) * n; p = (modelMatrix * vec4(p, 1.)).xyz; vP = p; vU = uv; float r = uFlach.x + uv.y * uFlach.y, f = uv.x * uFlach.z; vF = vec2(cos(f), sin(f)) * r; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader: `precision highp float; varying vec3 vN, vP; varying vec2 vU, vF; varying float vK; uniform vec3 uFarbe, uFarbe2; uniform float uDicht, uSaum, uMuster, uZeit, uUmriss; uniform vec4 uFlach; uniform sampler2D tStick, tRausch; ${GLSL_STOFF.match(/float zuf[\s\S]*?\n}\n(?=vec4 stick)/)[0]}
            void main() { vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) { N = -N; } float nv = max(.06, dot(N, V));
                float a = 1. - pow(1. - uDicht, 1. / nv); a = min(a, .72); float vH = (1. - vU.y) * uFlach.y;
                vec4 st = vH < uSaum ? texture2D(tStick, vec2(vU.x * uMuster, vH / uSaum)) : vec4(0.); float saum = smoothstep(.010, .004, vH);
                vec3 L = normalize(vec3(-.5, .75, .5)), R = normalize(vec3(-.55, .45, -.75)); float d = .5 + .5 * dot(N, L), ruck = pow(max(0., dot(-V, R)), 3.);
                vec3 c = mix(uFarbe, uFarbe2, vU.y * vU.y) * (.30 + .62 * d + 1.3 * ruck + .55 * pow(1. - nv, 3.));
                float k1, k2; vec3 H = normalize(V + L), T = normalize(cross(N, vec3(0., 1., .01))), B = cross(N, T); vec3 h = vec3(dot(H, T), dot(H, B), dot(H, N));
                float we = length(fwidth(vF)) * .7, s = funken(vF, 24., 3., h, 5., we, k1), s2 = funken(vF, 80., 8., h, 18., we, k2); float f = clamp(st.r * .75 + st.g, 0., 1.) + saum;
                c += vec3(.95, .97, 1.) * (s * 3.4 + s2 * 2.2) * (.4 + .6 * vU.y) + f * vec3(.75, .8, 1.) * (.35 + .5 * d); a = clamp(a + k1 * .55 + f * .55, 0., .95); a *= smoothstep(0., .03, vU.y);
                gl_FragColor = vec4(c, a); if (uUmriss > .5) { if (vU.y < .002) { discard; } vec3 nn = normalize((viewMatrix * vec4(N, 0.)).xyz); gl_FragColor = vec4(nn.xy * .5 + .5, clamp(f, 0., 1.), .90); } }` });
}
