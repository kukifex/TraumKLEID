/* arbeiter.js - the cloth is computed beside the drawing, so that a picture never waits for it. */
import { baueTuecher, machWind } from './tuch.js';
let T, namen = []; const W = machWind(), welt = { t: 0, c: 1, s: 0, om: 0, h: 1 / 240, wind: W.wind, finger: null, arme: null, brust: null, ruhe: 0 };
/* Fixed steps of 1/60 s, the picture gets a blend of the last two: with steps as long as the pictures the cloth trembled, because its
   stiffness depends on the step. unruhe = how much is going on (turning, finger, dance); it fades within two seconds, then the cloth really rests. */
const STEP = 1 / 60, TEILE = 4; let phi = 0, zeit = 3, rest = 0, unruhe = 1, wind = .45, schlaf = 0, fall = 0, still = 0, phiAlt = 0;
const drei = ['x', 'y', 'z'];
self.onmessage = e => {
    const m = e.data;
    if (m.start) {
        T = baueTuecher(m.start); namen = Object.keys(T).filter(n => n[0] !== '_'); W.staerke(.25); phi = phiAlt = m.phi || 0; welt.ruhe = 0; welt.t = 0; welt.finger = welt.arme = welt.brust = null; schlaf = rest = still = 0; wind = .45;
        { const c = Math.cos(phi), d = Math.sin(phi); for (const n of namen) { T[n].dreheAlles(c, d); } }          // the cloth starts turned like she is, otherwise a wide hoop throws one side out
        // the first steps before anybody sees it; the rest of the way (fall) it settles on her, faster than real time
        const vor = m.vor || 0, a = performance.now(); for (let i = 0; i < 8 + vor; i++) { welt.ruhe = i < 8 ? 0 : Math.max(0, (i - 8) / vor * 1.6 - .8); eins(phi, 0); } zeit = (performance.now() - a) / (8 + vor); fall = m.fall || 0;
        for (const n of namen) { const t = T[n]; t.alt = drei.map(k => new Float32Array(t[k])); } unruhe = .25; return sende(m, 1);
    }
    if (m.sprung) { const c = Math.cos(m.phi - phi), d = Math.sin(m.phi - phi); for (const n of namen) { T[n].dreheAlles(c, d); } merke(); phi = phiAlt = m.phi; }          // she was put into another position at once
    const a = performance.now(); welt.finger = m.finger || null; welt.arme = m.arme || null; welt.brust = m.brust || null; rest += Math.min(.05, m.dt); const om = (m.phi - phi) / Math.max(STEP, m.dt), ziel = Math.min(1, Math.abs(om) * 2.2 + (m.finger ? 1 : 0) + Math.max(0, m.wind - .5) * 2.4);
    unruhe = ziel > unruhe ? Math.min(ziel, unruhe + .25) : Math.max(ziel, unruhe - m.dt * .55); wind += (m.wind * (.35 + .65 * unruhe) - wind) * Math.min(1, m.dt * 2); W.staerke(wind); welt.ruhe = 1 - unruhe;
    // a slow device gets slower cloth, never a queue: at most about 14 ms of steps for one picture
    let n = Math.min(3, Math.floor(rest / STEP)); while (n > 1 && n * zeit > 14) { n--; } const p0 = phi; let mehr = 0; if (fall > 0) { mehr = Math.min(fall, Math.max(1, Math.min(5, Math.floor(10 / zeit)))); fall -= mehr; welt.ruhe = Math.max(welt.ruhe, .8 * (1 - fall / 60)); schlaf = 0; n = Math.max(1, n); }
    for (let i = 0; i < n + mehr; i++) { if (i >= n + mehr - 1 || !fall) { merke(); phiAlt = i ? p0 + (m.phi - p0) * Math.min(1, i / n) : p0; } schlaf = unruhe < .03 ? schlaf + STEP : 0; eins(p0 + (m.phi - p0) * Math.min(1, (i + 1) / n), i < n ? om : 0); }
    if (n) { phi = m.phi; } rest = Math.max(0, Math.min(STEP, rest - n * STEP));
    if (n) { zeit += ((performance.now() - a) / (n + mehr) - zeit) * .1; }
    sende(m, rest / STEP);
};
function merke() { for (const n of namen) { const t = T[n]; drei.forEach((k, i) => t.alt[i].set(t[k])); } }
function eins(p, om) { welt.t += STEP; welt.om = om; welt.h = STEP / TEILE; welt.c = Math.cos(p); welt.s = Math.sin(p); for (const n of namen) { if (schlaf > 1.1 && (n === 'oben' || n === 'unten')) { continue; } T[n].schritt(STEP, TEILE, welt); } }          // skirts fall asleep, the shader lets them breathe
function sende(m, f) {
    const aus = {}, leer = {}, tr = [], g = 1 - f;
    for (const n of namen) {
        const t = T[n], { nu, nv, zu, S } = t, B = nu + 3, Z = B * 4, o = (m.puffer && m.puffer[n]) || new Float32Array(B * (nv + 2) * 4);
        if (schlaf > 1.2 && m.puffer && (n === 'oben' || n === 'unten') && still > 3) { leer[n] = o; tr.push(o.buffer); continue; }          // asleep: the picture keeps what it has
        for (let c = 0; c < 3; c++) { const q = t[drei[c]], alt = t.alt[c];
            for (let i = 0; i < nv; i++) { const z = (i + 1) * Z + c, e = i * S + 4; for (let j = 0; j < nu; j++) { o[z + (j + 1) * 4] = alt[e + j] * g + q[e + j] * f; }
                if (zu) { o[z] = o[z + nu * 4]; o[z + (nu + 1) * 4] = o[z + 4]; o[z + (nu + 2) * 4] = o[z + 8]; } else { o[z] = 2 * o[z + 4] - o[z + 8]; o[z + (nu + 1) * 4] = 2 * o[z + nu * 4] - o[z + (nu - 1) * 4]; } }
            for (let j = 0; j < B; j++) { const k = j * 4 + c; o[k] = 2 * o[Z + k] - o[2 * Z + k]; o[(nv + 1) * Z + k] = 2 * o[nv * Z + k] - o[(nv - 1) * Z + k]; } }
        aus[n] = o; tr.push(o.buffer);
    }
    still = schlaf > 1.2 ? still + 1 : 0;
    let info = null; if (m.start) { info = {}; for (const n of namen) { info[n] = [T[n].nu, T[n].nv, T[n].zu ? 1 : 0, T[n].r0, T[n].weite, Math.max(...T[n].L)]; } }
    self.postMessage({ p: aus, leer, phi: phiAlt * g + phi * f, info, ms: zeit, faellt: fall > 0, art: T._kern.art, nr: m.nr }, tr);
}
