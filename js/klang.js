/* klang.js - all sounds are made here with Web Audio: per stage a calm bed of chords with harp and bells, a dance for the performance,
   silk that rustles. Every touch fits the chord that is sounding. */
const f = m => 440 * Math.pow(2, (m - 69) / 12);
/* a mood: root (midi), scale, chords as steps of the scale, bars per minute of the dance, beats, timbre, seed of the melody */
const DUR = [0, 2, 4, 5, 7, 9, 11], LYD = [0, 2, 4, 6, 7, 9, 11], MOLL = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], HIJ = [0, 1, 4, 5, 7, 8, 10], PENTA = [0, 2, 4, 7, 9];
const M = (grund, skala, akk, tempo, takt, farbe, saat, name) => ({ grund, skala, akk, tempo, takt, farbe, saat, name });
export const STIMMUNG = {
    mond: M(49, DUR, [[0, 4, 6, 9], [5, 7, 9, 11], [3, 5, 7, 10], [4, 7, 8, 11]], 104, 3, 'harfe', 11, 'Mondwalzer'), eis: M(52, LYD, [[0, 4, 6, 8], [1, 5, 7, 9], [0, 4, 7, 9], [4, 6, 8, 11]], 92, 3, 'glas', 23, 'Eiskristalle'),
    rose: M(53, DUR, [[0, 4, 7, 9], [3, 5, 7, 9], [5, 7, 9, 11], [4, 6, 8, 10]], 96, 3, 'harfe', 37, 'Rosenreigen'), ball: M(50, DUR, [[0, 4, 7, 9], [4, 6, 8, 11], [5, 7, 9, 12], [3, 5, 7, 10]], 126, 3, 'streicher', 41, 'Mitternachtsball'),
    laterne: M(55, DUR, [[0, 4, 7, 9], [5, 7, 9, 11], [3, 7, 9, 10], [4, 7, 8, 11]], 88, 4, 'dose', 53, 'Laternenlied'), wasser: M(51, LYD, [[0, 4, 6, 9], [4, 6, 8, 11], [1, 5, 8, 10], [0, 4, 7, 9]], 84, 3, 'glas', 67, 'Unter den Wellen'),
    nil: M(50, HIJ, [[0, 4, 7, 9], [1, 5, 8, 10], [3, 7, 10, 12], [0, 4, 7, 11]], 92, 4, 'zupf', 71, 'Tanz am Nil'), garten: M(52, PENTA, [[0, 3, 5, 7], [2, 4, 7, 9], [1, 3, 5, 8], [0, 2, 5, 8]], 80, 4, 'zupf', 83, 'Im Garten'),
    salon: M(55, DUR, [[0, 2, 4, 7], [4, 6, 8, 11], [3, 5, 7, 10], [4, 6, 8, 10]], 112, 3, 'cembalo', 97, 'Menuett'), walzer: M(50, DUR, [[0, 4, 7, 9], [1, 5, 8, 10], [4, 6, 10, 11], [0, 4, 7, 11]], 138, 3, 'streicher', 101, 'Kaiserwalzer'),
    wald: M(50, DOR, [[0, 4, 7, 9], [3, 5, 7, 10], [6, 8, 10, 13], [4, 7, 8, 11]], 108, 3, 'harfe', 113, 'Blättertanz'), ruhe: M(49, MOLL, [[0, 4, 7, 9], [5, 7, 9, 12], [2, 4, 6, 9], [6, 8, 10, 13]], 76, 4, 'dose', 127, 'Ruhe')
};
/* timbre: partials [multiple, loudness, seconds] */
const FARBE = { harfe: [[1, 1, 2.0], [2, .42, 1.2], [3, .20, .7], [4, .08, .4]], glocke: [[1, 1, 2.6], [2.01, .5, 1.9], [3.02, .22, 1.1], [5.43, .13, .55]], glas: [[1, 1, 3.0], [2.76, .30, 1.6], [5.4, .10, .8]], dose: [[1, 1, 1.6], [4.0, .32, .6], [6.3, .12, .3]], zupf: [[1, 1, 1.0], [2, .60, .7], [3, .42, .45], [4, .25, .3], [5, .14, .2]], cembalo: [[1, .8, 1.1], [2, .7, .9], [3, .55, .7], [4, .4, .5], [6, .22, .3]], streicher: [[1, 1, 1.4], [2, .5, 1.1], [3, .3, .8], [4, .16, .6]] };

export class Klang {
    constructor() { this.an = true; this.musik = true; this.S = STIMMUNG.mond; }
    /** step of the scale -> midi */
    stufe(n, okt = 0) { const s = this.S.skala, l = s.length; return this.S.grund + okt * 12 + s[((n % l) + l) % l] + 12 * Math.floor(n / l); }
    akkord(i) { return this.S.akk[i % this.S.akk.length].map(n => this.stufe(n)); }
    stimme(n) { const neu = STIMMUNG[n] || STIMMUNG.mond; if (neu === this.S) { return; } this.S = neu; this.takt = 0; this.akk = null; if (this.c) { this.naechst = Math.max(this.naechst, this.c.currentTime + 1.2); } }
    start() {
        if (this.c) { if (this.c.state !== 'running') { this.c.resume(); } return; }
        const K = window.AudioContext || window.webkitAudioContext; if (!K) { return; } const c = this.c = new K({ latencyHint: 'playback' });
        const k = this.presse = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 4; k.attack.value = .01; k.release.value = .3; this.gesamt = c.createGain(); this.gesamt.gain.value = this.an ? 1.2 : 0; k.connect(this.gesamt); this.gesamt.connect(c.destination);
        // hall: soft noise that fades, darker towards the end
        const n = c.sampleRate * 3.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += (Math.random() * 2 - 1 - y) * (.75 - .62 * t); d[i] = y * Math.pow(1 - t, 2.6) * Math.min(1, i / 500); } }
        const v = c.createConvolver(); v.buffer = b; this.hall = c.createGain(); this.hall.gain.value = .9; this.hall.connect(v); v.connect(k); this.bett = c.createGain(); this.bett.gain.value = 0; this.bett.connect(k); this.bett.connect(this.hall); this.bett.gain.linearRampToValueAtTime(this.musik ? .62 : 0, c.currentTime + 5);
        // silk: noise through a moving band
        const r = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = r; s.loop = true; this.sBand = c.createBiquadFilter(); this.sBand.type = 'bandpass'; this.sBand.frequency.value = 1400; this.sBand.Q.value = .6; this.sLaut = c.createGain(); this.sLaut.gain.value = 0; s.connect(this.sBand); this.sBand.connect(this.sLaut); this.sLaut.connect(k); this.sLaut.connect(this.hall); s.start();
        this.naechst = c.currentTime + .2; this.takt = 0; this.uhr = setInterval(() => this.plane(), 200);
    }
    ton(m, t, v, o = {}) {
        const c = this.c, g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, ziel = o.ziel || this.presse; if (p) { p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); g.connect(p); p.connect(ziel); p.connect(this.hall); } else { g.connect(ziel); g.connect(this.hall); }
        const T = FARBE[o.glocke ? 'glocke' : o.farbe || 'harfe'], F = f(m), str = o.farbe === 'streicher'; g.gain.value = v; if (this.band) { this.band.push(g); } setTimeout(() => { try { (p || g).disconnect(); g.disconnect(); } catch (e) { /* already gone */ } }, (t - c.currentTime + 4.5 * (o.lang || 1)) * 1000);
        for (const [x, a, z] of T) { if (F * x > 9000) { continue; } const s = c.createOscillator(), h = c.createGain(), d = z * (o.lang || 1); s.frequency.value = F * x; s.detune.value = (Math.random() - .5) * 5; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(a, t + (str ? .09 : o.weich ? .05 : .006)); if (str) { h.gain.setValueAtTime(a, t + Math.max(.1, d * .4)); } h.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(h); h.connect(g); s.start(t); s.stop(t + d + .05); }
    }
    flaeche(noten, t, d, v) {
        const c = this.c, l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime(560, t); l.frequency.linearRampToValueAtTime(1150, t + d * .5); l.frequency.linearRampToValueAtTime(480, t + d + 2); l.Q.value = .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(2.6, d * .4)); g.gain.setValueAtTime(v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d + 2.6); l.connect(g); g.connect(this.bett); setTimeout(() => g.disconnect(), (t - c.currentTime + d + 4) * 1000);
        noten.forEach((m, i) => { for (const x of [-5, 5]) { const s = c.createOscillator(), h = c.createGain(); s.type = i ? 'sawtooth' : 'triangle'; s.frequency.value = f(m + (i ? 0 : 12)); s.detune.value = x + (Math.random() - .5) * 3; h.gain.value = i ? .055 : .10; s.connect(h); h.connect(l); s.start(t); s.stop(t + d + 2.7); } });
    }
    plane() {
        const c = this.c; if (!c || c.state !== 'running') { return; } if (this.naechst < c.currentTime - 1) { this.naechst = c.currentTime + .1; }
        while (this.naechst < c.currentTime + .7) {
            const t = this.naechst, B = 60 / 66; if (this.tanz) { this.naechst += .5; if (t > this.tanz) { this.tanz = 0; this.takt = 0; } continue; }
            const i = this.takt % 8, a = this.takt / 8 | 0, A = this.akkord(a); this.akk = [A[0], ...A, A[1] + 12]; const fa = this.S.farbe === 'streicher' ? 'harfe' : this.S.farbe;
            if (this.musik && i === 0) { this.flaeche([A[0] - 12, ...A], t, B * 8, .62); }
            if (this.musik) { if ([1, 0, 1, 1, 0, 1, 0, 1][i] && Math.random() < .82) { this.ton(A[(i * 2 + a) % A.length] + 12, t + Math.random() * .02, .10 + .05 * (i === 0), { pan: Math.sin(this.takt * .9) * .5, ziel: this.bett, farbe: fa }); } if (i === 5 && Math.random() < .55) { this.ton(A[1 + (Math.random() * (A.length - 1) | 0)] + 24, t + B * .5, .05, { glocke: true, pan: .6 * (Math.random() - .5), ziel: this.bett }); } }
            this.takt++; this.naechst += B;
        }
    }
    klangfarbe() { return this.S.farbe === 'streicher' ? 'harfe' : this.S.farbe; }
    akkJetzt() { return this.akk || [this.S.grund, ...this.akkord(0), this.akkord(0)[1] + 12]; }
    /** one touch: x -1..1 left/right, h 0..1 low/high */
    tippe(h = .5, x = 0) { if (!this.c) { return; } const A = this.akkJetzt(), t = this.c.currentTime + .01, n = Math.min(4, Math.max(0, h * 5 | 0)); this.ton(A[1 + n] + 12, t, .22, { pan: x * .6, farbe: this.klangfarbe() }); this.ton(A[1 + (n + 2) % 5] + 24, t + .09, .10, { glocke: true, pan: x * .6 }); }
    /** colour runs through the cloth: a run upwards */
    fliesse(x = 0) { if (!this.c) { return; } const A = this.akkJetzt(), t = this.c.currentTime + .01; for (let i = 0; i < 9; i++) { this.ton(A[1 + i % 5] + 12 + 12 * (i / 5 | 0), t + i * .115 + i * i * .004, .15 * (1 - i * .06), { pan: x * .5 + (i / 9 - .5) * .6, glocke: i > 5, farbe: this.klangfarbe() }); } this.rausche(.05, 1.6); }
    /** the dress changes: glittering run over three octaves, a soft chord at the end */
    verwandle() { if (!this.c) { return; } const A = this.akkJetzt(), t = this.c.currentTime + .01; for (let i = 0; i < 16; i++) { this.ton(A[1 + i % 5] + 12 + 12 * (i / 5 | 0), t + i * .062, .11 * (1 - i * .03), { glocke: i % 2 === 0, pan: Math.sin(i * .9) * .7, farbe: this.klangfarbe() }); } for (const n of A.slice(1, 5)) { this.ton(n + 24, t + 1.1, .06, { glocke: true, lang: 1.5 }); } this.rausche(.07, 1.8); }
    /** a certain tone (mandalas): midi numbers around the root 61 are moved to the root of the mood */
    spiel(m, o = {}) { if (!this.c) { return; } const n = m - 61, okt = Math.floor(n / 12), P = [0, 2, 4, 7, 9].indexOf(((n % 12) + 12) % 12), s = this.S.skala === MOLL || this.S.skala === DOR ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; this.ton(this.S.grund + 12 + okt * 12 + s[Math.max(0, P)], this.c.currentTime + .01 + (o.warte || 0), .26 * (o.laut || 1), { glocke: o.glocke, pan: o.pan, farbe: this.klangfarbe() }); }
    schluss() { if (!this.c) { return; } const A = this.akkord(0), t = this.c.currentTime + .1; for (let i = 0; i < 12; i++) { this.ton(A[i % A.length] + 12 + 12 * (i / A.length | 0), t + i * .10, .13, { glocke: true, pan: i / 12 - .5, lang: 1.4 }); } }
    rausche(v, d) { if (!this.c) { return; } const t = this.c.currentTime, g = this.sLaut.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + .25); g.linearRampToValueAtTime(0, t + d); this.sBand.frequency.setTargetAtTime(2100, t, .3); this.sBand.frequency.setTargetAtTime(1100, t + .7, .5); }
    /** turning: the silk rustles along */
    seide(v) { if (!this.c || this.c.state !== 'running') { return; } const t = this.c.currentTime; if (v > .02 || this._s) { this._s = v > .02; this.sLaut.gain.setTargetAtTime(Math.min(.055, v * .03), t, .15); this.sBand.frequency.setTargetAtTime(900 + 700 * v, t, .2); } }
    /** the melody of a mood: calls and answers over the chords, always the same for the same mood */
    melodie() {
        const S = this.S, N = 16, T = S.takt; let z = S.saat; const R = () => (z = (z * 16807) % 2147483647) / 2147483647, RH = T === 3 ? [[2, 1], [3], [1, 1, 1], [1.5, .5, 1], [2, 1], [1, 2]] : [[2, 2], [3, 1], [1, 1, 2], [1.5, .5, 2], [2, 1, 1], [4]], rh = [0, 1, 2, 3].map(() => RH[R() * RH.length | 0]), aus = []; let lage = S.akk[0][2]; const linie = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => (R() * 5 | 0) - 2));
        for (let k = 0; k < N; k++) { const mo = k % 4, teil = k / 4 | 0, A = S.akk[k === N - 1 || k === 7 ? 0 : (k + (teil === 2 ? 1 : 0)) % S.akk.length], r = mo === 3 ? [T] : rh[teil === 2 ? 3 - mo : mo]; r.forEach((d, i) => { if (i === 0) { lage = A.reduce((a, b) => Math.abs(b - lage + (teil === 2 ? -2 : 0)) < Math.abs(a - lage + (teil === 2 ? -2 : 0)) ? b : a) + (Math.abs(linie[mo][0]) > 1 ? S.skala.length * 0 : 0); } else { lage += linie[mo][i] || 1; } lage = Math.max(2, Math.min(13, lage)); aus.push([k, d, k === N - 1 ? S.skala.length : lage]); }); }
        return aus;
    }
    /** the piece for a performance; takte = 16 bars or 8 for the fashion show. still() takes away what has not sounded yet */
    auftritt(takte = 16) {
        const S = this.S, B = 60 / S.tempo, lang = takte * S.takt * B; if (!this.c) { return lang + 1; } const c = this.c, t0 = c.currentTime + .5; this.tanz = t0 + lang + .6; const str = S.farbe === 'streicher', fa = str ? 'streicher' : S.farbe; let t = t0; const hoch = S.grund > 52 ? 1 : 2;
        this.band = []; const ab = 16 - takte; for (const [k0, d, n] of this.melodie()) { const k = k0 - ab; if (k < 0) { continue; } const m = this.stufe(n, hoch); this.ton(m, t, k < 8 ? .16 : .19, { farbe: fa, glocke: !str && k < 8, lang: str ? d * B * .9 : 1.1, pan: .1 }); if (k > 7) { this.ton(m - 12, t, .07, { weich: true, lang: 1.3, pan: -.2 }); } t += d * B; }
        for (let k = 0; k < takte; k++) { const A = (k === takte - 1 || k === 7 ? S.akk[0] : S.akk[(k + ((k / 4 | 0) === 2 ? 1 : 0)) % S.akk.length]).map(n => this.stufe(n)), x = t0 + k * S.takt * B, z = str ? 'zupf' : this.klangfarbe(); this.ton(A[0], x, .13, { lang: 1.2, pan: -.3, farbe: z }); for (let b = 1; b < S.takt; b++) { this.ton(A[1 + (b - 1) % (A.length - 1)] + 12, x + b * B, .065, { pan: b % 2 ? -.2 : .2, farbe: z }); this.ton(A[Math.min(A.length - 1, 2)] + 12, x + b * B, .05, { pan: b % 2 ? .2 : -.2, farbe: z }); } if (k % 2 === 0) { this.flaeche([A[0] - 12, ...A], x, S.takt * B * 2 - 1, .55); } }
        const e = this.akkord(0); for (let i = 0; i < 10; i++) { this.ton(e[i % e.length] + 12 + 12 * (i / e.length | 0), t0 + lang + i * .11, .10, { glocke: true, pan: i / 10 - .5 }); } this.stueck = this.band; this.band = null; return lang + 2;
    }
    still() { this.tanz = 0; if (this.stueck && this.c) { for (const g of this.stueck) { g.gain.setTargetAtTime(0, this.c.currentTime, .22); } this.stueck = null; } }
    schalte(an) { this.an = an; if (this.c) { this.gesamt.gain.setTargetAtTime(an ? 1.2 : 0, this.c.currentTime, .15); } }
    schalteMusik(an) { this.musik = an; if (this.c) { this.bett.gain.setTargetAtTime(an ? .62 : 0, this.c.currentTime, .8); } }
    pause(x) { if (this.c) { if (x) { this.c.suspend(); } else { this.c.resume(); } } }
}
