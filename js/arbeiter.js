/* arbeiter.js - the cloth is computed beside the drawing, so that a picture never waits for it. */
import { baueTuecher, machWind } from './tuch.js';
let T, namen; const W = machWind(), welt = { t: 0, c: 1, s: 0, om: 0, h: 1 / 240, wind: W.wind, finger: null, arme: null, brust: null, ruhe: 0 };
/* Fixed steps of 1/60 s, the picture gets a blend of the last two: with steps as long as the pictures the cloth trembled, because its
   stiffness depends on the step. unruhe = how much is going on (turning, finger, dance); it fades within two seconds, then the cloth really rests. */
const STEP = 1 / 60; let phi = 0, teile = 4, zeit = 6, rest = 0, unruhe = 1, wind = .45, schlaf = 0;
self.onmessage = e => {
    const m = e.data;
    if (m.start) { T = baueTuecher(m.start); namen = Object.keys(T).filter(n => n[0] !== '_'); W.staerke(.25); phi = m.phi || 0; welt.ruhe = 0; { const c = Math.cos(phi), d = Math.sin(phi); for (const n of namen) { const p = T[n].p; for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2]; p[i] = x * c + z * d; p[i + 2] = z * c - x * d; } T[n].q.set(p); } }          // the cloth starts turned like she is, otherwise a wide hoop throws one side out
        { const a = performance.now(); for (let i = 0; i < 8; i++) { eins(phi, 0); } zeit = (performance.now() - a) / 8; teile = zeit > 13 ? 3 : 4; schlaf = 0; }
        for (let i = 0; i < (m.vor || 0); i++) { welt.ruhe = Math.max(0, i / (m.vor || 1) * 1.6 - .8); eins(phi, 0); } for (const n of namen) { T[n].alt = new Float32Array(T[n].p); } unruhe = .25; return sende(m, 1); }
    const a = performance.now(); welt.finger = m.finger || null; welt.arme = m.arme || null; welt.brust = m.brust || null; rest += Math.min(.05, m.dt); const om = (m.phi - phi) / Math.max(STEP, m.dt), ziel = Math.min(1, Math.abs(om) * 2.2 + (m.finger ? 1 : 0) + Math.max(0, m.wind - .5) * 2.4);
    unruhe = ziel > unruhe ? Math.min(ziel, unruhe + .25) : Math.max(ziel, unruhe - m.dt * .55); wind += (m.wind * (.35 + .65 * unruhe) - wind) * Math.min(1, m.dt * 2); W.staerke(wind); welt.ruhe = 1 - unruhe;
    const n = Math.min(3, Math.floor(rest / STEP)), p0 = phi; for (let i = 0; i < n; i++) { for (const k of namen) { T[k].alt.set(T[k].p); } schlaf = unruhe < .03 ? schlaf + STEP : 0; eins(p0 + (m.phi - p0) * (i + 1) / n, om); } if (n) { phi = m.phi; } rest = Math.min(STEP, rest - n * STEP);
    if (n) { zeit += ((performance.now() - a) / n - zeit) * .05; }                     // only for the display; the number of small steps is fixed at the start, a change is visible as a twitch
    sende(m, rest / STEP);
};
function eins(p, om) { welt.t += STEP; welt.om = om; welt.h = STEP / teile; welt.c = Math.cos(p); welt.s = Math.sin(p); for (const n of namen) { if (schlaf > 1.1 && (n === 'oben' || n === 'unten')) { continue; } T[n].schritt(STEP, teile, welt); } }          // skirts fall asleep, the shader lets them breathe
function sende(m, f) {
    const aus = {}, tr = [];
    for (const n of namen) {
        const t = T[n], { nu, nv, zu, alt } = t, q = t.p, g = 1 - f, p = t.aus || (t.aus = new Float32Array(q.length)), B = nu + 3, o = (m.puffer && m.puffer[n]) || new Float32Array(B * (nv + 2) * 4);
        for (let i = 0; i < q.length; i++) { p[i] = alt[i] * g + q[i] * f; }
        for (let i = 0; i < nv; i++) {
            for (let j = 0; j < nu; j++) { const e = (i * nu + j) * 3, k = ((i + 1) * B + j + 1) * 4; o[k] = p[e]; o[k + 1] = p[e + 1]; o[k + 2] = p[e + 2]; }
            const z = (i + 1) * B * 4; for (let x = 0; x < 3; x++) { if (zu) { o[z + x] = o[z + nu * 4 + x]; o[z + (nu + 1) * 4 + x] = o[z + 4 + x]; o[z + (nu + 2) * 4 + x] = o[z + 8 + x]; } else { o[z + x] = 2 * o[z + 4 + x] - o[z + 8 + x]; o[z + (nu + 1) * 4 + x] = 2 * o[z + nu * 4 + x] - o[z + (nu - 1) * 4 + x]; } }
        }
        for (let j = 0; j < B; j++) { for (let x = 0; x < 3; x++) { const k = j * 4 + x, z = B * 4; o[k] = 2 * o[z + k] - o[2 * z + k]; o[(nv + 1) * z + k] = 2 * o[nv * z + k] - o[(nv - 1) * z + k]; } }
        aus[n] = o; tr.push(o.buffer);
    }
    let info = null; if (m.start) { info = {}; for (const n of namen) { info[n] = [T[n].nu, T[n].nv, T[n].zu ? 1 : 0, T[n].r0, T[n].weite, Math.max(...T[n].L)]; } }
    self.postMessage({ p: aus, phi, info, ms: zeit, teile, nr: m.nr }, tr);
}
