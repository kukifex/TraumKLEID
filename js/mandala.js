/* mandala.js - 24 stained glass patterns as SVG, a drawing mode with mirrors, a tone for every colour and a music box at the end. */
const TAU = 6.28318530718, NS = 'http://www.w3.org/2000/svg', r1 = x => Math.round(x * 10) / 10;
const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)], P = (r, a) => pol(r, a).map(r1).join(' ');

/* one ring: what stands in it, from radius a to b, n times, d = turned by half a step */
const FORM = {
    blatt: (a, b, w) => `M${P(a, 0)}C${P(a + (b - a) * .35, w)} ${P(a + (b - a) * .72, w * .8)} ${P(b, 0)}C${P(a + (b - a) * .72, -w * .8)} ${P(a + (b - a) * .35, -w)} ${P(a, 0)}Z`,
    rund: (a, b, w) => `M${P(a, 0)}C${P(a + (b - a) * .3, w * 1.1)} ${P(b * .98, w * 1.05)} ${P(b, 0)}C${P(b * .98, -w * 1.05)} ${P(a + (b - a) * .3, -w * 1.1)} ${P(a, 0)}Z`,
    herz: (a, b, w) => `M${P(a, 0)}C${P(a + (b - a) * .4, w)} ${P(b * 1.02, w * .98)} ${P(b, w * .42)}Q${P(b * .99, w * .1)} ${P(a + (b - a) * .84, 0)}Q${P(b * .99, -w * .1)} ${P(b, -w * .42)}C${P(b * 1.02, -w * .98)} ${P(a + (b - a) * .4, -w)} ${P(a, 0)}Z`,
    spitz: (a, b, w) => `M${P(a, w)}L${P(b, 0)}L${P(a, -w)}Q${P(a * .985, 0)} ${P(a, w)}Z`,
    raute: (a, b, w) => `M${P(a, 0)}L${P((a + b) / 2, w)}L${P(b, 0)}L${P((a + b) / 2, -w)}Z`,
    kugel: (a, b) => { const m = (a + b) / 2, r = r1((b - a) / 2), [x, y] = pol(m, 0); return `M${r1(x - r)} ${r1(y)}A${r} ${r} 0 1 0 ${r1(x + r)} ${r1(y)}A${r} ${r} 0 1 0 ${r1(x - r)} ${r1(y)}Z`; },
    tropfen: (a, b, w) => `M${P(b, 0)}C${P(b * .93, w * .25)} ${P(a + (b - a) * .55, w * .9)} ${P(a + (b - a) * .28, w * .9)}C${P(a, w * .9)} ${P(a, -w * .9)} ${P(a + (b - a) * .28, -w * .9)}C${P(a + (b - a) * .55, -w * .9)} ${P(b * .93, -w * .25)} ${P(b, 0)}Z`,
    bogen: (a, b, w) => `M${P(a, w)}Q${P(b * 1.12 - a * .12, 0)} ${P(a, -w)}A${a} ${a} 0 0 1 ${P(a, w)}Z`,
    feld: (a, b, w) => `M${P(a, -w)}L${P(b, -w)}A${b} ${b} 0 0 1 ${P(b, w)}L${P(a, w)}A${a} ${a} 0 0 0 ${P(a, -w)}Z`,
    welle: (a, b, w) => `M${P(a, -w)}C${P(a + (b - a) * .5, -w * 1.5)} ${P(a + (b - a) * .5, -w * .1)} ${P(b, -w * .4)}A${b} ${b} 0 0 1 ${P(b, w * 1.6)}C${P(a + (b - a) * .5, w * 1.9)} ${P(a + (b - a) * .5, w * .5)} ${P(a, w)}A${a} ${a} 0 0 0 ${P(a, -w)}Z`,
    kelch: (a, b, w) => `M${P(a, 0)}C${P(a + (b - a) * .3, w * .8)} ${P(a + (b - a) * .55, w * .4)} ${P(b, w * .95)}Q${P(a + (b - a) * .72, w * .3)} ${P(b * 1.01, 0)}Q${P(a + (b - a) * .72, -w * .3)} ${P(b, -w * .95)}C${P(a + (b - a) * .55, -w * .4)} ${P(a + (b - a) * .3, -w * .8)} ${P(a, 0)}Z`
};
function rot(d, c, s) { return d.replace(/([MLQCA])([^MLQCAZa]*)|a[^MLQCAZ]*/g, (g, b, z) => { if (!b) { return g; } const n = (z.match(/-?\d*\.?\d+/g) || []).map(Number), o = []; if (b === 'A') { for (let i = 0; i < n.length; i += 7) { o.push(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], r1(n[i + 5] * c - n[i + 6] * s), r1(n[i + 5] * s + n[i + 6] * c)); } } else { for (let i = 0; i < n.length; i += 2) { o.push(r1(n[i] * c - n[i + 1] * s), r1(n[i] * s + n[i + 1] * c)); } } return b + o.join(' '); }); }
const w = n => TAU / n / 2;

/* rings from the outside to the middle: [form, inner, outer, count, half step, width] */
export const VORLAGEN = [
    ['Mondrose', 12, [['feld', 420, 478, 12, 0, 1], ['bogen', 330, 440, 12, 1, .98], ['herz', 215, 400, 12, 0, .80], ['tropfen', 235, 325, 12, 1, .42], ['blatt', 95, 250, 12, 0, .95], ['kugel', 172, 206, 12, 1], ['rund', 20, 118, 6, 0, .9]]],
    ['Seerose', 8, [['feld', 430, 478, 16, 0, 1], ['rund', 250, 440, 8, 1, .98], ['rund', 190, 400, 8, 0, .92], ['blatt', 235, 345, 8, 1, .42], ['blatt', 100, 260, 8, 1, .85], ['blatt', 70, 210, 8, 0, .7], ['kugel', 285, 322, 8, 0], ['rund', 15, 95, 8, 0, .95]]],
    ['Sternennacht', 10, [['feld', 415, 478, 20, 0, 1], ['spitz', 250, 455, 10, 0, .95], ['spitz', 235, 400, 10, 1, .62], ['raute', 160, 330, 10, 0, .52], ['kugel', 340, 384, 10, 1], ['tropfen', 120, 215, 10, 1, .7], ['spitz', 60, 165, 10, 0, .85], ['kugel', 0, 70, 1, 0]]],
    ['Pfauenrad', 14, [['tropfen', 300, 478, 14, 0, .95], ['kugel', 350, 420, 14, 0], ['tropfen', 215, 350, 14, 1, .85], ['kugel', 250, 296, 14, 1], ['blatt', 120, 245, 14, 0, .85], ['bogen', 80, 160, 7, 0, .9], ['rund', 10, 95, 7, 1, .85]]],
    ['Schneekristall', 6, [['feld', 430, 478, 24, 0, 1], ['raute', 300, 440, 6, 0, .30], ['raute', 300, 440, 12, 1, .42], ['blatt', 180, 420, 6, 0, .22], ['spitz', 240, 345, 6, 1, .62], ['raute', 120, 260, 6, 1, .40], ['kelch', 90, 235, 6, 0, .62], ['raute', 20, 135, 6, 0, .75], ['kugel', 0, 38, 1, 0]]],
    ['Sonnenrad', 16, [['spitz', 360, 478, 16, 0, .95], ['spitz', 340, 440, 16, 1, .60], ['feld', 300, 345, 16, 0, 1], ['bogen', 220, 305, 16, 1, .95], ['blatt', 110, 262, 16, 0, .9], ['kugel', 205, 232, 16, 1], ['feld', 70, 112, 8, 0, 1], ['kugel', 0, 70, 1, 0]]],
    ['Rosenfenster', 12, [['rund', 330, 478, 12, 0, .98], ['kugel', 385, 450, 12, 0], ['blatt', 320, 400, 12, 1, .5], ['feld', 285, 325, 24, 0, 1], ['herz', 150, 290, 12, 1, .9], ['kugel', 238, 272, 12, 0], ['blatt', 65, 175, 12, 0, .9], ['kugel', 0, 68, 1, 0]]],
    ['Lotosteich', 9, [['welle', 410, 478, 18, 0, 1], ['blatt', 225, 440, 9, 1, .92], ['blatt', 190, 400, 9, 0, .85], ['kelch', 205, 330, 9, 1, .62], ['blatt', 95, 250, 9, 1, .9], ['blatt', 70, 205, 9, 0, .75], ['kugel', 0, 80, 1, 0]]],
    ['Ballsaal', 12, [['feld', 440, 478, 36, 0, 1], ['kelch', 300, 450, 12, 0, .95], ['kugel', 395, 430, 12, 1], ['raute', 285, 385, 12, 1, .55], ['bogen', 200, 305, 12, 0, .98], ['kugel', 222, 262, 12, 0], ['tropfen', 100, 200, 12, 1, .85], ['rund', 25, 118, 6, 0, .92]]],
    ['Wellenspiel', 10, [['welle', 370, 478, 10, 0, 1], ['welle', 280, 380, 10, 1, 1], ['kugel', 395, 440, 10, 1], ['welle', 190, 290, 10, 0, 1], ['kugel', 300, 340, 10, 0], ['tropfen', 85, 200, 10, 1, .85], ['blatt', 15, 105, 5, 0, .85]]],
    ['Schmetterlingsreigen', 8, [['feld', 435, 478, 16, 0, 1], ['herz', 265, 450, 8, 0, .90], ['herz', 300, 395, 8, 0, .48], ['tropfen', 300, 435, 8, 1, .36], ['herz', 150, 285, 8, 1, .88], ['kugel', 205, 245, 8, 1], ['blatt', 60, 200, 8, 0, .75], ['rund', 10, 80, 4, 0, .9]]],
    ['Klostergarten', 8, [['bogen', 370, 478, 16, 0, .96], ['feld', 330, 372, 16, 0, 1], ['kelch', 190, 335, 8, 0, .95], ['blatt', 195, 325, 8, 1, .45], ['rund', 85, 215, 8, 1, .92], ['kugel', 150, 188, 8, 1], ['blatt', 15, 110, 8, 0, .8]]],
    ['Diamant', 12, [['raute', 330, 478, 12, 0, .95], ['raute', 355, 450, 12, 0, .52], ['spitz', 335, 415, 12, 1, .5], ['raute', 220, 380, 12, 1, .82], ['raute', 120, 270, 12, 0, .82], ['raute', 55, 172, 12, 1, .80], ['raute', 10, 92, 6, 0, .9]]],
    ['Federkranz', 18, [['blatt', 260, 478, 18, 0, .95], ['blatt', 300, 440, 18, 0, .42], ['blatt', 180, 340, 18, 1, .92], ['kugel', 262, 288, 18, 1], ['blatt', 105, 225, 9, 0, .85], ['blatt', 90, 180, 9, 1, .6], ['kugel', 0, 92, 1, 0]]],
    ['Kirschblüte', 5, [['feld', 440, 478, 30, 0, 1], ['herz', 170, 445, 5, 0, .92], ['blatt', 250, 430, 5, 1, .30], ['herz', 215, 370, 5, 0, .50], ['blatt', 130, 300, 5, 1, .26], ['tropfen', 95, 215, 10, 0, .5], ['herz', 25, 135, 5, 1, .9], ['kugel', 0, 36, 1, 0]]],
    ['Nordlicht', 7, [['welle', 340, 478, 14, 0, 1], ['welle', 245, 350, 14, 1, 1], ['spitz', 250, 420, 7, 0, .42], ['spitz', 130, 262, 7, 1, .9], ['tropfen', 135, 235, 7, 0, .50], ['raute', 20, 150, 7, 0, .85], ['kugel', 0, 40, 1, 0]]],
    ['Muschelbank', 11, [['bogen', 385, 478, 22, 0, .95], ['rund', 270, 410, 11, 0, .95], ['blatt', 285, 395, 11, 0, .30], ['rund', 170, 300, 11, 1, .95], ['blatt', 185, 285, 11, 1, .32], ['rund', 75, 200, 11, 0, .92], ['kugel', 0, 84, 1, 0]]],
    ['Himmelskompass', 8, [['feld', 440, 478, 32, 0, 1], ['spitz', 90, 450, 8, 0, .62], ['spitz', 110, 350, 8, 1, .80], ['kugel', 370, 425, 8, 1], ['blatt', 210, 335, 8, 0, .26], ['raute', 120, 230, 8, 0, .42], ['rund', 25, 125, 8, 1, .9], ['kugel', 0, 45, 1, 0]]],
    ['Kronleuchter', 10, [['tropfen', 370, 478, 20, 0, .85], ['bogen', 300, 385, 10, 0, .96], ['kugel', 320, 352, 10, 0], ['kelch', 180, 310, 10, 1, .95], ['tropfen', 195, 285, 10, 0, .5], ['feld', 140, 182, 20, 0, 1], ['blatt', 20, 145, 10, 0, .88], ['kugel', 0, 40, 1, 0]]],
    ['Traumfänger', 13, [['feld', 425, 478, 26, 0, 1], ['blatt', 270, 430, 13, 0, .88], ['blatt', 270, 430, 13, 1, .42], ['kugel', 245, 292, 13, 1], ['spitz', 150, 260, 13, 0, .9], ['bogen', 95, 165, 13, 1, .95], ['kugel', 0, 98, 1, 0]]],
    ['Drachenauge', 9, [['spitz', 390, 478, 27, 0, .92], ['rund', 235, 405, 9, 0, .98], ['tropfen', 265, 380, 9, 0, .52], ['kugel', 290, 326, 9, 0], ['spitz', 245, 372, 9, 1, .35], ['blatt', 110, 262, 9, 1, .88], ['blatt', 90, 190, 9, 0, .5], ['kugel', 0, 95, 1, 0]]],
    ['Teppich aus Seide', 8, [['raute', 400, 478, 24, 0, .92], ['feld', 355, 405, 8, 0, 1], ['kelch', 205, 365, 8, 1, .92], ['tropfen', 225, 345, 8, 0, .52], ['raute', 130, 250, 8, 1, .60], ['kelch', 70, 200, 8, 0, .88], ['rund', 10, 90, 8, 1, .9]]],
    ['Glockenspiel', 12, [['kelch', 340, 478, 12, 0, .98], ['kugel', 432, 462, 12, 1], ['kelch', 225, 365, 12, 1, .98], ['kugel', 300, 330, 12, 0], ['kelch', 110, 250, 12, 0, .98], ['kugel', 178, 206, 12, 1], ['tropfen', 10, 125, 6, 0, .75]]],
    ['Ruhepol', 6, [['feld', 400, 478, 6, 0, 1], ['rund', 210, 420, 6, 1, .98], ['rund', 235, 360, 6, 1, .55], ['blatt', 190, 410, 6, 0, .30], ['rund', 80, 230, 6, 0, .95], ['kugel', 135, 195, 6, 0], ['rund', 10, 95, 3, 0, .9]]]
];

/** all fields of a pattern: [{ d, ring, nr, winkel, r }] ; first the ground */
export function felder(i) {
    const [, , R] = VORLAGEN[i], L = [{ d: `M0 -480A480 480 0 1 1 -.1 -480Z`, ring: 0, nr: 0, winkel: 0, r: 470 }];
    R.forEach(([f, a, b, n, halb, br], k) => { if (n === 1) { const r = b; L.push({ d: `M0 ${-r}A${r} ${r} 0 1 1 -.1 ${-r}Z`, ring: k + 1, nr: 0, winkel: 0, r: 0 }); return; } const d = FORM[f](a, b, w(n) * (br || .9)); for (let j = 0; j < n; j++) { const v = (j + (halb ? .5 : 0)) / n * TAU; L.push({ d: rot(d, Math.cos(v), Math.sin(v)), ring: k + 1, nr: j, winkel: v, r: (a + b) / 2 }); } });
    return L;
}
/** picture of a pattern as SVG text; farben: { index: '#hex' }; art: 'glas' | 'umriss' */
export function alsSvg(L, farben = {}, art = 'glas', groesse = 1000, striche = []) {
    const glas = art === 'glas', F = L.map((f, i) => `<path d="${f.d}" fill="${farben[i] || (glas ? (i ? '#efe9ff' : '#d9d2f0') : '#ffffff')}"${glas && !farben[i] ? ' fill-opacity=".16"' : ''}/>`).join('');
    const S = striche.map(s => `<path d="${s.d}" fill="none" stroke="${glas ? s.f : '#222'}" stroke-width="${glas ? s.b : 2}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return `<svg xmlns="${NS}" viewBox="-500 -500 1000 1000" width="${groesse}" height="${groesse}">${glas ? `<defs><radialGradient id="l" cx="42%" cy="36%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".50"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#140828" stop-opacity=".42"/></radialGradient><pattern id="s" width="210" height="170" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M0 20Q60 0 110 24T210 20M0 78Q50 96 120 70T210 78M0 140Q80 118 130 146T210 140" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="15"/><path d="M0 50Q70 34 120 56T210 50M0 110Q60 128 140 104T210 110" fill="none" stroke="#1c0c30" stroke-opacity=".40" stroke-width="13"/></pattern></defs>` : ''}<g stroke="${glas ? '#1c1428' : '#222'}" stroke-width="${glas ? 8 : 2.4}" stroke-linejoin="round">${F}</g>${glas ? `<circle r="480" fill="url(#s)" style="mix-blend-mode:soft-light"/>` : ''}${S}${glas ? `<circle r="480" fill="url(#l)"/><circle r="484" fill="none" stroke="#c8a058" stroke-width="12"/><circle r="490" fill="none" stroke="#fff0c8" stroke-width="2"/>` : ''}</svg>`;
}

/* every colour has its tone: hue = step of a pentatonic scale, brightness = octave */
const STUFEN = [0, 2, 4, 7, 9];
export function tonVon(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b), h = d < .04 ? 0 : (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6, okt = v < .45 ? 0 : v < .8 || d > .55 ? 1 : 2; return 61 + okt * 12 + STUFEN[Math.min(4, h * 5 | 0)]; }

/** interactive glass: puts the pattern into el and reports touches. o: { farbe(): hex, spiegeln(): bool, klang, geaendert() } */
export class Glas {
    constructor(el, i, o, stand) {
        this.el = el; this.i = i; this.o = o; this.L = felder(i); this.F = { ...((stand || {}).farben || {}) }; this.zurueck = []; this.vor = []; el.innerHTML = alsSvg(this.L, this.F).replace(/width="\d+" height="\d+"/, ''); this.svg = el.querySelector('svg'); this.pfade = [...this.svg.querySelectorAll('g')[0].children]; this.pfade.forEach((p, j) => { p.dataset.i = j; p.style.transition = 'fill .5s, fill-opacity .5s'; });
        for (const x of this.svg.children) { if (x !== this.pfade[0].parentNode) { x.style.pointerEvents = 'none'; } }
        let letzt = -1; const nimm = e => { const p = document.elementFromPoint(e.clientX, e.clientY), j = p && p.dataset ? +p.dataset.i : NaN; if (!(j >= 0) || j === letzt || !this.svg.contains(p)) { return; } letzt = j; this.faerbe(j, this.o.farbe()); };
        this.svg.onpointerdown = e => { e.preventDefault(); letzt = -1; this.zug = {}; try { this.svg.setPointerCapture(e.pointerId); } catch (f) { /* gone already */ } nimm(e); }; this.svg.onpointermove = e => { if (this.zug) { nimm(e); } }; this.svg.onpointerup = this.svg.onpointercancel = () => { if (this.zug && Object.keys(this.zug).length) { this.zurueck.push(this.zug); if (this.zurueck.length > 400) { this.zurueck.shift(); } this.vor = []; this.o.geaendert(); } this.zug = null; };
    }
    male(j) { const p = this.pfade[j], f = this.F[j]; p.setAttribute('fill', f || (j ? '#efe9ff' : '#d9d2f0')); if (f) { p.removeAttribute('fill-opacity'); } else { p.setAttribute('fill-opacity', '.16'); } }
    faerbe(j, f) { const g = this.L[j], alle = this.o.spiegeln() ? this.L.map((x, k) => x.ring === g.ring ? k : -1).filter(k => k >= 0) : [j], mitte = g.winkel; let neu = false; alle.sort((a, b) => Math.abs(this.L[a].winkel - mitte) - Math.abs(this.L[b].winkel - mitte)).forEach((k, n) => { if (this.F[k] === f) { return; } neu = true; if (this.zug && !(k in this.zug)) { this.zug[k] = this.F[k] || null; } this.F[k] = f; setTimeout(() => this.male(k), n * 28); }); if (neu) { this.o.klang.spiel(tonVon(f), { pan: Math.sin(g.winkel) * .6 }); } }
    schritt(von, nach) { const z = this[von].pop(); if (!z) { return; } const g = {}; for (const k in z) { g[k] = this.F[k] || null; if (z[k]) { this.F[k] = z[k]; } else { delete this.F[k]; } this.male(+k); } this[nach].push(g); this.o.geaendert(); }
    get voll() { return Object.keys(this.F).length / this.L.length; } stand() { return { farben: { ...this.F } }; } svgText(art) { return alsSvg(this.L, this.F, art); }
    /** music box: a ray of light turns once and lets the coloured fields sound */
    spieluhr(fertig) { return spieluhr(this.L.map((f, j) => ({ ...f, f: this.F[j] })).filter((f, j) => f.f && j), this.o.klang, (f, an) => { const p = this.pfade[f.k]; if (p) { p.style.filter = an ? 'brightness(1.7) saturate(1.3)' : ''; } }, fertig, this.L); }
}
function spieluhr(F, klang, zeig, fertig, L) {
    F.forEach(f => { f.k = L ? L.findIndex(x => x.d === f.d) : -1; }); const N = 24, S = Array.from({ length: N }, () => []); F.forEach(f => { const s = Math.round(((f.winkel / TAU + 1) % 1) * N) % N; S[s].push(f); });
    let i = 0, aus = false; const T = 300; const uhr = setInterval(() => { if (aus) { return; } if (i >= N * 2) { stopp(); klang.schluss(); fertig && fertig(); return; } const A = S[i % N].sort((a, b) => a.r - b.r), runde = i / N | 0, wahl = A.filter((f, k) => (k + runde) % 2 === 0 || A.length < 4).slice(0, 5); wahl.forEach((f, k) => { klang.spiel(tonVon(f.f), { glocke: true, warte: k * .045, laut: .7 - k * .09, pan: Math.sin(f.winkel) * .6 }); }); A.forEach(f => { zeig(f, true); setTimeout(() => zeig(f, false), T * 2.2); }); i++; }, T);
    const stopp = () => { aus = true; clearInterval(uhr); F.forEach(f => zeig(f, false)); }; return stopp;
}

/** free drawing with mirrors */
export class Zeichnung {
    constructor(el, o, stand) {
        this.el = el; this.o = o; this.n = (stand && stand.n) || 10; this.S = ((stand && stand.striche) || []).slice(); this.vor = []; el.innerHTML = `<svg xmlns="${NS}" viewBox="-500 -500 1000 1000"><defs><radialGradient id="lz" cx="42%" cy="36%" r="75%"><stop offset="0" stop-color="#3a2c68"/><stop offset="1" stop-color="#140e2c"/></radialGradient></defs><circle r="482" fill="url(#lz)"/><g class="hilf" stroke="#b8a4e8" stroke-opacity=".16" stroke-width="1.5"></g><g class="str" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><circle r="484" fill="none" stroke="#c8a058" stroke-width="12"/><circle r="490" fill="none" stroke="#fff0c8" stroke-width="2"/></svg>`;
        this.svg = el.firstChild; this.g = this.svg.querySelector('.str'); this.hilfe(); this.S.forEach(s => this.zeige(s)); const aktiv = new Map(), pkt = e => { const r = this.svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000 - 500, (e.clientY - r.top) / r.height * 1000 - 500]; };
        this.svg.onpointerdown = e => { e.preventDefault(); const p = pkt(e); if (Math.hypot(...p) > 478) { return; } try { this.svg.setPointerCapture(e.pointerId); } catch (f) { /* gone already */ } const s = { p: [p], f: o.farbe(), b: o.breite(), n: this.n, m: o.spiegeln() }; aktiv.set(e.pointerId, s); this.zeige(s); o.klang.spiel(tonVon(s.f), { laut: .5 }); s.ton = 0; };
        this.svg.onpointermove = e => { const s = aktiv.get(e.pointerId); if (!s) { return; } const p = pkt(e), l = s.p[s.p.length - 1], d = Math.hypot(p[0] - l[0], p[1] - l[1]), r = Math.hypot(...p); if (d < 5) { return; } if (r > 474) { p[0] *= 474 / r; p[1] *= 474 / r; } s.p.push(p.map(r1)); s.ton += d; if (s.ton > 130) { s.ton = 0; o.klang.spiel(tonVon(s.f) + [0, 2, 4, 7, 9, 12][(r / 80 | 0) % 6], { laut: .28, pan: p[0] / 700 }); } this.zeige(s); };
        this.svg.onpointerup = this.svg.onpointercancel = e => { const s = aktiv.get(e.pointerId); if (!s) { return; } aktiv.delete(e.pointerId); delete s.ton; this.S.push(s); this.vor = []; o.geaendert(); };
    }
    hilfe() { const g = this.svg.querySelector('.hilf'); g.innerHTML = Array.from({ length: this.n }, (_, i) => { const [x, y] = pol(478, i / this.n * TAU); return `<path d="M0 0L${r1(x)} ${r1(y)}"/>`; }).join('') + '<circle r="160" fill="none"/><circle r="320" fill="none"/>'; }
    pfad(s) { const p = s.p; if (p.length === 1) { return `M${p[0].map(r1).join(' ')}l.1 .1`; } let d = `M${p[0].map(r1).join(' ')}`; for (let i = 1; i < p.length - 1; i++) { d += `Q${p[i].map(r1).join(' ')} ${r1((p[i][0] + p[i + 1][0]) / 2)} ${r1((p[i][1] + p[i + 1][1]) / 2)}`; } return d + `L${p[p.length - 1].map(r1).join(' ')}`; }
    zeige(s) { if (!s.el) { Object.defineProperty(s, 'el', { value: document.createElementNS(NS, 'g'), enumerable: false, writable: true }); s.el.setAttribute('stroke', s.f); s.el.setAttribute('stroke-width', s.b); let h = ''; for (let i = 0; i < s.n; i++) { h += `<path transform="rotate(${r1(i / s.n * 3600) / 10})"/>`; if (s.m) { h += `<path transform="rotate(${r1(i / s.n * 3600) / 10}) scale(-1 1)"/>`; } } s.el.innerHTML = h; this.g.append(s.el); } const d = this.pfad(s); for (const p of s.el.children) { p.setAttribute('d', d); } }
    weg() { const s = this.S.pop(); if (s) { s.el.remove(); this.vor.push(s); this.o.geaendert(); } } wieder() { const s = this.vor.pop(); if (s) { this.S.push(s); this.g.append(s.el); this.o.geaendert(); } } leere() { while (this.S.length) { this.S.pop().el.remove(); } this.vor = []; this.o.geaendert(); }
    stand() { return { n: this.n, striche: this.S.map(s => ({ p: s.p, f: s.f, b: s.b, n: s.n, m: s.m })) }; }
    svgText(art) { return zeichnungSvg(this.stand(), art); }
    spieluhr(fertig) { const F = this.S.flatMap(s => Array.from({ length: s.n }, (_, i) => { const m = s.p[s.p.length >> 1]; return { f: s.f, winkel: (Math.atan2(m[0], -m[1]) + i / s.n * TAU + TAU * 2) % TAU, r: Math.hypot(...m), s, d: '' }; })); return spieluhr(F, this.o.klang, (f, an) => { f.s.el.style.filter = an ? 'brightness(1.6)' : ''; }, fertig); }
}
export function zeichnungSvg(z, art = 'glas', groesse = 1000) { const glas = art === 'glas', Z = new Zeichnung.Pfad(); return `<svg xmlns="${NS}" viewBox="-500 -500 1000 1000" width="${groesse}" height="${groesse}">${glas ? '<circle r="482" fill="#1c1440"/>' : ''}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${z.striche.map(s => { let h = ''; const d = Z.pfad(s); for (let i = 0; i < s.n; i++) { const a = r1(i / s.n * 3600) / 10; h += `<path d="${d}" transform="rotate(${a})"/>`; if (s.m) { h += `<path d="${d}" transform="rotate(${a}) scale(-1 1)"/>`; } } return `<g stroke="${glas ? s.f : '#222'}" stroke-width="${glas ? s.b : 2}">${h}</g>`; }).join('')}</g><circle r="484" fill="none" stroke="${glas ? '#c8a058' : '#222'}" stroke-width="${glas ? 12 : 2.4}"/></svg>`; }
Zeichnung.Pfad = class { pfad(s) { return Zeichnung.prototype.pfad.call(this, s); } };
