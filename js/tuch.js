/* tuch.js - cloth: position based dynamics with small steps, on grids. No drawing, no three.js, so it can run in a worker as well.
   A grid has nv rows (row 0 = pinned edge) and nu columns; particle k = i * nu + j. World frame, metres, y up.
   Rest shape = flat piece cut like a circle skirt: radius r0 + s * laenge(column), angle weite * column. */

import { Kern } from './tuchkern.js';
let einKern = null;                                         // one piece of memory for every dress that follows
const G4 = 4;                                              // spare columns at both ends of a row

export class Tuch {
    /* The points lie in rows with spare columns at both ends, x, y and z in fields of their own: so four neighbours can be computed at once
       (tuchkern.js). nu has to be a multiple of 8. Point (i, j) = i * S + 4 + j. */
    constructor(o, K) {
        Object.assign(this, { steif: 1, biege: .02, masse: 1, reib: .5, luft: 1.4 }, o); this.K = K;
        const { nu, nv, zu } = o, S = this.S = nu + 2 * G4, n = this.n = S * nv, F = () => K.feld(n);
        this.x = F(); this.y = F(); this.z = F(); this.qx = F(); this.qy = F(); this.qz = F(); this.vx = F(); this.vy = F(); this.vz = F();
        this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.nz = new Float32Array(n); this.wx = new Float32Array(n); this.wy = new Float32Array(n); this.wz = new Float32Array(n); this.takt = 0;
        const teil = this.weite / (zu ? nu : nu - 1), L = []; for (let j = 0; j < nu; j++) { L[j] = o.laenge(j / (zu ? nu : nu - 1)); }
        this.L = L;
        const r = (i, j) => o.r0 + i / (nv - 1) * L[j], rest = (i, j, i2, j2) => { const d = j2 - j, a = r(i, (j + nu) % nu), b = r(i2, (j2 + nu) % nu); return Math.sqrt(Math.max(1e-9, a * a + b * b - 2 * a * b * Math.cos(d * teil))); };
        // the program of one sweep, rows from the pinned edge downwards (gravity is handed on within one sweep): kind, first and second row, rest lengths, number, stiffness, share of the first point
        const P = this.P = [], dazu = (art, i, i2, j0, R, k) => { const f = K.feld(R.length); f.set(R); P.push({ art, a: i * S + G4 + j0, b: i2 * S + G4 + j0, r: f, n: R.length, k, w: i2 !== i && i === 0 ? 0 : .5, weich: k > .8 ? 1 : 0, i, i2, rand: j0 > 0 }); };
        const reihe = (m, f) => Array.from({ length: m }, (_, j) => f(j));
        for (let i = 1; i < nv; i++) {
            dazu(0, i - 1, i, 0, reihe(nu, j => rest(i - 1, j, i, j)), 1);
            for (const s of [0, 1]) { dazu(1, i, i, s, reihe(nu / 2, j => rest(i, 2 * j + s, i, 2 * j + s + 1)), .9); }
            { const s = i & 1 ? 0 : 1; dazu(2, i - 1, i, s, reihe(nu, j => rest(i - 1, j + s, i, (j ^ 1) + s)), .35); }
            if (i > 1) { dazu(0, i - 2, i, 0, reihe(nu, j => rest(i - 2, j, i, j)), this.biege); }
            if (!(i & 1)) { for (const s of [0, 2]) { dazu(3, i, i, s, reihe(nu / 2, j => { const c = (j >> 1) * 4 + (j & 1) + s; return rest(i, c, i, c + 2); }), this.biege); } }
        }
        for (let i = 0; i < nv; i++) { for (let j = 0; j < nu; j++) { const p = o.start(i / (nv - 1), j / (zu ? nu : nu - 1), L[j]), k = i * S + G4 + j; this.x[k] = p[0]; this.y[k] = p[1]; this.z[k] = p[2]; } }
        this.qx.set(this.x); this.qy.set(this.y); this.qz.set(this.z);
    }
    dreheAlles(c, s) { const { x, z, qx, qz } = this; for (let k = 0; k < this.n; k++) { const a = x[k], b = z[k]; x[k] = a * c + b * s; z[k] = b * c - a * s; } qx.set(x); qz.set(z); }
    /* closed cloth: the spare columns show the other end. Open cloth: they lie where no thread pulls */
    normalen() {
        const { nu, nv, zu, S, x, y, z, nx, ny, nz } = this;
        for (let i = 0; i < nv; i++) { const a = i * S + G4, o = i ? -S : 0, u = i < nv - 1 ? S : 0; if (zu) { for (const f of [x, y, z]) { f[a - 1] = f[a + nu - 1]; f[a + nu] = f[a]; } }
            for (let j = 0; j < nu; j++) { const k = a + j, l = zu || j ? k - 1 : k, r = zu || j < nu - 1 ? k + 1 : k;
                const ax = x[r] - x[l], ay = y[r] - y[l], az = z[r] - z[l], bx = x[k + u] - x[k + o], by = y[k + u] - y[k + o], bz = z[k + u] - z[k + o], X = by * az - bz * ay, Y = bz * ax - bx * az, Z = bx * ay - by * ax, m = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) + 1e-9); nx[k] = X * m; ny[k] = Y * m; nz[k] = Z * m; } }
    }
    /* takes out zigzag from particle to particle and leaves real folds alone (fourth difference, both directions) */
    glaette(c) {
        const { nu, nv, zu, S, y } = this, g = c / 16, ty = this._ty || (this._ty = new Float32Array(this.n)), t = this._t || (this._t = new Float32Array(this.n)); ty.set(y);
        for (const f of [this.x, this.y, this.z]) { t.set(f); if (zu) { for (let i = 0; i < nv; i++) { const a = i * S + G4; t[a - 2] = f[a + nu - 2]; t[a - 1] = f[a + nu - 1]; t[a + nu] = f[a]; t[a + nu + 1] = f[a + 1]; } }
            for (let i = 1; i < nv; i++) { const a = i * S + G4, mitte = i > 1 && i < nv - 2, ende = i === nv - 1, j0 = zu ? 0 : 2, j1 = zu ? nu : nu - 2;
                for (let j = 0; j < nu; j++) { const k = a + j, m = t[k]; let l = 0; if (j >= j0 && j < j1) { l = t[k - 2] - 4 * t[k - 1] + 6 * m - 4 * t[k + 1] + t[k + 2]; }
                    if (mitte) { l += t[k - 2 * S] - 4 * t[k - S] + 6 * m - 4 * t[k + S] + t[k + 2 * S]; } else if (ende) { l += 5 * (m - 2 * t[k - S] + t[k - 2 * S]); } f[k] = m - l * g;
                    // cloth that lies on the floor spreads calmly
                    const h = ty[k]; if (h < .07 && !ende && (zu || (j && j < nu - 1))) { f[k] += .30 * (1 - h / .07) * ((t[k - 1] + t[k + 1] + t[k - S] + t[k + S]) * .25 - m); } } } }
    }
    /* welt: { t, wind(x, y, z, t, out), finger: { x, y, z, vx, vy, vz, r } | null } */
    schritt(dt, teile, welt) {
        const { x, y, z, qx, qy, qz, vx, vy, vz, nx, ny, nz, wx, wy, wz, n, nu, nv, zu, S, K, P } = this, h = dt / teile, g = -9.81 * h, wo = this._wo || (this._wo = [0, 0, 0]), first = S;
        const ruhe = welt.ruhe || 0; this.glaette(.42 * (1 - .92 * ruhe)); this.halte(welt);
        this.normalen();
        // air: only the part along the normal pushes. The wind changes slowly, so every row asks for it at every fourth step only
        const f = welt.finger, L = Math.min(.5, this.luft * dt / this.masse), T4 = this.takt++;
        for (let i = 1; i < nv; i++) { const a = i * S + G4; if (T4 < 1 || ((i + T4) & 3) === 0) { for (let k = a; k < a + nu; k++) { welt.wind(x[k], y[k], z[k], welt.t, wo); wx[k] = wo[0]; wy[k] = wo[1]; wz[k] = wo[2]; } }
            for (let k = a; k < a + nu; k++) { let u = wx[k], v = wy[k], w = wz[k];
                if (f) { const dx = x[k] - f.x, dy = y[k] - f.y, dz = z[k] - f.z, s = Math.exp(-(dx * dx + dy * dy + dz * dz) / (f.r * f.r)); u += f.vx * s; v += f.vy * s; w += f.vz * s; }
                const s = ((u - vx[k]) * nx[k] + (v - vy[k]) * ny[k] + (w - vz[k]) * nz[k]) * L; vx[k] += nx[k] * s; vy[k] += ny[k] * s; vz[k] += nz[k] * s; } }
        const dampf = Math.exp(-((this.dampf || .8) + 7 * ruhe * ruhe) * h), still = .020 * ruhe * ruhe, vmax = 6 * (1 - ruhe) * (1 - ruhe) + .16;
        for (let s = 0; s < teile; s++) {
            K.schwung(this, first, n - first, dampf, g, h);
            for (let e = 0; e < P.length; e++) { const o = P[e];
                if (o.rand) { const a = o.i * S + G4, b = o.i2 * S + G4, m = o.art === 3 ? 2 : 1;
                    if (zu) { for (let q = 0; q < m; q++) { x[a + nu + q] = x[a + q]; y[a + nu + q] = y[a + q]; z[a + nu + q] = z[a + q]; if (a !== b) { x[b + nu + q] = x[b + q]; y[b + nu + q] = y[b + q]; z[b + nu + q] = z[b + q]; } } }
                    else { const R = o.r, l = o.n; for (let q = 0; q < m; q++) { const i1 = b + nu - m + q, i2 = a + nu + q; x[i2] = x[i1] + R[l - m + q]; y[i2] = y[i1]; z[i2] = z[i1]; if (a !== b) { x[b + nu] = x[a + nu - 1] + R[l - 2]; y[b + nu] = y[a + nu - 1]; z[b + nu] = z[a + nu - 1]; } } } }
                K.zieh[o.art](this, o.a, o.b, o.r, o.n, o.k, o.w, o.weich);
                if (o.rand && zu) { const a = o.i * S + G4, b = o.i2 * S + G4, m = o.art === 3 ? 2 : 1; for (let q = 0; q < m; q++) { x[a + q] = x[a + nu + q]; y[a + q] = y[a + nu + q]; z[a + q] = z[a + nu + q]; if (a !== b) { x[b + q] = x[b + nu + q]; y[b + q] = y[b + nu + q]; z[b + q] = z[b + nu + q]; } } } }
            this.stoss(this, welt, h, s);
            K.tempo(this, first, n - first, h, still * still, vmax, ruhe > .5 ? 1 : 0);
        }
    }
}

/* smooth step by step table: radius of the stiff petticoat by height */
function tabelle(P) { return y => { if (y <= P[0][0]) { return P[0][1]; } for (let k = 1; k < P.length; k++) { if (y <= P[k][0]) { let s = (y - P[k - 1][0]) / (P[k][0] - P[k - 1][0]); s = s * s * (3 - 2 * s) * .35 + s * .65; return P[k - 1][1] + (P[k][1] - P[k - 1][1]) * s; } } return P[P.length - 1][1]; }; }

const BO = .006;                                           // floor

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
    /** the same table with a distance by height added */
    mit(plus) { const t = new Float32Array(this.t); for (let i = 0; i < NY; i++) { const p = plus(i / (NY - 1) * YMAX); for (let j = 0; j <= NA; j++) { t[i * (NA + 1) + j] += p; } } return t; }
}
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/** waist line by angle (0 = front) */
export function taille(M, S, t, plus = 0) { const c = Math.cos(t), y = (S.taille || 1.105) - (S.spitz === undefined ? .05 : S.spitz) * Math.pow(Math.max(0, c), 6) + (S.taillenHinten || 0) * Math.max(0, -c), r = M.w(t, y) + plus; return [r * Math.sin(t), y, r * Math.cos(t)]; }

/* o: { leib, arme: { sR, eR, wR, sL, eL, wL }, S: the cut (see schnitte.js) } */
export function baueTuecher(o) {
    const S = o.S, M = new Mass(o.leib, S.reif, S), T = {}, K = o.arme, KE = (o.kern || (einKern = einKern || new Kern())).leer(); T._mass = M; T._kern = KE;
    const wrap = t => Math.atan2(Math.sin(t), Math.cos(t));
    const dreh = (T, welt) => { const c = welt.c, s = welt.s; for (let j = 0; j < T.nu; j++) { const a = T.halt[j], e = G4 + j; T.qx[e] = T.x[e] = a[0] * c + a[2] * s; T.qy[e] = T.y[e] = a[1]; T.qz[e] = T.z[e] = -a[0] * s + a[2] * c; } };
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
        const T = new Tuch({ ...o, start }, KE); T.halt = []; for (let j = 0; j < o.nu; j++) { const u = j / (o.zu ? o.nu : o.nu - 1); T.halt.push(taille(M, S, o.winkel(u), plus(TY) + .003 + .0040 * Math.sin(phase(u)))); }
        const nu = o.nu, SR = T.S, RO = new Float32Array(T.n); for (let i = 0; i < o.nv; i++) { for (let j = 0; j < nu; j++) { RO[i * SR + G4 + j] = rohre(i / (o.nv - 1), j / (o.zu ? nu : nu - 1)); } }
        T.halte = welt => dreh(T, welt); const TA = M.mit(plus), HY = (NY - 1) / YMAX, AS = o.aussen;
        // what lies underneath is looked up at every second small step, the points hardly move in between: RN = radius there, RA = how far out it may go
        const RN = new Float32Array(T.n), RA = new Float32Array(T.n);
        const schau = (t, C, Q, welt) => { const { x: X, y: Y, z: Z } = t; for (let i = 1; i < o.nv; i++) { for (let e = i * SR + G4, E = e + nu; e < E; e++) { const x = X[e], z = Z[e], y = Y[e], bx = x * C - z * Q, bz = x * Q + z * C, k = bx / (Math.abs(bx) + Math.abs(bz) + 1e-9), w = (bz >= 0 ? (bx >= 0 ? k : 4 + k) : 2 - k) * (NA / 4), j = Math.min(NA - 1, w | 0), g = w - j, H = y <= 0 ? 0 : y * HY < NY - 1.001 ? y * HY : NY - 1.001, ii = H | 0, f = H - ii, a = ii * (NA + 1) + j, b = a + NA + 1;
            RN[e] = (TA[a] * (1 - g) + TA[a + 1] * g) * (1 - f) + (TA[b] * (1 - g) + TA[b + 1] * g) * f; if (AS) { RA[e] = RN[e] + AS(x, z, welt); } } } };
        T.stoss = (t, welt, h, s) => { const { x: X, y: Y, z: Z, qx, qz } = t, om = welt.om * h; if (!(s & 1)) { schau(t, welt.c, welt.s, welt); }
            for (let i = 1; i < o.nv; i++) { for (let e = i * SR + G4, E = e + nu; e < E; e++) { let x = X[e], z = Z[e]; const d2 = x * x + z * z, r = RN[e];
                if (d2 < r * r) { const f = r / (Math.sqrt(d2) + 1e-9); x *= f; z *= f; // the petticoat turns with her and takes the cloth along a little
                    const tx = x - qx[e] - om * z, tz = z - qz[e] + om * x; X[e] = x - tx * .10; Z[e] = z - tz * .10; }
                else { const soll = r + RO[e]; if (Y[e] > .02 && d2 < soll * soll) { const f = 1 + (soll / (Math.sqrt(d2) + 1e-9) - 1) * .16; X[e] = x * f; Z[e] = z * f; }
                    if (AS && d2 > RA[e] * RA[e]) { const f = 1 + (RA[e] / (Math.sqrt(d2) + 1e-9) - 1) * .5; X[e] *= f; Z[e] *= f; } }
                if (Y[e] < BO) { Y[e] = BO; X[e] += (qx[e] - X[e]) * .55; Z[e] += (qz[e] - Z[e]) * .55; } } } };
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
        const A = new Tuch(o, KE); A.halt = []; A.ruhe = []; for (let j = 0; j < nu; j++) { const h = sub(ring(R0 + .002 * Math.sin(j * 6.283 / 4), a0)(j / nu * 6.283), a0); A.ruhe.push(h); A.halt.push(add3(a0, h)); }
        A.halte = welt => { const P = welt.arme || K, s = P['s' + seite], e = P['e' + seite], w = P['w' + seite], a = unten ? e : s, b = unten ? w : e, m = add3(a, mul(sub(b, a), unten ? ab - 1 : ab)); for (let j = 0; j < nu; j++) { A.halt[j] = add3(m, A.ruhe[j]); }
            dreh(A, welt); const R = v => [v[0] * welt.c + v[2] * welt.s, v[1], -v[0] * welt.s + v[2] * welt.c]; A.kap = [[...R(s), ...R(e), .050, .042], [...R(e), ...R(w), .042, .029], [...R(w), ...R(add3(w, mul(sub(w, e), .42))), .036, .024]]; };
        A.stoss = (t, welt) => { const { x: X, y: Y, z: Z, qx, qy, qz } = t; for (let i = 1; i < nv; i++) { for (let k = i * t.S + G4, E = k + nu; k < E; k++) {
            for (const g of A.kap) { const dx = g[3] - g[0], dy = g[4] - g[1], dz = g[5] - g[2]; let x = X[k] - g[0], y = Y[k] - g[1], z = Z[k] - g[2]; const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz)));
                x -= t * dx; y -= t * dy; z -= t * dz; const d = Math.sqrt(x * x + y * y + z * z) + 1e-9, r = g[6] + (g[7] - g[6]) * t; if (d < r) { const f = (r - d) / d; X[k] += x * f - (X[k] - qx[k]) * .25; Y[k] += y * f - (Y[k] - qy[k]) * .25; Z[k] += z * f - (Z[k] - qz[k]) * .25; } }
            const x = X[k], z = Z[k], y = Y[k], d = Math.sqrt(x * x + z * z) + 1e-9, r = lokR(x, y, z, welt) + (y > (S.taille || 1.1) ? .012 : (O ? O.plus || .038 : 0) + .055); if (d < r) { const f = r / d; X[k] *= f; Z[k] *= f; } if (Y[k] < BO) { Y[k] = BO; X[k] += (qx[k] - X[k]) * .5; Z[k] += (qz[k] - Z[k]) * .5; } } } };
        T[name] = A;
    };
    if (S.aermel && S.aermel.tuch) { armel('R', 'armR'); armel('L', 'armL'); }
    // cape or veil: one length of cloth from shoulder to shoulder
    if (S.umhang) { const C0 = S.umhang, nu = 56, nv = 40, B = C0.breit || 1.02, H = C0.hoch || 1.385, o = { nu, nv, zu: false, r0: .55, weite: C0.weite || 1.30, laenge: u => (C0.lang || 1.95) + (C0.rund === undefined ? .55 : C0.rund) * Math.sin(u * Math.PI), biege: .06, dampf: 1.8, luft: C0.luft || 2.2, masse: C0.masse || .7, start: null };
        const rand = u => { const t = Math.PI + (u - .5) * 2 * B * 1.12, b = Math.abs(u - .5) * 2, y = H + .022 * b, r = M.w(t, y) + (C0.plus || .012); return [Math.sin(t) * r, y, Math.cos(t) * r]; }, pl = (O ? O.plus || .038 : 0) + .045;
        o.start = (v, u, L) => { const a = rand(u), t = Math.PI + (u - .5) * 2.1; let l = v * L, y = a[1], r = Math.hypot(a[0], a[2]); while (l > 0 && y > .03) { const y2 = y - .01, r2 = Math.max(r, M.w(t, y2) + (y2 < 1.1 ? pl + .01 : .015)); l -= Math.hypot(.01, r2 - r); y = y2; r = r2; } if (l > 0) { r += l; } r += .03 * Math.min(1, v * 3) * Math.sin(u * 75); return v === 0 ? a : [Math.sin(t) * r, y, Math.cos(t) * r]; };
        const C = T.umhang = new Tuch(o, KE); C.halt = []; C.ruhe = []; for (let j = 0; j < nu; j++) { const u = j / (nu - 1), a = rand(u); a[2] -= .004 * Math.sin(u * 75); C.ruhe.push(a); C.halt.push(a); }
        C.halte = welt => { const m = welt.brust; if (m) { for (let j = 0; j < nu; j++) { const a = C.ruhe[j]; C.halt[j] = [m[0] * a[0] + m[4] * a[1] + m[8] * a[2] + m[12], m[1] * a[0] + m[5] * a[1] + m[9] * a[2] + m[13], m[2] * a[0] + m[6] * a[1] + m[10] * a[2] + m[14]]; } } dreh(C, welt); };
        C.stoss = (t, welt) => { const { x: X, y: Y, z: Z, qx, qz } = t; for (let i = 1; i < nv; i++) { for (let e = i * t.S + G4, E = e + nu; e < E; e++) { const x = X[e], z = Z[e], y = Y[e], d = Math.sqrt(x * x + z * z) + 1e-9, r = lokR(x, y, z, welt) + (y > (S.taille || 1.1) ? .013 : pl); if (d < r) { const f = r / d; X[e] *= f; Z[e] *= f; X[e] -= (X[e] - qx[e]) * .1; Z[e] -= (Z[e] - qz[e]) * .1; }
            if (Y[e] < BO) { Y[e] = BO; X[e] += (qx[e] - X[e]) * .5; Z[e] += (qz[e] - Z[e]) * .5; } if (Y[e] < .03) { Y[e] += (.03 - Y[e]) * .2; } } } };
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
