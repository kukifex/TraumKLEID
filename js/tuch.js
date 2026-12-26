/* tuch.js - cloth: position based dynamics with small steps, on grids. No drawing, no three.js, so it can run in a worker as well.
   A grid has nv rows (row 0 = pinned edge) and nu columns; particle k = i * nu + j. World frame, metres, y up.
   Rest shape = flat piece cut like a circle skirt: radius r0 + s * laenge(column), angle weite * column. */

export class Tuch {
    constructor(o) {
        Object.assign(this, { steif: 1, biege: .02, masse: 1, reib: .5, luft: 1.4 }, o);
        const { nu, nv, zu } = o, n = this.n = nu * nv;
        this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
        this.w = new Float32Array(n).fill(1);
        for (let j = 0; j < nu; j++) { this.w[j] = 0; }
        const teil = this.weite / (zu ? nu : nu - 1), L = []; for (let j = 0; j < nu; j++) { L[j] = o.laenge(j / (zu ? nu : nu - 1)); }
        this.L = L;
        const r = (i, j) => o.r0 + i / (nv - 1) * L[j], A = [], B = [], R = [], K = [];
        const add = (i, j, i2, j2, k) => {
            let d = j2 - j; if (zu) { j2 = (j2 + nu) % nu; } else if (j2 < 0 || j2 >= nu) { return; }
            if (i2 >= nv || i2 < 0) { return; }
            const a = r(i, j), b = r(i2, j2), c = Math.cos(d * teil); A.push(i * nu + j); B.push(i2 * nu + j2); R.push(Math.sqrt(Math.max(1e-9, a * a + b * b - 2 * a * b * c))); K.push(k);
        };
        // rows from the pinned edge downwards: gravity is handed on within one sweep
        for (let i = 0; i < nv; i++) {
            for (let j = 0; j < nu; j++) { if (i) { add(i - 1, j, i, j, 1); } }
            for (let s = 0; s < 2; s++) { for (let j = s; j < nu; j += 2) { if (i) { add(i, j, i, j + 1, .9); } } }
            for (let j = 0; j < nu; j++) { if (i) { if ((i + j) & 1) { add(i - 1, j, i, j + 1, .35); } else { add(i - 1, j, i, j - 1, .35); } } }
            for (let j = 0; j < nu; j++) { if (i > 1) { add(i - 2, j, i, j, this.biege); } if (i && !(i & 1)) { add(i, j, i, j + 2, this.biege); } }
        }
        this.a = new Uint32Array(A); this.b = new Uint32Array(B); this.r = new Float32Array(R); this.k = new Float32Array(K);
        for (let i = 0; i < nv; i++) { for (let j = 0; j < nu; j++) { this.p.set(o.start(i / (nv - 1), j / (zu ? nu : nu - 1), L[j]), (i * nu + j) * 3); } }
        this.q.set(this.p);
    }
    normalen() {
        const { nu, nv, zu, p, nor } = this;
        for (let i = 0; i < nv; i++) { for (let j = 0; j < nu; j++) {
            const l = (i * nu + (zu ? (j + nu - 1) % nu : Math.max(0, j - 1))) * 3, r = (i * nu + (zu ? (j + 1) % nu : Math.min(nu - 1, j + 1))) * 3;
            const o = (Math.max(0, i - 1) * nu + j) * 3, u = (Math.min(nv - 1, i + 1) * nu + j) * 3;
            const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[o], by = p[u + 1] - p[o + 1], bz = p[u + 2] - p[o + 2];
            const x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, m = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-9), k = (i * nu + j) * 3;
            nor[k] = x * m; nor[k + 1] = y * m; nor[k + 2] = z * m;
        } }
    }
    /* takes out zigzag from particle to particle and leaves real folds alone (fourth difference, both directions) */
    glaette(c) {
        const { nu, nv, zu, p } = this, t = this._t || (this._t = new Float32Array(p.length)), g = c / 16;
        t.set(p);
        for (let i = 1; i < nv; i++) { for (let j = 0; j < nu; j++) { const k = (i * nu + j) * 3;
            const a = zu ? (j + nu - 2) % nu : j - 2, b = zu ? (j + nu - 1) % nu : j - 1, d = zu ? (j + 1) % nu : j + 1, e = zu ? (j + 2) % nu : j + 2, z = i * nu;
            for (let x = 0; x < 3; x++) { const m = t[k + x]; let l = 0;
                if (zu || (j > 1 && j < nu - 2)) { l += t[(z + a) * 3 + x] - 4 * t[(z + b) * 3 + x] + 6 * m - 4 * t[(z + d) * 3 + x] + t[(z + e) * 3 + x]; }
                if (i > 1 && i < nv - 2) { const s = nu * 3; l += t[k - 2 * s + x] - 4 * t[k - s + x] + 6 * m - 4 * t[k + s + x] + t[k + 2 * s + x]; }
                else if (i === nv - 1) { const s = nu * 3; l += 5 * (m - 2 * t[k - s + x] + t[k - 2 * s + x]); }
                p[k + x] = m - l * g; }
            // cloth that lies on the floor spreads calmly
            const y = t[k + 1]; if (y < .07 && i < nv - 1 && (zu || (j && j < nu - 1))) { const f = .30 * (1 - y / .07), s = nu * 3; for (let x = 0; x < 3; x++) { p[k + x] += f * ((t[(z + b) * 3 + x] + t[(z + d) * 3 + x] + t[k - s + x] + t[k + s + x]) * .25 - t[k + x]); } } } }
    }
    /* welt: { t, wind(x, y, z, t, out), finger: { x, y, z, vx, vy, vz, r } | null } */
    schritt(dt, teile, welt) {
        const { p, q, v, w, n, nu, nor, a, b, r, k } = this, h = dt / teile, g = -9.81 * h, wo = this._wo || (this._wo = [0, 0, 0]), m = a.length;
        const ruhe = welt.ruhe || 0; this.glaette(.42 * (1 - .92 * ruhe)); this.halte(welt);
        this.normalen();
        // air: only the part along the normal pushes
        const f = welt.finger, L = this.luft * dt / this.masse;
        for (let c = nu; c < n; c++) {
            const e = c * 3; welt.wind(p[e], p[e + 1], p[e + 2], welt.t, wo);
            if (f) { const dx = p[e] - f.x, dy = p[e + 1] - f.y, dz = p[e + 2] - f.z, s = Math.exp(-(dx * dx + dy * dy + dz * dz) / (f.r * f.r)); wo[0] += f.vx * s; wo[1] += f.vy * s; wo[2] += f.vz * s; }
            const s = ((wo[0] - v[e]) * nor[e] + (wo[1] - v[e + 1]) * nor[e + 1] + (wo[2] - v[e + 2]) * nor[e + 2]) * Math.min(.5, L);
            v[e] += nor[e] * s; v[e + 1] += nor[e + 1] * s; v[e + 2] += nor[e + 2] * s;
        }
        const dampf = Math.exp(-((this.dampf || .8) + 7 * ruhe * ruhe) * h), still = .020 * ruhe * ruhe, vmax = 6 * (1 - ruhe) * (1 - ruhe) + .16, vm2 = vmax * vmax;
        for (let s = 0; s < teile; s++) {
            for (let c = nu; c < n; c++) { const e = c * 3; v[e] *= dampf; v[e + 1] = v[e + 1] * dampf + g; v[e + 2] *= dampf; q[e] = p[e]; q[e + 1] = p[e + 1]; q[e + 2] = p[e + 2]; p[e] += v[e] * h; p[e + 1] += v[e + 1] * h; p[e + 2] += v[e + 2] * h; }
            for (let c = 0; c < m; c++) {
                const i = a[c] * 3, j = b[c] * 3, wi = w[a[c]], wj = w[b[c]], ws = wi + wj; if (ws === 0) { continue; }
                const x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) + 1e-9, R = r[c]; let kk = k[c];
                if (kk > .8 && d < R) { kk *= .35; }              // cloth gives way to pressure: that makes folds
                const l = (d - R) / d * kk / ws;
                p[i] += x * l * wi; p[i + 1] += y * l * wi; p[i + 2] += z * l * wi; p[j] -= x * l * wj; p[j + 1] -= y * l * wj; p[j + 2] -= z * l * wj;
            }
            this.stoss(p, q, nu, n, welt, h);
            const ih = 1 / h; let vm = 0;
            for (let e = nu * 3; e < n * 3; e++) { v[e] = (p[e] - q[e]) * ih; }
            for (let e = nu * 3; e < n * 3; e += 3) { vm = v[e] * v[e] + v[e + 1] * v[e + 1] + v[e + 2] * v[e + 2]; if (vm < still * still) { v[e] = v[e + 1] = v[e + 2] = 0; p[e] = q[e]; p[e + 1] = q[e + 1]; p[e + 2] = q[e + 2]; } else if (vm > vm2) { vm = vmax / Math.sqrt(vm); v[e] *= vm; v[e + 1] *= vm; v[e + 2] *= vm; if (ruhe > .5) { p[e] = q[e] + v[e] * h; p[e + 1] = q[e + 1] + v[e + 1] * h; p[e + 2] = q[e + 2] + v[e + 2] * h; } } }
        }
    }
}

/* smooth step by step table: radius of the stiff petticoat by height */
function tabelle(P) { return y => { if (y <= P[0][0]) { return P[0][1]; } for (let k = 1; k < P.length; k++) { if (y <= P[k][0]) { let s = (y - P[k - 1][0]) / (P[k][0] - P[k - 1][0]); s = s * s * (3 - 2 * s) * .35 + s * .65; return P[k - 1][1] + (P[k][1] - P[k - 1][1]) * s; } } return P[P.length - 1][1]; }; }

const BO = .006;                                           // floor
function boden(p, q, e, reib) { if (p[e + 1] < BO) { p[e + 1] = BO; p[e] += (q[e] - p[e]) * reib; p[e + 2] += (q[e + 2] - p[e + 2]) * reib; } }

/* Mass: what the cloth lies on, radius by height and direction = body (hull of the figure) or petticoat, whichever is wider.
   Directions run over the diamond |x| + |z| = 1, that saves the arc tangent in the inner loop. */
export const NY = 72, NA = 64, YMAX = 1.44;
export class Mass {
    constructor(leib, reif, o = {}) {
        this.t = new Float32Array(NY * (NA + 1)); this.leib = leib; const R = reif ? tabelle(reif) : () => 0;
        for (let i = 0; i < NY; i++) { const y = i / (NY - 1) * YMAX, TY = o.taille || 1.105, fr = 1 - Math.min(1, Math.max(0, (y - TY + .085) / .075)), r = y < TY ? R(y) : 0; for (let j = 0; j <= NA; j++) { const [sx, cz] = Mass.richtung(j % NA / NA * 4), a = y < TY ? 1 : 0; const w = r * (1 + (o.breit || 0) * sx * sx * Math.min(1, Math.max(0, (o.breitBis || 1.0) - y + .25) * 4)) + a * (o.hinten || 0) * Math.max(0, -cz) * Math.max(0, -cz) * Math.exp(-Math.pow((y - (o.hintenY || .85)) / .30, 2)); this.t[i * (NA + 1) + j] = Math.max(w * fr, leib[i * NA + j % NA] + .003 + (o.luft || .008) * fr); } }
    }
    static richtung(d) { d = (d + 4) % 4; const x = d < 1 ? d : d < 3 ? 2 - d : d - 4, z = d < 2 ? 1 - d : d - 3, l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
    r(x, y, z) { const s = Math.abs(x) + Math.abs(z) + 1e-9, k = x / s, d = (z >= 0 ? (x >= 0 ? k : 4 + k) : 2 - k) * (NA / 4), j = Math.min(NA - 1, d | 0), g = d - j, h = Math.min(.99999, Math.max(0, y / YMAX)) * (NY - 1), i = h | 0, f = h - i, T = this.t, a = i * (NA + 1) + j, b = a + NA + 1; return (T[a] * (1 - g) + T[a + 1] * g) * (1 - f) + (T[b] * (1 - g) + T[b + 1] * g) * f; }
    w(t, y) { return this.r(Math.sin(t), y, Math.cos(t)); }
}
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/** waist line by angle (0 = front) */
export function taille(M, S, t, plus = 0) { const c = Math.cos(t), y = (S.taille || 1.105) - (S.spitz === undefined ? .05 : S.spitz) * Math.pow(Math.max(0, c), 6) + (S.taillenHinten || 0) * Math.max(0, -c), r = M.w(t, y) + plus; return [r * Math.sin(t), y, r * Math.cos(t)]; }

/* o: { leib, arme: { sR, eR, wR, sL, eL, wL }, S: the cut (see schnitte.js) } */
export function baueTuecher(o) {
    const S = o.S, M = new Mass(o.leib, S.reif, S), T = {}, K = o.arme; T._mass = M;
    const wrap = t => Math.atan2(Math.sin(t), Math.cos(t));
    const dreh = (T, welt) => { const c = welt.c, s = welt.s; for (let j = 0; j < T.nu; j++) { const a = T.halt[j], e = j * 3; T.p[e] = a[0] * c + a[2] * s; T.p[e + 1] = a[1]; T.p[e + 2] = -a[0] * s + a[2] * c; T.q[e] = T.p[e]; T.q[e + 1] = T.p[e + 1]; T.q[e + 2] = T.p[e + 2]; } };
    const lokR = (x, y, z, w) => M.r(x * w.c - z * w.s, y, x * w.s + z * w.c);
    const rock = o => {
        const TY = S.taille || 1.105, plus = y => o.plus * (.12 + .88 * glatt(TY - .01, TY - .15, y));        // upper layers leave the waist softly
        // organ pipe folds: every column knows whether it is ridge or valley, growing towards the hem
        const phase = u => u * o.falten * 6.283 + 1.5 * Math.sin(u * 19 + 1) * (o.ruhig ? 0 : 1) + .8 * Math.sin(u * 47) * (o.ruhig ? 0 : 1), rohre = (s, u) => { const w = .5 + .5 * Math.sin(phase(u)), h = o.ruhig ? 1 : .72 + .28 * Math.sin(u * 33 + 2); return o.tiefe * h * Math.pow(Math.min(1, s * 1.05), o.ruhig ? .3 : .75) * w * w * (3 - 2 * w); };
        const start = (s, u, L) => { const t = o.winkel(u), [x0, y0, z0] = taille(M, S, t, plus(TY)); if (s === 0) { return [x0, y0, z0]; }
            // follow the petticoat down, then out along the floor
            let y = y0, l = s * L; const st = .01; let r = Math.hypot(x0, z0);
            while (l > 0 && y > .02) { const y2 = y - st, r2 = Math.max(y > .6 && !o.fall ? r : 0, M.w(t, y2) + plus(y2)); l -= Math.hypot(st, r2 - r); y = y2; r = r2; }
            if (l > 0) { r += l; }
            r += rohre(s, u) * (y > .05 ? 1 : .5);
            return [Math.sin(t) * r, y, Math.cos(t) * r]; };
        const T = new Tuch({ ...o, start }); T.halt = []; for (let j = 0; j < o.nu; j++) { const u = j / (o.zu ? o.nu : o.nu - 1); T.halt.push(taille(M, S, o.winkel(u), plus(TY) + .003 + .0040 * Math.sin(phase(u)))); }
        const RO = new Float32Array(T.n); for (let i = 0; i < o.nv; i++) { for (let j = 0; j < o.nu; j++) { RO[i * o.nu + j] = rohre(i / (o.nv - 1), j / (o.zu ? o.nu : o.nu - 1)); } }
        T.halte = welt => dreh(T, welt);
        T.stoss = (p, q, a, n, welt) => { for (let c = a; c < n; c++) { const e = c * 3, x = p[e], z = p[e + 2], y = p[e + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = lokR(x, y, z, welt) + plus(y);
            const soll = r + RO[c]; if (y > .02 && d < soll && d >= r) { const f = 1 + (soll / d - 1) * .16; p[e] *= f; p[e + 2] *= f; }
            if (d < r) { const f = r / d; p[e] = x * f; p[e + 2] = z * f; // the petticoat turns with her and takes the cloth along a little
                const tx = p[e] - q[e] - welt.om * p[e + 2] * welt.h, tz = p[e + 2] - q[e + 2] + welt.om * p[e] * welt.h; p[e] -= tx * .10; p[e + 2] -= tz * .10; }
            else if (o.aussen) { const g = r + o.aussen(x, z, welt); if (d > g) { const f = 1 + (g / d - 1) * .5; p[e] *= f; p[e + 2] *= f; } }
            boden(p, q, e, .55); } };
        return T;
    };
    const U = S.unten, O = S.oben, lang = (S.taille || 1.105) - .02;
    if (U) { const w = U.weite || 1.22; T.unten = rock({ nu: U.nu || 144, nv: 30, zu: true, r0: .22, weite: Math.PI * w, plus: 0, falten: U.falten || 17, tiefe: U.tiefe === undefined ? .056 : U.tiefe, ruhig: U.ruhig, fall: U.fall, winkel: u => (u - .5) * 2 * Math.PI, laenge: u => { const h = Math.abs(u - .5) * 2; return (U.lang || 1.0) * lang * (U.weg || 1.03) * (1 - (U.vornKurz || 0) * (1 - glatt(.10, .62, h))) + (U.schleppe || 0) * glatt(.45, 1, 1 - h) * 0 + (U.schleppe || 0) * glatt(.40, 1, h); }, biege: .10, dampf: 1.6, luft: U.luft || 1.0,
        aussen: O && O.oeff < 1.5 ? (x, z, w) => { const fx = x * w.c - z * w.s, fz = x * w.s + z * w.c, t = Math.abs(Math.atan2(fx, fz)); return .035 + .5 * (1 - glatt(O.oeff - .04, O.oeff + .28, t)); } : null }); }
    if (O) { const OEFF = O.oeff || .34; T.oben = rock({ nu: O.nu || 176, nv: 40, zu: false, r0: .22, weite: Math.PI * (O.weite || 1.14), plus: O.plus || .038, falten: O.falten || 22, tiefe: O.tiefe === undefined ? .088 : O.tiefe, ruhig: O.ruhig, fall: O.fall, winkel: u => OEFF + u * (2 * Math.PI - 2 * OEFF),
        laenge: u => { const b = 1 - Math.abs(u - .5) * 2; return lang * (O.lang || 1.035) + (O.hinten === undefined ? .10 : O.hinten) * glatt(.04, .4, b) + (O.schleppe === undefined ? .78 : O.schleppe) * glatt(.32, 1, b); }, biege: .14, dampf: 1.4, luft: O.luft || 1.1 }); }
    // sleeves: wide, sheer bells around the arm
    const armel = (seite, name) => {
        const A0 = S.aermel, pkt = k => K[k + seite], s = pkt('s'), e = pkt('e'), w = pkt('w'), ab = A0.ab === undefined ? .42 : A0.ab, unten = ab > 1;
        const nu = 32, nv = 26, von = unten ? e : s, nachP = unten ? w : e, d1 = sub(nachP, von), l1 = len(d1), ax = mul(d1, 1 / l1), a0 = add3(von, mul(ax, l1 * (unten ? ab - 1 : ab))), [n1, n2] = quer(ax), R0 = unten ? .034 : .0455;
        const ring = (r, m) => t => add3(m, add3(mul(n1, Math.cos(t) * r), mul(n2, Math.sin(t) * r)));
        const o = { nu, nv, zu: true, r0: .11, weite: Math.PI * (A0.weite || 1.30), laenge: u => (A0.lang || .56) + (A0.spitz === undefined ? .14 : A0.spitz) * Math.cos(u * 6.283), biege: .08, dampf: 1.8, luft: 2.6, masse: .7,
            start: (v, u, L) => { const t = u * 6.283, q = ring(R0 + .10 * v, a0)(t), z = v * L; return [q[0], q[1] - z * .92, q[2] + z * .02]; } };
        const A = new Tuch(o); A.halt = []; A.ruhe = []; for (let j = 0; j < nu; j++) { const h = sub(ring(R0 + .002 * Math.sin(j * 6.283 / 4), a0)(j / nu * 6.283), a0); A.ruhe.push(h); A.halt.push(add3(a0, h)); }
        A.halte = welt => { const P = welt.arme || K, s = P['s' + seite], e = P['e' + seite], w = P['w' + seite], a = unten ? e : s, b = unten ? w : e, m = add3(a, mul(sub(b, a), unten ? ab - 1 : ab)); for (let j = 0; j < nu; j++) { A.halt[j] = add3(m, A.ruhe[j]); }
            dreh(A, welt); const R = v => [v[0] * welt.c + v[2] * welt.s, v[1], -v[0] * welt.s + v[2] * welt.c]; A.kap = [[...R(s), ...R(e), .050, .042], [...R(e), ...R(w), .042, .029], [...R(w), ...R(add3(w, mul(sub(w, e), .42))), .036, .024]]; };
        A.stoss = (p, q, a, n, welt) => { for (let c = a; c < n; c++) { const k = c * 3;
            for (const g of A.kap) { const dx = g[3] - g[0], dy = g[4] - g[1], dz = g[5] - g[2]; let x = p[k] - g[0], y = p[k + 1] - g[1], z = p[k + 2] - g[2]; const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz)));
                x -= t * dx; y -= t * dy; z -= t * dz; const d = Math.sqrt(x * x + y * y + z * z) + 1e-9, r = g[6] + (g[7] - g[6]) * t; if (d < r) { const f = (r - d) / d; p[k] += x * f - (p[k] - q[k]) * .25; p[k + 1] += y * f - (p[k + 1] - q[k + 1]) * .25; p[k + 2] += z * f - (p[k + 2] - q[k + 2]) * .25; } }
            const x = p[k], z = p[k + 2], y = p[k + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = lokR(x, y, z, welt) + (y > (S.taille || 1.1) ? .012 : (O ? O.plus || .038 : 0) + .055); if (d < r) { const f = r / d; p[k] *= f; p[k + 2] *= f; } boden(p, q, k, .5); } };
        T[name] = A;
    };
    if (S.aermel && S.aermel.tuch) { armel('R', 'armR'); armel('L', 'armL'); }
    // cape or veil: one length of cloth from shoulder to shoulder
    if (S.umhang) { const C0 = S.umhang, nu = 56, nv = 40, B = C0.breit || 1.02, H = C0.hoch || 1.385, o = { nu, nv, zu: false, r0: .55, weite: C0.weite || 1.30, laenge: u => (C0.lang || 1.95) + (C0.rund === undefined ? .55 : C0.rund) * Math.sin(u * Math.PI), biege: .06, dampf: 1.8, luft: C0.luft || 2.2, masse: C0.masse || .7, start: null };
        const rand = u => { const t = Math.PI + (u - .5) * 2 * B * 1.12, b = Math.abs(u - .5) * 2, y = H + .022 * b, r = M.w(t, y) + (C0.plus || .012); return [Math.sin(t) * r, y, Math.cos(t) * r]; }, pl = (O ? O.plus || .038 : 0) + .045;
        o.start = (v, u, L) => { const a = rand(u), t = Math.PI + (u - .5) * 2.1; let l = v * L, y = a[1], r = Math.hypot(a[0], a[2]); while (l > 0 && y > .03) { const y2 = y - .01, r2 = Math.max(r, M.w(t, y2) + (y2 < 1.1 ? pl + .01 : .015)); l -= Math.hypot(.01, r2 - r); y = y2; r = r2; } if (l > 0) { r += l; } r += .03 * Math.min(1, v * 3) * Math.sin(u * 75); return v === 0 ? a : [Math.sin(t) * r, y, Math.cos(t) * r]; };
        const C = T.umhang = new Tuch(o); C.halt = []; C.ruhe = []; for (let j = 0; j < nu; j++) { const u = j / (nu - 1), a = rand(u); a[2] -= .004 * Math.sin(u * 75); C.ruhe.push(a); C.halt.push(a); }
        C.halte = welt => { const m = welt.brust; if (m) { for (let j = 0; j < nu; j++) { const a = C.ruhe[j]; C.halt[j] = [m[0] * a[0] + m[4] * a[1] + m[8] * a[2] + m[12], m[1] * a[0] + m[5] * a[1] + m[9] * a[2] + m[13], m[2] * a[0] + m[6] * a[1] + m[10] * a[2] + m[14]]; } } dreh(C, welt); };
        C.stoss = (p, q, a, n, welt) => { for (let c = a; c < n; c++) { const e = c * 3, x = p[e], z = p[e + 2], y = p[e + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = lokR(x, y, z, welt) + (y > (S.taille || 1.1) ? .013 : pl); if (d < r) { const f = r / d; p[e] *= f; p[e + 2] *= f; p[e] -= (p[e] - q[e]) * .1; p[e + 2] -= (p[e + 2] - q[e + 2]) * .1; } boden(p, q, e, .5); if (p[e + 1] < .03) { p[e + 1] += (.03 - p[e + 1]) * .2; } } };
    }
    return T;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len = a => Math.hypot(...a);
function quer(a) { const h = Math.abs(a[1]) > .9 ? [0, 0, 1] : [0, 1, 0]; let n = [a[1] * h[2] - a[2] * h[1], a[2] * h[0] - a[0] * h[2], a[0] * h[1] - a[1] * h[0]]; n = mul(n, 1 / len(n)); return [n, [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]]]; }

/** hull of the body by height and direction: points (figure frame) -> Float32Array(NY * NA), convex per height so that cloth never falls between the legs */
export function leibHuelle(punkte, ausser) {
    const S = Array.from({ length: NY }, () => []), h = YMAX / (NY - 1); for (let i = 0; i < punkte.length; i += 3) { if (ausser && ausser(i / 3)) { continue; } const k = Math.round(punkte[i + 1] / h); for (let d = -1; d <= 1; d++) { if (k + d >= 0 && k + d < NY && Math.abs(punkte[i + 1] - (k + d) * h) < h * .75) { S[k + d].push([punkte[i], punkte[i + 2]]); } } }
    const T = new Float32Array(NY * NA), kreuz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); let letzt = null;
    for (let i = 0; i < NY; i++) { const P = S[i].sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (P.length < 6) { if (letzt !== null) { T.copyWithin(i * NA, letzt * NA, (letzt + 1) * NA); } continue; } const l = [], u = []; for (const p of P) { while (l.length > 1 && kreuz(l[l.length - 2], l[l.length - 1], p) <= 0) { l.pop(); } l.push(p); } for (const p of P.reverse()) { while (u.length > 1 && kreuz(u[u.length - 2], u[u.length - 1], p) <= 0) { u.pop(); } u.push(p); } const H = l.slice(0, -1).concat(u.slice(0, -1));
        for (let j = 0; j < NA; j++) { const [dx, dz] = Mass.richtung(j / NA * 4); let r = 0; for (let k = 0; k < H.length; k++) { const a = H[k], b = H[(k + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], n = dx * ez - dz * ex; if (Math.abs(n) < 1e-9) { continue; } const t = (a[0] * ez - a[1] * ex) / n, s = (a[0] * dz - a[1] * dx) / n; if (t > 0 && s >= -1e-6 && s <= 1.000001) { r = Math.max(r, t); } } T[i * NA + j] = r; } if (letzt === null) { for (let k = 0; k < i; k++) { T.copyWithin(k * NA, i * NA, (i + 1) * NA); } } letzt = i; }
    return T;
}

/* soft moving air */
export function machWind() { let st = .5; return { staerke: x => { st = x; }, wind: (x, y, z, t, o) => { const a = Math.sin(t * .53 + x * 1.7 + z * .9) + .6 * Math.sin(t * 1.13 - z * 2.3 + y * 1.4), b = Math.sin(t * .71 + z * 1.9 - x * 1.1) + .5 * Math.sin(t * 1.37 + y * 2.0); const h = .35 + Math.min(1.2, y) * .8; o[0] = (.55 + .55 * a) * st * h; o[1] = .16 * b * st; o[2] = (-.22 + .45 * b) * st * h; } }; }
