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
        this.glaette(.42); this.halte(welt);
        this.normalen();
        // air: only the part along the normal pushes
        const f = welt.finger, L = this.luft * dt / this.masse;
        for (let c = nu; c < n; c++) {
            const e = c * 3; welt.wind(p[e], p[e + 1], p[e + 2], welt.t, wo);
            if (f) { const dx = p[e] - f.x, dy = p[e + 1] - f.y, dz = p[e + 2] - f.z, s = Math.exp(-(dx * dx + dy * dy + dz * dz) / (f.r * f.r)); wo[0] += f.vx * s; wo[1] += f.vy * s; wo[2] += f.vz * s; }
            const s = ((wo[0] - v[e]) * nor[e] + (wo[1] - v[e + 1]) * nor[e + 1] + (wo[2] - v[e + 2]) * nor[e + 2]) * Math.min(.5, L);
            v[e] += nor[e] * s; v[e + 1] += nor[e + 1] * s; v[e + 2] += nor[e + 2] * s;
        }
        const dampf = Math.exp(-(this.dampf || .8) * h);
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
            for (let e = nu * 3; e < n * 3; e += 3) { vm = v[e] * v[e] + v[e + 1] * v[e + 1] + v[e + 2] * v[e + 2]; if (vm > 36) { vm = 6 / Math.sqrt(vm); v[e] *= vm; v[e + 1] *= vm; v[e + 2] *= vm; } }
        }
    }
}

/* smooth step by step table: radius of the stiff petticoat by height */
function tabelle(ys, rs) { const N = 256, t = new Float32Array(N + 1), y1 = ys[ys.length - 1];
    for (let i = 0; i <= N; i++) { const y = i / N * y1; let k = 0; while (k < ys.length - 2 && y > ys[k + 1]) { k++; } let s = (y - ys[k]) / (ys[k + 1] - ys[k]); s = Math.min(1, Math.max(0, s)); s = s * s * (3 - 2 * s) * .35 + s * .65; t[i] = rs[k] + (rs[k + 1] - rs[k]) * s; }
    return y => { const f = Math.min(1, Math.max(0, y / y1)) * N, i = Math.min(N - 1, f | 0); return t[i] + (t[i + 1] - t[i]) * (f - i); }; }
export const reifrock = tabelle([0, .25, .5, .7, .85, .95, 1.03, 1.10, 1.2], [.405, .372, .312, .250, .197, .162, .134, .112, .100]);

const BO = .006;                                           // floor
function boden(p, q, e, reib) { if (p[e + 1] < BO) { p[e + 1] = BO; p[e] += (q[e] - p[e]) * reib; p[e + 2] += (q[e + 2] - p[e + 2]) * reib; } }

/* waist line of the bodice by angle (0 = front): a point in front goes down */
export function taille(t, plus = 0) { const c = Math.cos(t), s = Math.sin(t), v = Math.pow(Math.max(0, c), 6); return [(.107 + plus) * s, 1.092 - .050 * v, (c > 0 ? .077 + plus + .004 * v : .073 + plus) * c - .008]; }

export function baueTuecher(K) {
    // K = arm points of the figure: { sR, eR, wR, sL, eL, wL }
    const OEFF = .34, wrap = t => Math.atan2(Math.sin(t), Math.cos(t));
    const dreh = (T, welt) => { const c = welt.c, s = welt.s; for (let j = 0; j < T.nu; j++) { const a = T.halt[j], e = j * 3; T.p[e] = a[0] * c + a[2] * s; T.p[e + 1] = a[1]; T.p[e + 2] = -a[0] * s + a[2] * c; T.q[e] = T.p[e]; T.q[e + 1] = T.p[e + 1]; T.q[e + 2] = T.p[e + 2]; } };
    const rock = o => {
        // organ pipe folds: every column knows whether it is ridge or valley, growing towards the hem
        const phase = u => u * o.falten * 6.283 + 1.5 * Math.sin(u * 19 + 1) + .8 * Math.sin(u * 47), rohre = (s, u) => { const w = .5 + .5 * Math.sin(phase(u)), h = .72 + .28 * Math.sin(u * 33 + 2); return o.tiefe * h * Math.pow(Math.min(1, s * 1.05), .75) * w * w * (3 - 2 * w); };
        const start = (s, u, L) => { const t = o.winkel(u), [x0, y0, z0] = taille(t, o.plus); if (s === 0) { return [x0, y0, z0]; }
            // follow the petticoat down, then out along the floor
            let y = y0, w = reifrock(y0) + o.plus, l = s * L; const st = .01; let r = Math.hypot(x0, z0);
            while (l > 0 && y > .02) { const y2 = y - st, r2 = Math.max(r, reifrock(y2) + o.plus); l -= Math.hypot(st, r2 - r); y = y2; r = r2; }
            if (l > 0) { r += l; }
            r += rohre(s, u) * (y > .05 ? 1 : .5);
            return [Math.sin(t) * r, y, Math.cos(t) * r]; };
        const T = new Tuch({ ...o, start }); T.halt = []; for (let j = 0; j < o.nu; j++) { const u = j / (o.zu ? o.nu : o.nu - 1); T.halt.push(taille(o.winkel(u), o.plus + .0045 * Math.sin(phase(u)))); }
        const RO = new Float32Array(T.n); for (let i = 0; i < o.nv; i++) { for (let j = 0; j < o.nu; j++) { RO[i * o.nu + j] = rohre(i / (o.nv - 1), j / (o.zu ? o.nu : o.nu - 1)); } }
        T.halte = welt => dreh(T, welt);
        T.stoss = (p, q, a, n, welt) => { const pl = o.plus; for (let c = a; c < n; c++) { const e = c * 3, x = p[e], z = p[e + 2], y = p[e + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = reifrock(y) + pl;
            const soll = r + RO[c]; if (y > .02 && d < soll && d >= r) { const f = 1 + (soll / d - 1) * .16; p[e] *= f; p[e + 2] *= f; }
            if (d < r) { const f = r / d; p[e] = x * f; p[e + 2] = z * f; // the petticoat turns with her and takes the cloth along a little
                const tx = p[e] - q[e] - welt.om * p[e + 2] * welt.h, tz = p[e + 2] - q[e + 2] + welt.om * p[e] * welt.h; p[e] -= tx * .10; p[e + 2] -= tz * .10; }
            else if (o.aussen) { const g = r + o.aussen(x, z, welt); if (d > g) { const f = 1 + (g / d - 1) * .5; p[e] *= f; p[e + 2] *= f; } }
            boden(p, q, e, .55); } };
        return T;
    };
    const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const T = {};
    T.unten = rock({ nu: 144, nv: 30, zu: true, r0: .22, weite: Math.PI * 1.22, plus: 0, falten: 17, tiefe: .056, winkel: u => (u - .5) * 2 * Math.PI, laenge: () => 1.012, biege: .10, dampf: 1.6, luft: 1.0,
        aussen: (x, z, w) => { const fx = x * w.c - z * w.s, fz = x * w.s + z * w.c, t = Math.abs(Math.atan2(fx, fz)); return .035 + .5 * (1 - glatt(.3, .62, t)); } });
    T.oben = rock({ nu: 176, nv: 40, zu: false, r0: .22, weite: Math.PI * 1.14, plus: .038, falten: 22, tiefe: .088, winkel: u => OEFF + u * (2 * Math.PI - 2 * OEFF),
        laenge: u => { const b = 1 - Math.abs(u - .5) * 2; return 1.022 + .10 * glatt(.04, .4, b) + .78 * glatt(.32, 1, b); }, biege: .14, dampf: 1.4, luft: 1.1 });
    // sleeves: wide, sheer bells from above the elbow
    const armel = (s, e, w, name) => {
        const nu = 32, nv = 26, d1 = sub(e, s), l1 = len(d1), ax = mul(d1, 1 / l1), a0 = add3(s, mul(ax, l1 * .42)), [n1, n2] = quer(ax);
        const ring = (r, m) => t => add3(m, add3(mul(n1, Math.cos(t) * r), mul(n2, Math.sin(t) * r)));
        const o = { nu, nv, zu: true, r0: .11, weite: Math.PI * 1.30, laenge: u => .56 + .14 * Math.cos(u * 6.283), biege: .08, dampf: 1.8, luft: 2.6, masse: .7,
            start: (v, u, L) => { const t = u * 6.283, q = ring(.040 + .10 * v, a0)(t), z = v * L; return [q[0], q[1] - z * .92, q[2] + z * .02]; } };
        const A = new Tuch(o); A.halt = []; for (let j = 0; j < nu; j++) { A.halt.push(ring(.0395 + .002 * Math.sin(j * 6.283 / 4), a0)(j / nu * 6.283)); }
        A.halte = welt => { dreh(A, welt); const R = v => [v[0] * welt.c + v[2] * welt.s, v[1], -v[0] * welt.s + v[2] * welt.c]; A.kap = [[...R(s), ...R(e), .043, .036], [...R(e), ...R(w), .036, .024], [...R(w), ...R(add3(w, mul(sub(w, e), .42))), .032, .022]]; };
        A.stoss = (p, q, a, n) => { for (let c = a; c < n; c++) { const k = c * 3;
            for (const g of A.kap) { const dx = g[3] - g[0], dy = g[4] - g[1], dz = g[5] - g[2]; let x = p[k] - g[0], y = p[k + 1] - g[1], z = p[k + 2] - g[2]; const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz)));
                x -= t * dx; y -= t * dy; z -= t * dz; const d = Math.sqrt(x * x + y * y + z * z) + 1e-9, r = g[6] + (g[7] - g[6]) * t; if (d < r) { const f = (r - d) / d; p[k] += x * f - (p[k] - q[k]) * .25; p[k + 1] += y * f - (p[k + 1] - q[k + 1]) * .25; p[k + 2] += z * f - (p[k + 2] - q[k + 2]) * .25; } }
            const x = p[k], z = p[k + 2], y = p[k + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = y > 1.1 ? .135 : reifrock(y) + .10; if (d < r) { const f = r / d; p[k] *= f; p[k + 2] *= f; } boden(p, q, k, .5); } };
        T[name] = A;
    };
    armel(K.sR, K.eR, K.wR, 'armR'); armel(K.sL, K.eL, K.wL, 'armL');
    // cape: one sheer length from shoulder to shoulder, longer than the train
    { const nu = 56, nv = 40, B = 1.02, o = { nu, nv, zu: false, r0: .55, weite: 1.30, laenge: u => 1.95 + .55 * Math.sin(u * Math.PI), biege: .06, dampf: 1.8, luft: 2.2, masse: .7, start: null };
        const rand = u => { const t = Math.PI + (u - .5) * 2 * B * 1.12, b = Math.abs(u - .5) * 2; return [Math.sin(t) * (.166 - .012 * b), 1.372 + .030 * b, Math.cos(t) * (.118 - .004 * b) - .012]; };
        o.start = (v, u, L) => { const a = rand(u), t = Math.PI + (u - .5) * 2.1; let l = v * L, y = a[1], r = Math.hypot(a[0], a[2]); while (l > 0 && y > .03) { const y2 = y - .01, r2 = Math.max(r, y2 < 1.1 ? reifrock(y2) + .10 : r); l -= Math.hypot(.01, r2 - r); y = y2; r = r2; } if (l > 0) { r += l; } r += .03 * Math.min(1, v * 3) * Math.sin(u * 75); return v === 0 ? a : [Math.sin(t) * r, y, Math.cos(t) * r]; };
        const C = T.umhang = new Tuch(o); C.halt = []; for (let j = 0; j < nu; j++) { const u = j / (nu - 1), a = rand(u); a[2] -= .004 * Math.sin(u * 75); C.halt.push(a); }
        C.halte = welt => dreh(C, welt);
        C.stoss = (p, q, a, n, welt) => { for (let c = a; c < n; c++) { const e = c * 3, x = p[e], z = p[e + 2], y = p[e + 1], d = Math.sqrt(x * x + z * z) + 1e-9, r = y > 1.12 ? (y > 1.3 ? .10 : .13) : reifrock(y) + .085; if (d < r) { const f = r / d; p[e] *= f; p[e + 2] *= f; p[e] -= (p[e] - q[e]) * .1; p[e + 2] -= (p[e + 2] - q[e + 2]) * .1; } boden(p, q, e, .5); if (p[e + 1] < .03) { p[e + 1] += (.03 - p[e + 1]) * .2; } } };
    }
    return T;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len = a => Math.hypot(...a);
function quer(a) { const h = Math.abs(a[1]) > .9 ? [0, 0, 1] : [0, 1, 0]; let n = [a[1] * h[2] - a[2] * h[1], a[2] * h[0] - a[0] * h[2], a[0] * h[1] - a[1] * h[0]]; n = mul(n, 1 / len(n)); return [n, [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]]]; }

export const ARME = { sR: [-.148, 1.418, -.012], eR: [-.262, 1.190, .050], wR: [-.222, 1.335, .232], sL: [.148, 1.418, -.012], eL: [.262, 1.196, -.030], wL: [.372, 1.052, .118] };

/* soft moving air */
export function machWind() { let st = .5; return { staerke: x => { st = x; }, wind: (x, y, z, t, o) => { const a = Math.sin(t * .53 + x * 1.7 + z * .9) + .6 * Math.sin(t * 1.13 - z * 2.3 + y * 1.4), b = Math.sin(t * .71 + z * 1.9 - x * 1.1) + .5 * Math.sin(t * 1.37 + y * 2.0); const h = .35 + Math.min(1.2, y) * .8; o[0] = (.55 + .55 * a) * st * h; o[1] = .16 * b * st; o[2] = (-.22 + .45 * b) * st * h; } }; }
