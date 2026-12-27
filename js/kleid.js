/* kleid.js - everything of the dress that sits on the body: layers cut out of the smooth shell by distance fields (positive = cloth),
   edges as real lines for piping, pearls, lace, ruffles, petals. Sizes in metres on the canonical figure (kan: x, y, z, arm). */
import * as THREE from '../lib/three.module.js';
import { normalen } from './koerper.js';

const ARM = .56, g01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const zug = (P, x) => { if (x <= P[0][0]) { return P[0][1]; } for (let i = 1; i < P.length; i++) { if (x <= P[i][0]) { const t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), s = t * t * (3 - 2 * t); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (s * .5 + t * .5); } } return P[P.length - 1][1]; };

/** neck lines: height by distance from the middle, v = front, h = back; arm = where the body part ends on the arm */
export const AUSSCHNITT = {
    herz: { v: [[0, 1.312], [.045, 1.342], [.085, 1.352], [.13, 1.345], [.2, 1.34]], h: [[0, 1.285], [.1, 1.31], [.2, 1.34]], arm: -.05 },
    gerade: { v: [[0, 1.345], [.09, 1.350], [.2, 1.345]], h: [[0, 1.30], [.2, 1.34]], arm: -.05 },
    schulterfrei: { v: [[0, 1.350], [.07, 1.362], [.13, 1.372], [.2, 1.36]], h: [[0, 1.34], [.12, 1.365], [.2, 1.36]], arm: .1 },
    vau: { v: [[0, 1.305], [.03, 1.35], [.075, 1.44], [.095, 1.60], [.2, 1.62]], h: [[0, 1.40], [.05, 1.45], [.085, 1.60], [.2, 1.62]], arm: -.02 },
    karree: { v: [[0, 1.350], [.078, 1.352], [.092, 1.40], [.1, 1.62], [.2, 1.62]], h: [[0, 1.40], [.08, 1.41], [.1, 1.62], [.2, 1.62]], arm: .0 },
    rund: { v: [[0, 1.405], [.04, 1.418], [.075, 1.46], [.09, 1.62], [.2, 1.62]], h: [[0, 1.45], [.06, 1.47], [.085, 1.62], [.2, 1.62]], arm: .0 },
    boot: { v: [[0, 1.408], [.08, 1.422], [.13, 1.435], [.15, 1.62], [.2, 1.62]], h: [[0, 1.41], [.1, 1.42], [.15, 1.62], [.2, 1.62]], arm: .0 },
    hoch: { v: [[0, 1.525], [.04, 1.53], [.2, 1.60]], h: [[0, 1.535], [.2, 1.60]], arm: .0 },
    neckholder: { v: [[0, 1.525], [.035, 1.53], [.05, 1.49], [.09, 1.42], [.13, 1.355], [.2, 1.33]], h: [[0, 1.30], [.2, 1.33]], arm: -.10 },
    wickel: { v: [[0, 1.335], [.03, 1.385], [.06, 1.45], [.08, 1.62], [.2, 1.62]], h: [[0, 1.475], [.05, 1.50], [.08, 1.62], [.2, 1.62]], arm: .0 },
    einseitig: { schief: [[-.2, 1.335], [-.11, 1.343], [-.04, 1.360], [.03, 1.405], [.075, 1.50], [.095, 1.62], [.2, 1.62]], arm: -.05 }, tropfen: { v: [[0, 1.425], [.04, 1.435], [.075, 1.475], [.09, 1.62], [.2, 1.62]], h: [[0, 1.46], [.085, 1.62], [.2, 1.62]], arm: .0, loch: [1.368, .021, .030] },
    koenigin: { v: [[0, 1.322], [.04, 1.350], [.082, 1.372], [.094, 1.44], [.104, 1.62], [.2, 1.62]], h: [[0, 1.53], [.06, 1.54], [.2, 1.62]], arm: .0 },
    traeger: { v: [[0, 1.325], [.05, 1.345], [.085, 1.36], [.098, 1.62], [.132, 1.62], [.145, 1.40], [.2, 1.34]], h: [[0, 1.30], [.08, 1.32], [.098, 1.62], [.132, 1.62], [.145, 1.42], [.2, 1.34]], arm: -.08 }
};
const vorn = z => g01(-.030, .035, z);
export const rumpf = a => (x, y, z, arm) => { if (a.schief) { return Math.min((zug(a.schief, x) - y) * .85, ((a.arm || 0) - arm) * ARM); } const w = vorn(z), X = Math.abs(x), H = zug(a.v, X) * w + zug(a.h, X) * (1 - w); return Math.min((H - y) * .92, ((a.arm || 0) - arm) * ARM); };
export const aermelFeld = (von, bis) => (x, y, z, arm) => Math.min((arm - von) * ARM, (bis - arm) * ARM);
const oder = (a, b) => (...k) => Math.max(a(...k), b(...k));

/** layers of one cut: [{ art, feld, hub, haut? }] in canonical measures. T = height of the waist on the canonical figure */
export function lagen(S) {
    const A = { ...AUSSCHNITT[S.aus || 'herz'], ...(S.ausPlus || {}) }, L = [], T = S.taille || 1.105, E = S.aermel || {}, spitz = S.spitz === undefined ? .05 : S.spitz;
    const unten = (x, y, z) => { const c = z / (Math.hypot(x, z) || 1); return y - (T - spitz * Math.pow(Math.max(0, c), 6) + (S.taillenHinten || 0) * Math.max(0, -c) - .022); };
    const R = rumpf(A); let mieder = (...k) => Math.min(R(...k), unten(...k)); if (S.schluessel || A.loch) { const [cy, rx, ry] = S.schluessel || A.loch, m0 = mieder; mieder = (x, y, z, a) => z > 0 ? Math.min(m0(x, y, z, a), (Math.hypot(x / rx, (y - cy) / ry) - 1) * Math.min(rx, ry)) : m0(x, y, z, a); }
    L.push({ art: 'mieder', feld: mieder, hub: (x, y, z, a) => .0042 + .0030 * g01(.0, .06, unten(x, y, z)) * 0 });
    if (E.typ && E.typ !== 'tuch') {
        const von = E.von === undefined ? -.34 : E.von, bis = E.bis === undefined ? .96 : E.bis; let hub = () => .0052;
        const s = a => Math.min(1, Math.max(0, (a - Math.max(von, -.12)) / (bis - Math.max(von, -.12))));
        if (E.typ === 'puff') { const k = E.weit || .045, n = E.falten || 14, lang = bis - Math.max(von, -.12) > .6; hub = (x, y, z, a, w) => { const t = s(a), h = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), .55) * (lang ? 1 - .74 * Math.exp(-(((t - .52) / .060) ** 2)) : 1); return .005 + k * h * (.72 + .28 * Math.sin(w * n + (lang && t > .52 ? 1.5 : 0))) ; }; }          // a long one is tied at the elbow
        if (E.typ === 'keule') { const k = E.weit || .050, m = E.mitte || .44; hub = (x, y, z, a, w) => { const t = s(a), u = Math.min(1, t / m), h = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .85))), .55), f = Math.sin(w * 12 + .8 * Math.sin(u * 3)); return .0052 + k * h * (.74 + .26 * f); }; }          // a gathered puff that ends clearly above the elbow, tight below: a long smooth swelling looks like muscle
        if (E.typ === 'trompete') { const k = E.weit || .05; hub = (x, y, z, a, w) => .0052 + k * Math.pow(s(a), 3.2) * (.85 + .15 * Math.sin(w * 7)); }
        if (E.typ === 'schlitz') { const m = E.puffe || 5; hub = (x, y, z, a, w) => { const u = s(a) * m, r = u - Math.floor(u), ring = Math.pow(Math.max(0, Math.sin(Math.PI * r)), .45), q = 1 - .10 * Math.floor(u); return .0050 + .0065 * q * ring; }; }          // slender, only slightly ribbed: bigger rings on this mesh look like a muscular arm
        L.push({ art: 'aermel', feld: aermelFeld(von, bis), hub });
    }
    if (S.band) { const b = S.band, h = b.hoch || .062, y0 = b.y || 1.352; // pleated band around the shoulders
        L.push({ art: 'schulter', feld: (x, y, z, a) => { const am = Math.min(h * .52 - Math.abs((a - (b.arm || .11)) * ARM), 1), br = h * .5 - Math.abs(y - (y0 + (z > 0 ? .10 * x * x / .02 * .06 : 0))); return a > -.2 ? Math.max(am, a < .0 ? br : -1) : br; }, hub: (x, y, z, a) => { const v = a > -.05 ? (a - (b.arm || .11)) * ARM : y - y0; return .010 + .0055 * Math.abs(Math.sin(v * 3.1416 / h * (b.falten || 4))) + .006 * (1 - Math.pow(Math.min(1, Math.abs(v) / h * 2), 2)); } }); }
    if (S.kragen) { const k = S.kragen; if (k.typ === 'steh') { L.push({ art: 'schulter', feld: (x, y, z, a) => a > -.5 ? -1 : Math.min(y - (k.von || 1.472), (k.bis || 1.532) - y), hub: (x, y) => .0070 + (k.weit || .004) * g01(k.von || 1.472, k.bis || 1.532, y) }); }
        if (k.typ === 'rund') { const n = k.breit || .10; L.push({ art: 'schulter', feld: (x, y, z, a) => { const r = Math.hypot(x, (y - 1.50) * 1.0, z * .75 + .0); return a > .05 ? -.02 : Math.min(n + .055 - r, y - 1.30, 1.505 - y); }, hub: () => .0090 }); }
        if (k.typ === 'wickel') { const b = k.breit || .032; L.push({ art: 'schulter', feld: (x, y, z, a) => Math.min(R(x, y, z, a) + .003, b - R(x, y, z, a), y - T + .02), hub: () => .0085 }); } }
    if (S.gurt) { const h = S.gurt.hoch || .05, d = S.gurt.tief || 0; L.push({ art: 'guertel', feld: (x, y, z, a) => { if (a > -.5) { return -1; } const c = z / (Math.hypot(x, z) || 1); return h * .5 - Math.abs(unten(x, y, z) - .022 - d - h * .28 + (S.gurt.spitz || 0) * Math.pow(Math.max(0, c), 5)); }, hub: (x, y, z) => .0100 + (S.gurt.falten ? .0030 * Math.abs(Math.sin((unten(x, y, z)) * 3.1416 / h * S.gurt.falten)) : 0) }); }
    if (S.handschuh) { L.push({ art: 'handschuh', haut: true, feld: (x, y, z, a) => (a - S.handschuh) * ARM, hub: () => .0021 }); }
    return L;
}

/** one layer as geometry; keeps the full mesh, the fragment is thrown away where 'frei' < 0 */
export function baueLage(f, l) {
    const q = l.haut ? f.haut : f.huelle, p0 = q.attributes.position.array, n0 = q.attributes.normal.array, k = q.attributes.kan.array, n = p0.length / 3, ix0 = q.index.array, p = new Float32Array(p0), frei = new Float32Array(n), flach = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = k[i * 4], y = k[i * 4 + 1], z = k[i * 4 + 2], a = k[i * 4 + 3]; let w; if (a > -.30) { const s = Math.sign(x) || 1, dx = Math.abs(x) - (.164 + Math.max(0, a) * .35), dy = y - (1.387 - Math.max(0, a) * .38); w = Math.atan2(z - .022 - Math.max(0, a - .5) * .3, dx * .73 + dy * .68); flach[i * 2] = (Math.abs(w) * .045 + .3) * s; flach[i * 2 + 1] = a * ARM; } else { w = Math.atan2(x, z); flach[i * 2] = w * .115; flach[i * 2 + 1] = y - 1.1; }
        frei[i] = l.feld(x, y, z, a); const h = frei[i] > -.05 ? l.hub(x, y, z, a, w) * (l.art === 'mieder' ? 1 : .35 + .65 * g01(-.004, .010, frei[i])) : 0; for (let c = 0; c < 3; c++) { p[i * 3 + c] += n0[i * 3 + c] * h; } }
    if (l.glatt) { const nb = Array.from({ length: n }, () => new Set()); for (let i = 0; i < ix0.length; i += 3) { const a = ix0[i], b = ix0[i + 1], c = ix0[i + 2]; if (frei[a] > -.02) { nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); } } for (let r = 0; r < 14; r++) { const v = p.slice(); for (let i = 0; i < n; i++) { if (nb[i].size < 4) { continue; } let x = 0, y = 0, z = 0; for (const j of nb[i]) { x += v[j * 3]; y += v[j * 3 + 1]; z += v[j * 3 + 2]; } const m = nb[i].size; p[i * 3] += (x / m - v[i * 3]) * .5; p[i * 3 + 1] += (y / m - v[i * 3 + 1]) * .5; p[i * 3 + 2] += (z / m - v[i * 3 + 2]) * .5; } } for (let i = 0; i < n * 3; i += 3) { if (p[i + 1] < .001) { p[i + 1] = .001; } } }
    // shoes: the toes vanish in one smooth tip. Points in front of the instep are laid on a rounded cross-section, with the normal of that form
    const rundN = l.spitze ? new Map() : null; if (rundN) { for (let i = 0; i < n; i++) { const y = k[i * 4 + 1], z = k[i * 4 + 2], s = Math.sign(k[i * 4]) || 1; if (z < .052 || y > .10 || k[i * 4 + 3] > -.5) { continue; } const m = g01(.052, .094, z), u = Math.max(0, Math.min(1, (z - .085) / .118)), cx = .181 - .006 * u, b = .0445 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.6)), .62) + .004, h = .066 - .040 * Math.pow(Math.max(0, Math.min(1, (z - .05) / .15)), .75), cy = h * .42, wi = Math.atan2((y - cy) / h, (Math.abs(k[i * 4]) - cx) / (b * 2)), c = Math.cos(wi), q2 = Math.sin(wi), e = .78, X = cx + b * Math.sign(c) * Math.pow(Math.abs(c), e), Y = q2 > 0 ? cy + (h - cy) * Math.pow(q2, e) : cy * (1 - Math.pow(-q2, .45)) + .0012, Z = z + .010 * u; p[i * 3] += ((X * s - k[i * 4]) - (p[i * 3] - p0[i * 3])) * m; p[i * 3 + 1] += ((Y - y) - (p[i * 3 + 1] - p0[i * 3 + 1])) * m; p[i * 3 + 2] += (Z - z) * m; if (m > .5) { const N = new THREE.Vector3(c * s / b, q2 / h, .2 + 26 * u * u * u).normalize(); rundN.set(i, [N, m]); } } }
    // only triangles that are at least partly inside
    const I = []; for (let i = 0; i < ix0.length; i += 3) { const a = ix0[i], b = ix0[i + 1], c = ix0[i + 2]; if (frei[a] > 0 || frei[b] > 0 || frei[c] > 0) { I.push(a, b, c); } }
    const g = new THREE.BufferGeometry(), ix = Uint32Array.from(I); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const N = normalen(p, ix); if (rundN) { for (const [i, [v, m]] of rundN) { const t = g01(.5, 1, m); N[i * 3] += (v.x - N[i * 3]) * t; N[i * 3 + 1] += (v.y - N[i * 3 + 1]) * t; N[i * 3 + 2] += (v.z - N[i * 3 + 2]) * t; } } g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('kan', q.attributes.kan); g.setAttribute('skinIndex', q.attributes.skinIndex); g.setAttribute('skinWeight', q.attributes.skinWeight); g.setAttribute('frei', new THREE.BufferAttribute(frei, 1)); g.setAttribute('flach', new THREE.BufferAttribute(flach, 2));
    const t = new Int8Array(n * 4); for (let i = 0; i < n; i++) { t[i * 4 + 1] = 127; t[i * 4 + 3] = 127; } g.setAttribute('tangent', new THREE.BufferAttribute(t, 4, true)); return g;
}
/** the zero line of a layer as chains of points: { p, n, aus (away from the cloth), si, sw } */
export function kanten(g, kurz = .06) {
    const ix = g.index.array, F = g.attributes.frei.array, P = g.attributes.position.array, N = g.attributes.normal.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, K = g.attributes.kan.array, nach = new Map(), pkt = new Map();
    const punkt = (a, b) => { const s = a < b ? a * 1048576 + b : b * 1048576 + a; if (!pkt.has(s)) { const t = F[a] / (F[a] - F[b]), v = (A, k) => new THREE.Vector3(A[a * 3] + (A[b * 3] - A[a * 3]) * t, A[a * 3 + 1] + (A[b * 3 + 1] - A[a * 3 + 1]) * t, A[a * 3 + 2] + (A[b * 3 + 2] - A[a * 3 + 2]) * t), i = t < .5 ? a : b, au = new THREE.Vector3((P[b * 3] - P[a * 3]), (P[b * 3 + 1] - P[a * 3 + 1]), (P[b * 3 + 2] - P[a * 3 + 2])).multiplyScalar(F[a] > 0 ? 1 : -1); pkt.set(s, { p: v(P), n: v(N).normalize(), aus: au, si: [...SI.subarray(i * 4, i * 4 + 4)], sw: [...SW.subarray(i * 4, i * 4 + 4)], k: [K[i * 4], K[i * 4 + 1], K[i * 4 + 2], K[i * 4 + 3]] }); } return s; };
    for (let i = 0; i < ix.length; i += 3) { const T = [ix[i], ix[i + 1], ix[i + 2]], e = []; for (let j = 0; j < 3; j++) { const a = T[j], b = T[(j + 1) % 3]; if (F[a] > 0 !== F[b] > 0) { e.push([punkt(a, b), F[a] > 0]); } } if (e.length === 2) { const [von, bis] = e[0][1] ? [e[0][0], e[1][0]] : [e[1][0], e[0][0]]; nach.set(von, bis); } }
    const da = new Set(nach.values()), K2 = [], lauf = s => { const L = []; let k = s; while (k !== undefined && nach.has(k)) { L.push(pkt.get(k)); const w = nach.get(k); nach.delete(k); k = w; } const zu = k === s; if (!zu && k !== undefined) { L.push(pkt.get(k)); } return { L, zu }; };
    for (const s of [...nach.keys()]) { if (!da.has(s) && nach.has(s)) { K2.push(lauf(s)); } } for (const s of [...nach.keys()]) { if (nach.has(s)) { K2.push(lauf(s)); } }
    return K2.map(k => { // calm line: smooth a few times, then even steps
        let L = k.L, m = L.length; for (let r = 0; r < 4; r++) { const Q = L.map(q => q.p.clone()); L.forEach((q, i) => { if (!k.zu && (i === 0 || i === m - 1)) { return; } q.p.copy(Q[i]).multiplyScalar(2).add(Q[(i + 1) % m]).add(Q[(i + m - 1) % m]).multiplyScalar(.25); }); }
        const W = [0]; for (let i = 1; i < m + (k.zu ? 1 : 0); i++) { W.push(W[i - 1] + L[i % m].p.distanceTo(L[i - 1].p)); } return { L, zu: k.zu, lang: W[W.length - 1], W }; }).filter(k => k.lang > kurz && k.L.length > 3);
}
/** n points in even steps along a chain */
export function schritte(k, abstand) {
    const n = Math.max(3, Math.round(k.lang / abstand)), aus = [], m = k.L.length; let j = 0; const E = k.zu ? n : n + 1;
    for (let i = 0; i < E; i++) { const s = i / n * k.lang; while (j < k.W.length - 2 && k.W[j + 1] < s) { j++; } const a = k.L[j % m], b = k.L[(j + 1) % m], t = Math.min(1, Math.max(0, (s - k.W[j]) / ((k.W[j + 1] - k.W[j]) || 1))), q = t < .5 ? a : b; aus.push({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), aus: a.aus.clone().normalize().lerp(b.aus.clone().normalize(), t), si: q.si, sw: q.sw, k: q.k, t: s / k.lang }); }
    aus.forEach((q, i) => { const v = aus[k.zu ? (i + 1) % E : Math.min(E - 1, i + 1)].p, z = aus[k.zu ? (i + E - 1) % E : Math.max(0, i - 1)].p; q.t1 = v.clone().sub(z).normalize(); q.s = q.t1.clone().cross(q.n).normalize(); if (q.s.dot(q.aus) < 0) { q.s.negate(); } }); return { P: aus, zu: k.zu };
}

/** collects small rigid parts into one skinned geometry per material */
export class Sammler {
    constructor() { this.t = {}; }
    fach(m) { return this.t[m] || (this.t[m] = { p: [], n: [], u: [], f: [], si: [], sw: [], ix: [] }); }
    /** g: BufferGeometry, M: Matrix4, h: { si, sw } or number of a bone, farbe: Color */
    dazu(m, g, M, h, farbe) { const F = this.fach(m), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, n0 = F.p.length / 3, v = new THREE.Vector3(), N = new THREE.Matrix3().getNormalMatrix(M), si = typeof h === 'number' ? [h, 0, 0, 0] : h.si, sw = typeof h === 'number' ? [1, 0, 0, 0] : h.sw; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); F.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); F.n.push(v.x, v.y, v.z); F.u.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); F.f.push(farbe ? farbe.r : 1, farbe ? farbe.g : 1, farbe ? farbe.b : 1); F.si.push(...si); F.sw.push(...sw); } if (g.index) { for (const i of g.index.array) { F.ix.push(n0 + i); } } else { for (let i = 0; i < p.count; i++) { F.ix.push(n0 + i); } } }
    /** a tube along points with their own weights */
    rohr(m, S, r, um = 6, farbe) { const F = this.fach(m), P = S.P, n = P.length, n0 = F.p.length / 3; P.forEach((q, i) => { for (let j = 0; j <= um; j++) { const a = j / um * 6.28318, c = Math.cos(a), s = Math.sin(a), R = typeof r === 'function' ? r(i / n) : r, nx = q.n.x * c + q.s.x * s, ny = q.n.y * c + q.s.y * s, nz = q.n.z * c + q.s.z * s; F.p.push(q.p.x + nx * R, q.p.y + ny * R, q.p.z + nz * R); F.n.push(nx, ny, nz); F.u.push(j / um, i / 8); F.f.push(farbe ? farbe.r : 1, farbe ? farbe.g : 1, farbe ? farbe.b : 1); F.si.push(...q.si); F.sw.push(...q.sw); } }); for (let i = 0; i < n - (S.zu ? 0 : 1); i++) { for (let j = 0; j < um; j++) { const a = n0 + i * (um + 1) + j, b = n0 + ((i + 1) % n) * (um + 1) + j; F.ix.push(a, b, a + 1, a + 1, b, b + 1); } } }
    /** a ribbon that stands off the line: breit(t) long, wellen = ruffle; uv: x along in metres, y across */
    streifen(m, S, breit, o = {}) { const F = this.fach(m), P = S.P, n = P.length, n0 = F.p.length / 3, R = o.reihen || 4; let w = 0; P.forEach((q, i) => { if (i) { w += q.p.distanceTo(P[i - 1].p); } for (let j = 0; j <= R; j++) { const t = j / R, b = (typeof breit === 'function' ? breit(q.t) : breit), h = (o.hub || .001) + (o.welle || 0) * Math.sin(w * (o.dichte || 500)) * t + (o.steh || 0) * t, x = (o.richtung || 1) * b * t; F.p.push(q.p.x + q.s.x * x + q.n.x * h, q.p.y + q.s.y * x + q.n.y * h, q.p.z + q.s.z * x + q.n.z * h); const c = (o.welle || 0) * Math.cos(w * (o.dichte || 500)) * (o.dichte || 500) * t; const N = q.n.clone().addScaledVector(q.t1, -c).normalize(); F.n.push(N.x, N.y, N.z); F.u.push(w, t); F.f.push(1, 1, 1); F.si.push(...q.si); F.sw.push(...q.sw); } }); for (let i = 0; i < n - (S.zu ? 0 : 1); i++) { for (let j = 0; j < R; j++) { const a = n0 + i * (R + 1) + j, b = n0 + ((i + 1) % n) * (R + 1) + j; F.ix.push(a, b, a + 1, a + 1, b, b + 1); } } }
    geo(m) { const F = this.t[m]; if (!F || !F.p.length) { return null; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(F.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(F.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(F.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(F.f, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(F.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(F.sw, 4)); g.setIndex(F.ix); return g; }
}
