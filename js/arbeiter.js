/* arbeiter.js - the cloth is computed beside the drawing, so that a picture never waits for it. */
import { baueTuecher, machWind } from './tuch.js';
let T, namen; const W = machWind(), welt = { t: 0, c: 1, s: 0, om: 0, h: 1 / 300, wind: W.wind, finger: null, arme: null, brust: null };
let phi = 0, last = 5, zeit = 6;
self.onmessage = e => {
    const m = e.data;
    if (m.start) { T = baueTuecher(m.start); namen = Object.keys(T).filter(n => n[0] !== '_'); W.staerke(.45); phi = m.phi || 0; for (let i = 0; i < (m.vor || 0); i++) { eins(1 / 60, phi, 0, 4); } return sende(m); }
    const a = performance.now(), dt = Math.min(1 / 30, Math.max(1 / 120, m.dt)); W.staerke(m.wind); welt.finger = m.finger || null; welt.arme = m.arme || null; welt.brust = m.brust || null;
    eins(dt, m.phi, (m.phi - phi) / dt, last); phi = m.phi;
    // smooth load: fewer small steps on slower devices
    zeit += (performance.now() - a - zeit) * .05; if (zeit > 13 && last > 3) { last--; zeit = 9; } else if (zeit < 5 && last < 6) { last++; zeit = 8; }
    sende(m);
};
function eins(dt, p, om, teile) { welt.t += dt; welt.om = om; welt.h = dt / teile; welt.c = Math.cos(p); welt.s = Math.sin(p); if (Math.abs(p - phi) > .5) { phi = p; } for (const n of namen) { T[n].schritt(dt, teile, welt); } }
function sende(m) {
    const aus = {}, tr = [];
    for (const n of namen) {
        const t = T[n], { nu, nv, zu, p } = t, B = nu + 3, o = (m.puffer && m.puffer[n]) || new Float32Array(B * (nv + 2) * 4);
        for (let i = 0; i < nv; i++) {
            for (let j = 0; j < nu; j++) { const e = (i * nu + j) * 3, k = ((i + 1) * B + j + 1) * 4; o[k] = p[e]; o[k + 1] = p[e + 1]; o[k + 2] = p[e + 2]; }
            const z = (i + 1) * B * 4; for (let x = 0; x < 3; x++) { if (zu) { o[z + x] = o[z + nu * 4 + x]; o[z + (nu + 1) * 4 + x] = o[z + 4 + x]; o[z + (nu + 2) * 4 + x] = o[z + 8 + x]; } else { o[z + x] = 2 * o[z + 4 + x] - o[z + 8 + x]; o[z + (nu + 1) * 4 + x] = 2 * o[z + nu * 4 + x] - o[z + (nu - 1) * 4 + x]; } }
        }
        for (let j = 0; j < B; j++) { for (let x = 0; x < 3; x++) { const k = j * 4 + x, z = B * 4; o[k] = 2 * o[z + k] - o[2 * z + k]; o[(nv + 1) * z + k] = 2 * o[nv * z + k] - o[(nv - 1) * z + k]; } }
        aus[n] = o; tr.push(o.buffer);
    }
    let info = null; if (m.start) { info = {}; for (const n of namen) { info[n] = [T[n].nu, T[n].nv, T[n].zu ? 1 : 0, T[n].r0, T[n].weite, Math.max(...T[n].L)]; } }
    self.postMessage({ p: aus, phi, info, ms: zeit, teile: last, nr: m.nr }, tr);
}
