/* arbeiter.js - the cloth is computed beside the drawing, so that a picture never waits for it. */
import { baueTuecher, ARME, machWind } from './tuch.js';
const T = baueTuecher(ARME), W = machWind(), namen = Object.keys(T), welt = { t: 0, c: 1, s: 0, om: 0, h: 1 / 300, wind: W.wind, finger: null };
let phi = 0, last = 5, zeit = 6;
function ruhe(d) { for (const n of namen) { const t = T[n], q = new Int16Array(d[n]); for (let i = 0; i < q.length; i++) { t.p[i] = t.q[i] = q[i] / 8192; } t.v.fill(0); } }
self.onmessage = e => {
    const m = e.data;
    if (m.start) { if (m.ruhe) { ruhe(m.ruhe); } const v = m.vor || 0; W.staerke(.45); phi = m.phi; for (let i = 0; i < v; i++) { eins(1 / 60, phi, 0, m, 5); } return sende(m); }
    const a = performance.now(), dt = Math.min(1 / 30, Math.max(1 / 120, m.dt)); W.staerke(m.wind);
    eins(dt, m.phi, (m.phi - phi) / dt, m, last); phi = m.phi;
    // smooth load: fewer small steps on slower devices
    zeit += (performance.now() - a - zeit) * .05; if (zeit > 13 && last > 3) { last--; zeit = 9; } else if (zeit < 5 && last < 6) { last++; zeit = 8; }
    sende(m);
};
function eins(dt, p, om, m, teile) {
    welt.t += dt; welt.om = om; welt.h = dt / teile; welt.finger = m.finger || null; const p0 = phi;
    welt.c = Math.cos(p); welt.s = Math.sin(p); if (Math.abs(p - p0) > .5) { phi = p; }
    for (const n of namen) { T[n].schritt(dt, teile, welt); }
}
function sende(m) {
    const aus = {}, tr = [];
    for (const n of namen) {
        const t = T[n], { nu, nv, zu, p } = t, B = nu + 3, o = (m.puffer && m.puffer[n]) || new Float32Array(B * (nv + 2) * 4), w = n !== 'oben' && n !== 'unten' ? m.wiege : null;
        for (let i = 0; i < nv; i++) {
            const f = w ? Math.max(0, 1 - i / 6) : 0;               // the upper body sways a little: the pinned rows follow
            for (let j = 0; j < nu; j++) { const e = (i * nu + j) * 3, k = ((i + 1) * B + j + 1) * 4; o[k] = p[e]; o[k + 1] = p[e + 1]; o[k + 2] = p[e + 2];
                if (f) { const h = Math.max(0, p[e + 1] - 1.10) * f; o[k] += (w[0] * welt.c + w[1] * welt.s) * h; o[k + 2] += (-w[0] * welt.s + w[1] * welt.c) * h; o[k + 1] += w[2] * f; } }
            const z = (i + 1) * B * 4; for (let x = 0; x < 3; x++) { if (zu) { o[z + x] = o[z + nu * 4 + x]; o[z + (nu + 1) * 4 + x] = o[z + 4 + x]; o[z + (nu + 2) * 4 + x] = o[z + 8 + x]; } else { o[z + x] = 2 * o[z + 4 + x] - o[z + 8 + x]; o[z + (nu + 1) * 4 + x] = 2 * o[z + nu * 4 + x] - o[z + (nu - 1) * 4 + x]; } }
        }
        for (let j = 0; j < B; j++) { for (let x = 0; x < 3; x++) { const k = j * 4 + x, z = B * 4; o[k] = 2 * o[z + k] - o[2 * z + k]; o[(nv + 1) * z + k] = 2 * o[nv * z + k] - o[(nv - 1) * z + k]; } }
        aus[n] = o; tr.push(o.buffer);
    }
    const info = {}; for (const n of namen) { info[n] = [T[n].nu, T[n].nv, T[n].zu ? 1 : 0, T[n].r0, T[n].weite, Math.max(...T[n].L)]; }
    self.postMessage({ p: aus, phi, info: m.start ? info : null, ms: zeit, teile: last }, tr);
}
