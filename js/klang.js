/* klang.js - all sounds are made here with Web Audio: a calm bed of chords, harp, bells, silk; every touch fits the chord that is sounding. */
const f = m => 440 * Math.pow(2, (m - 69) / 12);
const AKK = [[49, 56, 60, 65, 68, 72], [46, 53, 61, 65, 68, 73], [42, 54, 58, 61, 65, 72], [44, 56, 58, 63, 68, 75]];      // Db maj7, Bb m7, Gb maj7(#11), Ab sus
const WALZER = [[[80, 2], [77, 1]], [[84, 2], [82, 1]], [[80, 1.5], [78, .5], [77, 1]], [[75, 3]], [[77, 2], [73, 1]], [[82, 2], [80, 1]], [[78, 1], [77, 1], [75, 1]], [[73, 3]], [[80, 2], [85, 1]], [[84, 1], [80, 1], [77, 1]], [[82, 1.5], [84, .5], [85, 1]], [[80, 3]], [[82, 1], [78, 1], [85, 1]], [[84, 2], [82, 1]], [[80, 1], [75, 1], [84, 1]], [[85, 3]]];
const BEGL = [[61, 65, 68], [60, 65, 68], [58, 61, 66], [60, 63, 68], [58, 61, 65], [58, 61, 66], [60, 63, 66], [61, 65, 68], [61, 65, 68], [60, 65, 68], [58, 61, 66], [60, 63, 68], [58, 61, 66], [60, 63, 66], [60, 63, 66], [61, 65, 68]];
export class Klang {
    constructor() { this.an = true; this.musik = true; this.k = 0; }
    start() {
        if (this.c) { if (this.c.state !== 'running') { this.c.resume(); } return; }
        const C = window.AudioContext || window.webkitAudioContext; if (!C) { return; } const c = this.c = new C({ latencyHint: 'playback' });
        const k = this.presse = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 4; k.attack.value = .01; k.release.value = .3; this.gesamt = c.createGain(); this.gesamt.gain.value = this.an ? 1.2 : 0; k.connect(this.gesamt); this.gesamt.connect(c.destination);
        // hall: soft noise that fades, darker towards the end
        const n = c.sampleRate * 3.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += (Math.random() * 2 - 1 - y) * (.75 - .62 * t); d[i] = y * Math.pow(1 - t, 2.6) * Math.min(1, i / 500); } } const v = c.createConvolver(); v.buffer = b; this.hall = c.createGain(); this.hall.gain.value = .9; this.hall.connect(v); v.connect(k);
        this.bett = c.createGain(); this.bett.gain.value = 0; this.bett.connect(k); this.bett.connect(this.hall); this.bett.gain.linearRampToValueAtTime(this.musik ? .62 : 0, c.currentTime + 5);
        // silk: noise through a moving band
        const r = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = r; s.loop = true; this.sBand = c.createBiquadFilter(); this.sBand.type = 'bandpass'; this.sBand.frequency.value = 1400; this.sBand.Q.value = .6; this.sLaut = c.createGain(); this.sLaut.gain.value = 0; s.connect(this.sBand); this.sBand.connect(this.sLaut); this.sLaut.connect(k); this.sLaut.connect(this.hall); s.start();
        this.naechst = c.currentTime + .2; this.takt = 0; this.uhr = setInterval(() => this.plane(), 200);
    }
    ton(m, t, v, o = {}) {      // harp / bell: a few partials, each with its own fading
        const c = this.c, g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, ziel = o.ziel || this.presse; if (p) { p.pan.value = o.pan || 0; g.connect(p); p.connect(ziel); p.connect(this.hall); } else { g.connect(ziel); g.connect(this.hall); }
        const T = o.glocke ? [[1, 1, 2.6], [2.01, .5, 1.9], [3.02, .22, 1.1], [5.43, .13, .55]] : [[1, 1, 2.0], [2, .42, 1.2], [3, .20, .7], [4, .08, .4]], F = f(m); g.gain.value = v;
        for (const [x, a, z] of T) { if (F * x > 9000) { continue; } const s = c.createOscillator(), h = c.createGain(); s.frequency.value = F * x; s.detune.value = (Math.random() - .5) * 5; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(a, t + (o.weich ? .05 : .006)); h.gain.exponentialRampToValueAtTime(.0008, t + z * (o.lang || 1)); s.connect(h); h.connect(g); s.start(t); s.stop(t + z * (o.lang || 1) + .05); }
    }
    flaeche(noten, t, d, v) { const c = this.c, l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime(560, t); l.frequency.linearRampToValueAtTime(1150, t + d * .5); l.frequency.linearRampToValueAtTime(480, t + d + 2); l.Q.value = .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 2.6); g.gain.setValueAtTime(v, t + d - .5); g.gain.linearRampToValueAtTime(0, t + d + 2.6); l.connect(g); g.connect(this.bett);
        noten.forEach((m, i) => { for (const x of [-5, 5]) { const s = c.createOscillator(); s.type = i ? 'sawtooth' : 'triangle'; s.frequency.value = f(m + (i ? 0 : 12)); s.detune.value = x + (Math.random() - .5) * 3; const h = c.createGain(); h.gain.value = i ? .055 : .10; s.connect(h); h.connect(l); s.start(t); s.stop(t + d + 2.7); } }); }
    plane() { const c = this.c; if (!c || c.state !== 'running') { return; }
        while (this.naechst < c.currentTime + .7) { const t = this.naechst, S = 60 / 66; if (this.walzer !== undefined) { this.naechst += .5; if (t > this.walzerEnde) { delete this.walzer; this.takt = 0; } continue; }
            const i = this.takt % 8, A = AKK[(this.takt / 8 | 0) % 4]; this.akk = A; if (this.musik && i === 0) { this.flaeche(A.slice(0, 5), t, S * 8, .62); }
            if (this.musik) { const muster = [1, 0, 1, 1, 0, 1, 0, 1]; if (muster[i] && Math.random() < .82) { const m = A[1 + ((i * 2 + (this.takt / 8 | 0)) % 5)] + 12; this.ton(m, t + Math.random() * .02, .10 + .05 * (i === 0), { pan: Math.sin(this.takt * .9) * .5, ziel: this.bett }); } if (i === 5 && Math.random() < .55) { this.ton(A[3 + (Math.random() * 3 | 0)] + 24, t + S * .5, .05, { glocke: true, pan: .6 * (Math.random() - .5), ziel: this.bett }); } }
            this.takt++; this.naechst += S; } }
    /** one touch: x -1..1 left/right, h 0..1 low/high */
    tippe(h = .5, x = 0) { if (!this.c) { return; } const A = this.akk || AKK[0], t = this.c.currentTime + .01, n = Math.min(4, Math.max(0, h * 5 | 0)); this.ton(A[1 + n] + 12, t, .22, { pan: x * .6 }); this.ton(A[1 + (n + 2) % 5] + 24, t + .09, .10, { glocke: true, pan: x * .6 }); }
    /** colour runs through the cloth: a run upwards */
    fliesse(x = 0) { if (!this.c) { return; } const A = this.akk || AKK[0], t = this.c.currentTime + .01; for (let i = 0; i < 9; i++) { this.ton(A[1 + i % 5] + 12 + 12 * (i / 5 | 0), t + i * .115 + i * i * .004, .15 * (1 - i * .06), { pan: x * .5 + (i / 9 - .5) * .6, glocke: i > 5 }); } this.rausche(.05, 1.6); }
    rausche(v, d) { if (!this.c) { return; } const t = this.c.currentTime, g = this.sLaut.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + .25); g.linearRampToValueAtTime(0, t + d); this.sBand.frequency.setTargetAtTime(2100, t, .3); this.sBand.frequency.setTargetAtTime(1100, t + .7, .5); }
    /** turning: the silk rustles along */
    seide(v) { if (!this.c || this.c.state !== 'running') { return; } const t = this.c.currentTime; if (v > .02 || this._s) { this._s = v > .02; this.sLaut.gain.setTargetAtTime(Math.min(.055, v * .03), t, .15); this.sBand.frequency.setTargetAtTime(900 + 700 * v, t, .2); } }
    auftritt() { if (!this.c) { return 24; } const c = this.c, S = 60 / 104, t0 = c.currentTime + .5; this.walzer = 1; this.walzerEnde = t0 + S * 49; let t = t0;
        for (let k = 0; k < 16; k++) { const v = k < 8 ? .17 : .20; let x = t; for (const [m, d] of WALZER[k]) { this.ton(m, x, v, { glocke: true, lang: 1.1, pan: .1 }); if (k > 7) { this.ton(m - 12, x, .07, { weich: true, lang: 1.3, pan: -.2 }); } x += d * S; } const B = BEGL[k]; this.ton(B[0] - 0, t, .13, { lang: 1.2, pan: -.3 }); this.ton(B[1], t + S, .07, { pan: -.2 }); this.ton(B[2], t + 2 * S, .07, { pan: .2 }); if (this.musik || true) { if (k % 2 === 0) { this.flaeche([B[0] - 12, ...B, B[1] + 12], t, S * 6 - 1, .55); } } t += 3 * S; }
        for (let i = 0; i < 10; i++) { this.ton([73, 77, 80, 85, 89][i % 5] + (i > 4 ? 12 : 0), t + i * .11, .10, { glocke: true, pan: i / 10 - .5 }); } return S * 48 + 1; }
    schalte(an) { this.an = an; if (this.c) { this.gesamt.gain.setTargetAtTime(an ? 1.2 : 0, this.c.currentTime, .15); } }
    schalteMusik(an) { this.musik = an; if (this.c) { this.bett.gain.setTargetAtTime(an ? .62 : 0, this.c.currentTime, .8); } }
    pause(x) { if (this.c) { if (x) { this.c.suspend(); } else { this.c.resume(); } } }
}
