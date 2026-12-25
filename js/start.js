/* start.js - start screen, touch, colour wheel, history, performance; the same for both versions */
import { Klang } from './klang.js';
import { START } from './startwerte.js';

const $ = s => document.querySelector(s), klang = new Klang(), F = TK.frage;
const TEILE = { rock: 'Rock', mieder: 'Mieder', unterrock: 'Unterkleid', band: 'Schulter-band', schleier: 'Schleier', haar: 'Haar' }, STOFF = { seide: 'Seide', samt: 'Samt', perle: 'Perlmutt', sterne: 'Sterne' };
const PALETTEN = {
    Mondnacht: START,
    Rosenholz: { rock: { stoff: 'samt', f1: '#c98a94', f2: '#7a3450' }, mieder: { stoff: 'samt', f1: '#a35566', f2: '#a35566' }, unterrock: { stoff: 'seide', f1: '#f6dcd2', f2: '#e0a9a4' }, band: { stoff: 'perle', f1: '#fbe6e0', f2: '#fbe6e0' }, schleier: { f1: '#ffe2dc', f2: '#fff3e6' }, haar: { f1: '#b98468' } },
    Nordlicht: { rock: { stoff: 'perle', f1: '#c9fff0', f2: '#4fb9c4' }, mieder: { stoff: 'seide', f1: '#3fae9f', f2: '#3fae9f' }, unterrock: { stoff: 'sterne', f1: '#2aa58c', f2: '#3a3aa8' }, band: { stoff: 'seide', f1: '#dcfff4', f2: '#dcfff4' }, schleier: { f1: '#b8ffe9', f2: '#d9c8ff' }, haar: { f1: '#4a4668' } },
    Rubin: { rock: { stoff: 'samt', f1: '#b0143c', f2: '#5c0820' }, mieder: { stoff: 'samt', f1: '#8c1030', f2: '#8c1030' }, unterrock: { stoff: 'seide', f1: '#f3d9a4', f2: '#c98f3c' }, band: { stoff: 'seide', f1: '#f6e2ba', f2: '#f6e2ba' }, schleier: { f1: '#ffdccc', f2: '#ffeccc' }, haar: { f1: '#3c2824' } }
};
let A = null, art = null, teil = 'rock', topf = 'f1', stand = TK.lies('kleid', null) || JSON.parse(JSON.stringify(START)), verlauf = [], platz = -1, ort = null, ruhe = 0, laeuft = false, letzte = 0, hsv = [230, .2, 1];
const einst = Object.assign({ ton: true, musik: true, neig: false, guete: 'auto' }, TK.lies('einst', {}));
klang.an = einst.ton; klang.musik = einst.musik;

// ---------- colour
const hex = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(5) + f(3) + f(1); };
const lese = x => { const n = parseInt(x.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b); let h = d ? (v === r ? (g - b) / d + 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 % 360 : hsv[0]; return [h, v ? d / v : 0, v]; };
{ const c = $('#rad'), x = c.getContext('2d'), S = 440, d = x.createImageData(S, S); for (let j = 0; j < S; j++) { for (let i = 0; i < S; i++) { const a = i - S / 2 + .5, b = j - S / 2 + .5, r = Math.hypot(a, b) / (S / 2 - 1), k = (j * S + i) * 4, n = parseInt(hex((Math.atan2(b, a) * 57.2958 + 360) % 360, Math.min(1, Math.pow(r / .97, 1.15)), 1).slice(1), 16); d.data[k] = n >> 16; d.data[k + 1] = n >> 8 & 255; d.data[k + 2] = n & 255; d.data[k + 3] = Math.max(0, Math.min(255, (1 - r) * 440)); } } x.putImageData(d, 0, 0); }
function zeigeWerk() {
    const w = stand[teil]; hsv = lese(w[topf] || w.f1); const a = hsv[0] / 57.2958, r = Math.pow(hsv[1], 1 / 1.15) * 48.5; $('#punkt').style.left = 50 + Math.cos(a) * r + '%'; $('#punkt').style.top = 50 + Math.sin(a) * r + '%'; $('#punkt').style.background = w[topf]; $('#hell').value = hsv[2] * 100; $('#hell').style.setProperty('--voll', hex(hsv[0], hsv[1], 1));
    document.querySelectorAll('.teile button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === teil)); document.querySelectorAll('.stoffe button').forEach(b => b.setAttribute('aria-checked', b.dataset.s === w.stoff)); $('.stoffe').classList.toggle('aus', !w.stoff);
    const zwei = ['rock', 'unterrock', 'schleier'].includes(teil); $('#t2').style.visibility = zwei ? '' : 'hidden'; $('#t1').lastChild.data = zwei ? 'oben' : 'Farbe'; $('#t1 i').style.background = w.f1; $('#t2 i').style.background = w.f2 || w.f1; $('#t1').classList.toggle('an', topf === 'f1'); $('#t2').classList.toggle('an', topf === 'f2');
    $('#k-zurueck').disabled = platz < 1; $('#k-vor').disabled = platz >= verlauf.length - 1;
}
function schreibe() { const t = JSON.stringify(stand); if (verlauf[platz] !== t) { verlauf.length = platz + 1; verlauf.push(t); platz++; } TK.merke('kleid', stand); zeigeWerk(); }
function wechsle(neu) { const n = JSON.parse(neu); for (const b in n) { if (JSON.stringify(n[b]) !== JSON.stringify(stand[b])) { stand[b] = n[b]; A.setze(b, n[b], stelle(b)); } } klang.fliesse(); TK.merke('kleid', stand); zeigeWerk(); }
/** where the colour starts to run: last touch, otherwise somewhere on that part */
function stelle(b) { if (ort && ort.b === b) { return ort.o; } for (const [x, y] of { rock: [[.42, .62], [.40, .7], [.36, .75], [.62, .7]], unterrock: [[.5, .7], [.48, .6], [.56, .7], [.52, .8]], mieder: [[.47, .38], [.5, .36], [.45, .40], [.52, .34]], band: [[.46, .30], [.5, .31], [.54, .30]] }[b] || []) { const t = A.trifft(x, y); if (t && t.art === b) { return t.ort; } } return null; }
let zieht = false;
function farbe(h, s, v, live) { hsv = [h, s, v]; const w = stand[teil], x = hex(h, s, v), zwei = ['rock', 'unterrock', 'schleier'].includes(teil); if (zieht) { w[topf] = x; if (!zwei) { w.f2 = x; } A.faerbe(teil, w); } else { zieht = true; w[topf] = x; if (!zwei) { w.f2 = x; } A.setze(teil, w, stelle(teil)); klang.fliesse(); } if (!live) { zieht = false; schreibe(); } else { zeigeWerk(); } }

// ---------- build the tray
for (const t in TEILE) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = t; b.setAttribute('role', 'tab'); b.innerHTML = TEILE[t].replace('-', '&shy;'); b.onclick = () => { teil = t; topf = 'f1'; klang.tippe(.6); zeigeWerk(); wach(); }; $('.teile').append(b); }
for (const s in STOFF) { const b = document.createElement('button'); b.type = 'button'; b.dataset.s = s; b.setAttribute('role', 'radio'); b.innerHTML = `<img src="img/stoff-${s}.webp" alt="" width="96" height="96">${STOFF[s]}`; b.onclick = () => { if (!stand[teil].stoff) { return; } stand[teil].stoff = s; A.setze(teil, stand[teil], stelle(teil)); klang.fliesse(); schreibe(); wach(); }; $('.stoffe').append(b); }
for (const p in PALETTEN) { const b = document.createElement('button'), q = PALETTEN[p]; b.type = 'button'; b.innerHTML = `<i style="background:linear-gradient(90deg,${q.rock.f1},${q.rock.f2} 45%,${q.unterrock.f1} 55%,${q.unterrock.f2})"></i>${p}`; b.onclick = () => { ort = null; for (const t in q) { stand[t] = { ...q[t] }; A.setze(t, stand[t], stelle(t)); } klang.fliesse(); klang.rausche(.06, 2); schreibe(); wach(); }; $('.paletten').append(b); }
{ const k = $('.kreis'), nimm = (e, live) => { const r = k.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * 2 - 1, b = (e.clientY - r.top) / r.height * 2 - 1; farbe((Math.atan2(b, a) * 57.2958 + 360) % 360, Math.min(1, Math.pow(Math.min(1, Math.hypot(a, b) / .97), 1.15)), Math.max(.12, hsv[2]), live); wach(); }; let an = null; k.onpointerdown = e => { an = e.pointerId; k.setPointerCapture(an); nimm(e, true); }; k.onpointermove = e => { if (e.pointerId === an) { nimm(e, true); } }; k.onpointerup = k.onpointercancel = e => { if (e.pointerId === an) { an = null; zieht = false; schreibe(); } }; }
$('#hell').oninput = e => { farbe(hsv[0], hsv[1], e.target.value / 100, true); wach(); }; $('#hell').onchange = () => { zieht = false; schreibe(); };
$('#t1').onclick = () => { topf = 'f1'; zeigeWerk(); wach(); }; $('#t2').onclick = () => { topf = 'f2'; zeigeWerk(); wach(); };

// ---------- everything fades when nobody needs it
const DECK = ['#oben', '#werk', '#auftritt'];
function wach(ohneWerk) { ruhe = 0; $('#oben').classList.remove('weg'); $('#auftritt').classList.remove('weg'); if (!ohneWerk) { $('#werk').classList.remove('weg'); } $('#auftritt').classList.toggle('allein', $('#werk').classList.contains('weg')); platzMachen(); }
function schlafe() { DECK.forEach(d => $(d).classList.add('weg')); $('#auftritt').classList.add('allein'); platzMachen(); }
/** upright: the figure moves up while the tray is open */
function platzMachen() { if (!A) { return; } const w = $('#werk'), auf = !w.hidden && !w.classList.contains('weg') && innerHeight > innerWidth; A.sicht.untenZ = auf ? Math.min(.48, w.offsetHeight / innerHeight) : 0; }

// ---------- touching the picture
const finger = new Map(); let weg = 0, abstand = 0, nah0 = 0;
const B = $('#buehne');
B.addEventListener('pointerdown', e => { klang.start(); if (!A) { return; } B.setPointerCapture(e.pointerId); finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }); weg = 0; if (finger.size === 2) { const [a, b] = [...finger.values()]; abstand = Math.hypot(a.x - b.x, a.y - b.y); nah0 = A.sicht.nahZ; A.haltDreh(false); A.wind(null); } });
B.addEventListener('pointermove', e => {
    if (!A) { return; } const px = e.clientX / innerWidth, py = e.clientY / innerHeight; if (!einst.neig) { A.lichtNach(px * 2 - 1, py * 2 - 1); } const f = finger.get(e.pointerId); if (!f) { return; } const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; weg += Math.abs(dx) + Math.abs(dy);
    if (finger.size === 2) { const [a, b] = [...finger.values()]; A.sicht.nahZ = Math.max(0, Math.min(1, nah0 + (Math.hypot(a.x - b.x, a.y - b.y) - abstand) / 320)); return; }
    if (weg > 9) { A.haltDreh(true); A.dreheUm(dx * 5.2 / Math.min(innerWidth, 1100)); A.wind(px, py, dx * .22, -dy * .16); f.zuletzt = performance.now(); }
});
const los = e => { const f = finger.get(e.pointerId); if (!f) { return; } finger.delete(e.pointerId); if (!A) { return; } A.haltDreh(false); A.wind(null); if (e.type !== 'pointerup' || weg > 9 || performance.now() - f.t > 600 || finger.size) { return; }
    if (A.tanzt) { ende(); return; } const px = f.x / innerWidth, py = f.y / innerHeight, t = A.trifft(px, py); if (t) { teil = t.art; ort = { b: t.art, o: t.ort }; topf = ['rock', 'unterrock', 'schleier'].includes(teil) && topf === 'f2' ? 'f2' : 'f1'; klang.tippe(1 - py, px * 2 - 1); zeigeWerk(); wach(); } else if ($('#werk').classList.contains('weg')) { klang.tippe(1 - py, px * 2 - 1); wach(); } else { schlafe(); } };
B.addEventListener('pointerup', los); B.addEventListener('pointercancel', los); B.addEventListener('wheel', e => { e.preventDefault(); if (A) { A.sicht.nahZ = Math.max(0, Math.min(1, A.sicht.nahZ - e.deltaY * .0011)); } }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!A || $('#mehr').open) { return; } if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $(e.shiftKey ? '#k-vor' : '#k-zurueck').click(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (e.target.id !== 'hell') { A.dreheUm(e.key === 'ArrowLeft' ? -.4 : .4); } } else if (e.key === 'Escape') { if (A.tanzt) { ende(); } else { schlafe(); } } });

// ---------- buttons
$('#k-zurueck').onclick = () => { if (platz > 0) { wechsle(verlauf[--platz]); zeigeWerk(); wach(); } }; $('#k-vor').onclick = () => { if (platz < verlauf.length - 1) { wechsle(verlauf[++platz]); zeigeWerk(); wach(); } };
$('#k-nah').onclick = () => { A.sicht.nahZ = A.sicht.nahZ > .5 ? 0 : 1; klang.tippe(.8); wach(); };
$('#auftritt').onclick = () => { klang.start(); const d = klang.auftritt(); A.tanze(d); A.windstaerke(.8); schlafe(); fahrt = d; dauer = d; }; let fahrt = 0, dauer = 1;
function ende() { fahrt = 0; A.tanze(.01); A.windstaerke(.45); A.sicht.nahZ = A.sicht.hochZ = 0; wach(); }
$('#k-foto').onclick = async () => { A.zeichne(); const c = A.feld || $('#buehne canvas'); const bl = await new Promise(r => c.toBlob(r, 'image/png')); if (!bl) { return; } const name = 'TraumKLEID-Mondweberin.png', datei = new File([bl], name, { type: 'image/png' }); klang.tippe(.9); try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [datei] })) { await navigator.share({ files: [datei] }); return; } } catch (e) { if (e.name === 'AbortError') { return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
$('#k-heim').onclick = () => { laeuft = false; klang.seide(0); if (A) { A.ende(); A = null; } B.innerHTML = ''; DECK.forEach(d => { $(d).hidden = true; }); $('#start').hidden = false; requestAnimationFrame(() => $('#start').classList.remove('weg')); };
$('#k-mehr').onclick = () => { $('#e-ton').checked = einst.ton; $('#e-musik').checked = einst.musik; $('#e-neig').checked = einst.neig; $('#e-guete').value = einst.guete; $('#e-version').textContent = 'Stilprobe, Fassung ' + (window.FRISCH ? FRISCH.text() : TK.VERSION); $('#mehr').showModal(); }; $('#e-zu').onclick = () => $('#mehr').close();
const sichere = () => TK.merke('einst', einst); $('#e-ton').onchange = e => { einst.ton = e.target.checked; klang.schalte(einst.ton); sichere(); }; $('#e-musik').onchange = e => { einst.musik = e.target.checked; klang.schalteMusik(einst.musik); sichere(); }; $('#e-guete').onchange = e => { einst.guete = e.target.value; stufe = null; masse(); sichere(); };
$('#e-neu').onclick = () => { ort = null; for (const t in START) { stand[t] = { ...START[t] }; A.setze(t, stand[t], stelle(t)); } schreibe(); $('#mehr').close(); };
let neig0 = null; const neige = e => { if (!A || e.gamma === null) { return; } const o = (screen.orientation && screen.orientation.angle) || window.orientation || 0, q = o === 90 ? [e.beta, -e.gamma] : o === -90 || o === 270 ? [-e.beta, e.gamma] : [e.gamma, e.beta]; if (!neig0) { neig0 = q; } neig0 = neig0.map((v, i) => v + (q[i] - v) * .004); A.lichtNach(Math.max(-1.3, Math.min(1.3, (q[0] - neig0[0]) / 22)), Math.max(-1, Math.min(1, (q[1] - neig0[1]) / 26))); };
$('#e-neig').onchange = async e => { let an = e.target.checked; if (an && window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { try { an = await DeviceOrientationEvent.requestPermission() === 'granted'; } catch (f) { an = false; } } e.target.checked = einst.neig = an; neig0 = null; removeEventListener('deviceorientation', neige); if (an) { addEventListener('deviceorientation', neige); } else if (A) { A.lichtNach(0, 0); } sichere(); };
if (einst.neig) { if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { addEventListener('deviceorientation', neige); } else { einst.neig = false; } }      // iPadOS asks again in every session

// ---------- size and quality: the picture is measured and gets coarser or finer in steps
const STUFEN = [.8, 1, 1.25, 1.5, 1.75, 2]; let stufe = null, zeiten = [], summe = 0, gesperrt = 9, seit = 0;
function masse() { if (!A) { return; } const max = Math.min(2, devicePixelRatio || 1); if (stufe === null) { stufe = einst.guete === 'spar' ? 1 : einst.guete === 'hoch' ? 5 : 3; gesperrt = 9; } const d = Math.min(max, STUFEN[stufe]); A.groesse(innerWidth, innerHeight, d); A.qualitaet(stufe < 2 ? 0 : stufe < 4 ? 1 : 2); }
function messe(ms) { if (einst.guete !== 'auto') { return; } zeiten.push(ms); summe += ms; if (zeiten.length < 50 && (summe < 2500 || zeiten.length < 5)) { return; } const m = zeiten.sort((a, b) => a - b)[zeiten.length * .6 | 0]; summe = 0; zeiten = []; seit++; if (m > 19.5 && stufe > 0) { gesperrt = stufe; stufe--; seit = 0; masse(); } else if (m < 17.4 && seit > 8 && stufe + 1 < gesperrt && STUFEN[stufe] < (devicePixelRatio || 1)) { stufe++; seit = 0; masse(); } }
addEventListener('resize', () => { masse(); platzMachen(); });

let bilder = 0, sek = 0, ab = 0;
function schleife(t) {
    if (!laeuft) { return; } requestAnimationFrame(schleife); if (document.hidden) { letzte = t; ab = t + 1000; return; } const ms = Math.min(100, t - letzte), dt = Math.max(.001, Math.min(.05, ms / 1000)); letzte = t; if (t > ab) { messe(ms); }
    for (const f of finger.values()) { if (f.zuletzt && performance.now() - f.zuletzt > 70) { A.wind(null); f.zuletzt = 0; } }
    // the camera travels through the performance: near, slowly out, rising, near again
    if (fahrt > 0) { fahrt -= dt; const k = 1 - fahrt / dauer; A.sicht.nahZ = k < .10 ? .8 * k / .10 : k < .30 ? .8 : k < .78 ? 0 : .72; A.sicht.hochZ = .10 * Math.sin(k * 6.283); if (fahrt <= 0) { ende(); } }
    A.tick(dt); A.zeichne(); klang.seide(Math.abs(A.drehtempo) * .55); ruhe += dt; if (ruhe > 7 && !finger.size && !zieht && !$('#mehr').open && !$('#oben').classList.contains('weg')) { schlafe(); }
    if (F.get('bildrate')) { bilder++; sek += ms; if (sek > 500) { const i = A.info(); $('#rate').hidden = false; $('#rate').textContent = `${(bilder * 1000 / sek).toFixed(0)} Bilder/s  Stufe ${STUFEN[stufe]}  Tuch ${(i.simMs || 0).toFixed(1)} ms\nAufrufe ${i.aufrufe}  Dreiecke ${((i.dreiecke || 0) / 1e6).toFixed(2)} Mio`; bilder = sek = 0; } }
}

async function oeffne(f) {
    klang.start(); $('#laden').hidden = false; $('#laden').classList.remove('weg'); const schritt = x => { $('#lauf').style.strokeDashoffset = 100 - x * 100; }; schritt(.04); await new Promise(r => setTimeout(r, 60));
    try {
        const feld = document.createElement('canvas'); B.innerHTML = ''; B.append(feld); feld.addEventListener('webglcontextlost', e => { e.preventDefault(); if (laeuft) { location.reload(); } }); const opt = { feld, start: JSON.parse(JSON.stringify(stand)), schritt, frage: F, festhalten: !!F.get('test') };
        A = f === 'a' ? await (await import('./fassung-a.js')).machFassungA(opt) : await (await import('./fassung-b.js')).machFassungB(opt); art = f; if (!A.feld) { A.feld = feld; }
        stufe = null; masse(); A.blende(1); schritt(1); $('#start').classList.add('weg'); if (!verlauf.length) { schreibe(); } zeigeWerk(); DECK.forEach(d => { $(d).hidden = false; }); schlafe(); laeuft = true; letzte = performance.now(); ab = letzte + 2200; A.sicht.nah = .5; A.sicht.nahZ = 0; requestAnimationFrame(schleife);
        setTimeout(() => { $('#laden').classList.add('weg'); }, 250); setTimeout(() => { $('#laden').hidden = true; $('#start').hidden = true; if (laeuft) { wach(); } }, 1600);
    } catch (e) { TK.fehler.push(String(e && e.message || e)); A = null; laeuft = false; $('#laden p').textContent = 'Das Bild konnte nicht geladen werden. Bitte die Seite neu laden.'; console.error(e); }
}
document.querySelectorAll('.karte').forEach(k => { k.onclick = () => oeffne(k.dataset.f); });
document.addEventListener('visibilitychange', () => { klang.pause(document.hidden); letzte = performance.now(); });
if (F.get('demo')) { oeffne(F.get('demo')); }
FRISCH.start({ version: TK.VERSION, ruhig: () => !laeuft && $('#laden').hidden, zeigen: () => !laeuft });
// for playing without internet: the big files one by one, with pauses, and not while a new version is on its way
function holeEine() {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller; if (!sw || !['aktuell', 'offline'].includes(FRISCH.zustand) || !$('#laden').hidden) { return void setTimeout(holeEine, 3000); }
    const k = new MessageChannel(); k.port1.onmessage = e => { if (e.data !== 0) { setTimeout(holeEine, e.data < 0 ? 30000 : 900); } }; sw.postMessage('eine', [k.port2]);
}
if (location.protocol === 'https:') { setTimeout(holeEine, 5000); }
TK.pruef = { get A() { return A; }, get stand() { return stand; }, klang, get stufe() { return stufe; }, get platz() { return platz; } };
