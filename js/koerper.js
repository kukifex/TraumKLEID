/* koerper.js - the figure: reads the points, refines the surface (Catmull-Clark), builds skin, garment shell, eyes and lashes on a small skeleton.
   Everything is made in the pose of the figure (= bind pose), so the skeleton only adds small movements. Metres, y up, she looks along +z. */
import * as THREE from '../lib/three.module.js';

async function lies(url) {
    const a = await fetch(url); if (!a.ok) { throw new Error(url + ' ' + a.status); }
    const b = await a.arrayBuffer(), n = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), T = { u2: Uint16Array, i2: Int16Array, u1: Uint8Array };
    for (const k in m.felder) { const [o, l, t] = m.felder[k]; m[k] = new T[t](b, 4 + n + o, l); } return m;
}
const auf = (q, lo, sp) => { const f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) { f[i] = lo[i % 3] + q[i] / 65535 * sp[i % 3]; } return f; };

/** one step of Catmull-Clark as a sparse matrix; works for any values at the points. Only the points used by the quads are kept. */
export function verfeinere(Q, n) {
    const F = Q.length / 4, E = new Map(), ea = [], eb = [], ef = [], fe = new Uint32Array(Q.length), val = new Uint16Array(n), rand = new Uint8Array(n);
    for (let i = 0; i < F; i++) { for (let k = 0; k < 4; k++) { const a = Q[i * 4 + k], b = Q[i * 4 + (k + 1) % 4], s = a < b ? a * n + b : b * n + a; let e = E.get(s); if (e === undefined) { e = ea.length; E.set(s, e); ea.push(a); eb.push(b); ef.push([]); } ef[e].push(i); fe[i * 4 + k] = e; val[a]++; } }
    const M = ea.length, neu = new Int32Array(n).fill(-1); let N = 0; for (let i = 0; i < n; i++) { if (val[i]) { neu[i] = N++; } }
// every share is written down as it comes (a chain per row) and summed up at the end
    const ZN = N + M + F, kopf = new Int32Array(ZN).fill(-1), platz = Q.length * 22 + M * 8 + n * 4, naechst = new Int32Array(platz), wer = new Uint32Array(platz), wie = new Float64Array(platz); let zl = 0;
    const plus = (z, i, w) => { wer[zl] = i; wie[zl] = w; naechst[zl] = kopf[z]; kopf[z] = zl++; }, rn = Array.from({ length: n }, () => null);
    for (let e = 0; e < M; e++) { if (ef[e].length < 2) { rand[ea[e]] = rand[eb[e]] = 1; (rn[ea[e]] = rn[ea[e]] || []).push(eb[e]); (rn[eb[e]] = rn[eb[e]] || []).push(ea[e]); } }
    const en = new Uint16Array(n); for (let e = 0; e < M; e++) { en[ea[e]]++; en[eb[e]]++; }
    for (let i = 0; i < n; i++) { if (!val[i]) { continue; } const z = neu[i]; if (rand[i]) { const r = rn[i]; if (r.length === 2) { plus(z, i, .75); plus(z, r[0], .125); plus(z, r[1], .125); } else { plus(z, i, 1); } } else { plus(z, i, (val[i] - 3) / val[i]); } }
    for (let i = 0; i < F; i++) { const z = N + M + i; for (let k = 0; k < 4; k++) { plus(z, Q[i * 4 + k], .25); } for (let k = 0; k < 4; k++) { const v = Q[i * 4 + k]; if (!rand[v]) { const y = neu[v], w = .25 / (val[v] * val[v]); for (let l = 0; l < 4; l++) { plus(y, Q[i * 4 + l], w); } } } }
    for (let e = 0; e < M; e++) { const z = N + e; if (ef[e].length < 2) { plus(z, ea[e], .5); plus(z, eb[e], .5); } else { const w = 1 / (2 + ef[e].length); plus(z, ea[e], w); plus(z, eb[e], w); for (const f of ef[e]) { for (let k = 0; k < 4; k++) { plus(z, Q[f * 4 + k], w * .25); } } }
        for (const v of [ea[e], eb[e]]) { if (!rand[v]) { const y = neu[v], w = 1 / (en[v] * val[v]); plus(y, ea[e], w); plus(y, eb[e], w); } } }
    const ab = new Uint32Array(ZN + 1), idxA = new Uint32Array(zl), gewA = new Float32Array(zl), stelle = new Int32Array(n).fill(-1); let ne = 0;
    for (let z = 0; z < ZN; z++) { const o0 = ne; for (let k = kopf[z]; k >= 0; k = naechst[k]) { const i = wer[k]; if (stelle[i] >= o0) { gewA[stelle[i]] += wie[k]; } else { stelle[i] = ne; idxA[ne] = i; gewA[ne++] = wie[k]; } } ab[z + 1] = ne; }
    const ix = new Uint32Array(F * 24), idx = idxA.slice(0, ne), gew = gewA.slice(0, ne); let o = 0;
    for (let i = 0; i < F; i++) { for (let k = 0; k < 4; k++) { const a = neu[Q[i * 4 + k]], b = N + fe[i * 4 + k], c = N + M + i, d = N + fe[i * 4 + (k + 3) % 4]; ix[o++] = a; ix[o++] = b; ix[o++] = c; ix[o++] = a; ix[o++] = c; ix[o++] = d; } }
    const m = ZN; return { n: m, index: ix, werte(v, g) { const r = new Float32Array(m * g); for (let i = 0; i < m; i++) { for (let k = ab[i]; k < ab[i + 1]; k++) { const q = idx[k] * g, w = gew[k]; for (let x = 0; x < g; x++) { r[i * g + x] += v[q + x] * w; } } } return r; } };
}

export function normalen(p, ix) {
    const n = new Float32Array(p.length); for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } }
    for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.hypot(n[i], n[i + 1], n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; } return n;
}

let G = null;
export async function ladeGrund(pfad = 'modelle/') {
    if (G) { return G; } G = await lies(pfad + 'grund.bin'); const n = G.n; G.K = auf(G.kan, G.lo, G.sp); G.armW = Float32Array.from(G.arm, x => x / 8192);
    const W = G.W = new Float32Array(n * 13); for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { W[i * 13 + G.wi[i * 4 + k]] += G.ww[i * 4 + k] / 255; } }
    const D = k => { const d = new Float32Array(n * 3); G[k + 'I'].forEach((i, j) => { for (let x = 0; x < 3; x++) { d[i * 3 + x] = G[k + 'D'][j * 3 + x] * 1e-6; } }); return d; }; G.lid = D('lid'); G.lach = D('laecheln');
    for (const t of ['haut', 'huelle']) { const S = verfeinere(G[t], n), w = S.werte(W, 13), si = new Uint16Array(S.n * 4), sw = new Float32Array(S.n * 4); for (let i = 0; i < S.n; i++) { const o = i * 13; let s = 0; for (let k = 0; k < 4; k++) { let b = 0, bw = -1; for (let q = 0; q < 13; q++) { if (w[o + q] > bw) { bw = w[o + q]; b = q; } } si[i * 4 + k] = b; sw[i * 4 + k] = bw; s += bw; w[o + b] = -2; } s = s || 1; for (let k = 0; k < 4; k++) { sw[i * 4 + k] /= s; } }          // the four strongest bones
        G[t + 'S'] = { S, si, sw, kan: S.werte(G.K, 3), arm: S.werte(G.armW, 1) }; }
    return G;
}

/** all geometry of one figure. knochen = THREE.Bone[] in the order of G.knochen */
export async function ladeFigur(name, pfad = 'modelle/') {
    await ladeGrund(pfad); const f = await lies(pfad + 'figuren/' + name + '.bin'), P = f.P = auf(f.pos, f.lo, f.sp), R = f.kopfR, n = G.n, V = a => new THREE.Vector3(...a);
    const drehe = d => { const o = new Float32Array(d.length); for (let i = 0; i < d.length; i += 3) { if (d[i] || d[i + 1] || d[i + 2]) { for (let x = 0; x < 3; x++) { o[i + x] = R[x * 3] * d[i] + R[x * 3 + 1] * d[i + 1] + R[x * 3 + 2] * d[i + 2]; } } } return o; };
    const lid = drehe(G.lid), lach = drehe(G.lach);
    const geo = t => { const T = G[t + 'S'], g = new THREE.BufferGeometry(), p = T.S.werte(P, 3), k = new Float32Array(T.S.n * 4); for (let i = 0; i < T.S.n; i++) { k[i * 4] = T.kan[i * 3]; k[i * 4 + 1] = T.kan[i * 3 + 1]; k[i * 4 + 2] = T.kan[i * 3 + 2]; k[i * 4 + 3] = T.arm[i]; }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normalen(p, T.S.index), 3)); g.setAttribute('kan', new THREE.BufferAttribute(k, 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(T.si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(T.sw, 4)); g.setIndex(new THREE.BufferAttribute(T.S.index, 1)); return g; };
    f.haut = geo('haut'); f.huelle = geo('huelle'); f.haut.setAttribute('mLid', new THREE.BufferAttribute(G.hautS.S.werte(lid, 3), 3)); f.haut.setAttribute('mLach', new THREE.BufferAttribute(G.hautS.S.werte(lach, 3), 3));
    // skeleton
    const eltern = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11]; f.knochen = G.knochen.map((k, i) => { const b = new THREE.Bone(); b.name = k; const m = f.gelenk[k], e = eltern[i] < 0 ? [0, 0, 0] : f.gelenk[G.knochen[eltern[i]]]; b.position.set(m[0] - e[0], m[1] - e[1], m[2] - e[2]); b.userData.ort = b.position.clone(); return b; }); f.knochen.forEach((b, i) => { if (eltern[i] >= 0) { f.knochen[eltern[i]].add(b); } });
    f.K = Object.fromEntries(G.knochen.map((k, i) => [k, f.knochen[i]])); f.knochen[0].updateMatrixWorld(true); f.skelett = new THREE.Skeleton(f.knochen);
    // frame of the head: x her left, y up, z front
    f.kX = V([R[0], R[3], R[6]]); f.kY = V([R[1], R[4], R[7]]); f.kZ = V([R[2], R[5], R[8]]); f.kM = V(f.gelenk.kopf); f.kopfM = new THREE.Matrix4().makeBasis(f.kX, f.kY, f.kZ).setPosition(f.kM);
    f.wimpern = baueWimpern(f, P, lid); f.netz = (g, m, starr = null) => { if (starr !== null) { starrAn(g, starr); } const s = new THREE.SkinnedMesh(g, m); s.bind(f.skelett, new THREE.Matrix4()); s.frustumCulled = false; return s; };
    return f;
}
/** hangs a rigid piece on one bone (number in G.knochen) */
export function starrAn(g, k) { const n = g.attributes.position.count, i = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let j = 0; j < n; j++) { i[j * 4] = k; w[j * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return g; }

/* lashes: curved, tapered, in small groups; they know their place with closed lids */
function baueWimpern(f, P, lid) {
    const p = [], m = [], u = [], I = [], V = (a, i) => new THREE.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); let z = 5; const R = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let e = 0; e < 4; e++) {
        const w = [...G['wim' + e]], s = e < 2 ? 1 : -1, oben = e % 2 === 0, glatt = L => { const u = L.map(p => p.dot(f.kX) * s), a = u[0], b = u[u.length - 1], Q = []; for (let i = 0; i < 13; i++) { const z = a + (b - a) * i / 12, m = new THREE.Vector3(); let g = 0; L.forEach((p, j) => { const k = Math.exp(-(((u[j] - z) / ((b - a) * .075)) ** 2)); g += k; m.addScaledVector(p, k); }); Q.push(m.multiplyScalar(1 / g)); } return Q; }, A = new THREE.CatmullRomCurve3(glatt(w.map(i => V(P, i))), false, 'centripetal'), B = new THREE.CatmullRomCurve3(glatt(w.map(i => V(P, i).add(V(lid, i)))), false, 'centripetal'), AU = f.augen[e < 2 ? 0 : 1], M = new THREE.Vector3(...AU.m);
        const haar = (t, l, breite, fach, kurve) => { const reihe = [A, B].map((C, zu) => { const o = C.getPoint(t), raus = o.clone().sub(M).normalize(), L = []; // away from the ball, then up (lower lashes: down) and to the side
                const hoch = f.kY.clone().multiplyScalar(oben ? (zu ? -.55 : 1) : -1), seit = f.kX.clone().multiplyScalar(s * fach), d0 = f.kZ.clone().multiplyScalar(oben ? .55 : .75).addScaledVector(raus, .4).addScaledVector(seit, .9).addScaledVector(hoch, oben ? .10 : .5).normalize(), d1 = hoch.clone().multiplyScalar(oben ? 1.05 : .9).addScaledVector(seit, 1.0).addScaledVector(f.kZ, .35).normalize();
                const N = 6; let q = o.clone().addScaledVector(raus, .0002); for (let i = 0; i <= N; i++) { L.push(q.clone()); const k = Math.pow((i + .5) / N, kurve); q.addScaledVector(d0.clone().lerp(d1, k).normalize(), l / N); } return L; });
            const n0 = p.length / 3, N = 6; for (let i = 0; i <= N; i++) { const a = reihe[0][i], b = reihe[1][i], tg = reihe[0][Math.min(N, i + 1)].clone().sub(reihe[0][Math.max(0, i - 1)]), q = tg.cross(f.kZ).normalize(), g = breite * Math.pow(1 - i / N, .7) + .00004; for (const k of [-1, 1]) { p.push(a.x + q.x * g * k, a.y + q.y * g * k, a.z + q.z * g * k); m.push(b.x - a.x, b.y - a.y, b.z - a.z); u.push(k * .5 + .5, i / N); } if (i < N) { const c = n0 + i * 2; I.push(c, c + 1, c + 2, c + 2, c + 1, c + 3); } } };
        if (oben) { // few, clear lashes in groups that open like a fan, longest just before the outer corner
            for (let i = 0; i < 21; i++) { const t = .30 + .69 * i / 20, b = i % 3, gr = [1, .60, .72][b] * (t > .95 ? .80 : 1); haar(t + (b === 1 ? .008 : b === 2 ? -.008 : 0), (.0016 + .0098 * Math.pow(t, 2.4)) * gr * (.96 + .08 * R()), .00050 * (.6 + .6 * t), -.05 + 1.25 * t, .8); }
            // the line along the lid: a thin ribbon that gets wider outside
            const n0 = p.length / 3, N = 40; for (let i = 0; i <= N; i++) { const t = i / N, a = A.getPoint(t), b = B.getPoint(t), r = a.clone().sub(M).normalize(), h = .0005 + .0017 * Math.pow(t, .7) * (t > .90 ? (1 - t) / .10 : 1); for (const k of [-.45, 1]) { const o = a.clone().addScaledVector(r, .00035).addScaledVector(f.kY, h * k); p.push(o.x, o.y, o.z); m.push(b.x - a.x, b.y - a.y, b.z - a.z); u.push(.5, 0); } if (i < N) { const c = n0 + i * 2; I.push(c, c + 1, c + 2, c + 2, c + 1, c + 3); } }
        } else { for (let i = 0; i < 5; i++) { const t = .70 + .26 * i / 4; haar(t, .0024 + .0010 * t, .00022, .2 + .9 * t, 1); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length).fill(.577), 3)); g.setAttribute('mLid', new THREE.Float32BufferAttribute(m, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); return starrAn(g, 4);
}
/** points of the lids on the canonical face, for the make-up: [left upper, left lower] as [x, y] from the inner to the outer corner */
export function lidLinien() { return [0, 1].map(e => [...G['wim' + e]].map(i => [G.K[i * 3], G.K[i * 3 + 1]])); }
export const grundMass = () => ({ auge: G.auge, gelenk: G.gelenk });
