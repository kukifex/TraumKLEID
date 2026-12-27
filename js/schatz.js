/* schatz.js - what belongs to the player: things won, things lent for a mission, and where the grey ones can be found. Ids: 'gruppe:name', dresses 'k:n-12', figures 'p:titania' */
import { START, KAPITEL } from './wege.js';
import { PRINZESSINNEN, REIHE } from './prinzessinnen.js';
import { SCHRANK, vomSchrank } from './schnitte.js';
import { STOFFE } from './stoff.js';
import { MUSTER, BORTEN } from './muster.js';
import { KRONEN, KETTEN } from './schmuck.js';
import { FLUEGEL, ZAUBER, BESATZ, VOLANTS } from './zier.js';
import { TIERE } from './tier.js';

const n = x => Array.isArray(x) ? x[0] : x && x.name || x;
/** kinds: [one of them, many of them, list] */
export const GRUPPEN = { p: ['Figur', 'Figuren', Object.fromEntries(REIHE.map(p => [p, PRINZESSINNEN[p].name]))], k: ['Kleid', 'Kleider', Object.fromEntries(SCHRANK.map(k => [k.id, k.name]))], stoff: ['Stoff', 'Stoffe', STOFFE], muster: ['Muster', 'Muster', MUSTER], borte: ['Stickerei', 'Stickereien', BORTEN], krone: ['Kopfschmuck', 'Kronen', KRONEN], schmuck: ['Kette', 'Ketten', KETTEN], fluegel: ['Flügel', 'Flügel', FLUEGEL], zauber: ['Zauber', 'Zauber', ZAUBER], besatz: ['Besatz', 'Besatz', BESATZ], volant: ['Volants', 'Volants', VOLANTS], tier: ['Begleiter', 'Begleiter', TIERE] };
const leer = k => !k || /^kein|^ohne/.test(k), eigen = id => { const m = /^k:(\w+)-0$/.exec(id); return m && PRINZESSINNEN[m[1]] ? 'p:' + m[1] : null; };          // her own first dress comes with the figure
export const ALLE = Object.entries(GRUPPEN).flatMap(([g, x]) => Object.keys(x[2]).filter(k => !leer(k)).map(k => g + ':' + k)).filter(id => !eigen(id));
let frei = new Set(TK.lies('schatz', null) || START), leihe = new Set(), alles = TK.lies('schatzalles', false);
const sichere = () => TK.merke('schatz', [...frei]);
export const schatz = {
    get alles() { return alles; }, set alles(x) { alles = !!x; TK.merke('schatzalles', alles); },
    hat: id => alles || frei.has(eigen(id) || id), da: (g, k) => leer(k) || schatz.hat(g + ':' + k) || leihe.has(eigen(g + ':' + k) || g + ':' + k), geliehen: (g, k) => !leer(k) && !schatz.hat(g + ':' + k) && leihe.has(eigen(g + ':' + k) || g + ':' + k),
    leihe: L => { leihe = new Set(L || []); }, get verliehen() { return [...leihe]; },
    /** keeps things for good; gives back only those that are new */
    gib: L => { const neu = L.map(id => eigen(id) || id).filter((id, i, A) => !frei.has(id) && A.indexOf(id) === i); neu.forEach(id => frei.add(id)); sichere(); return neu; },
    get offen() { return ALLE.filter(id => !frei.has(id)); }, get zahl() { return ALLE.filter(id => frei.has(id)).length; },
    vonVorn: () => { frei = new Set(START); alles = false; TK.merke('schatzalles', false); sichere(); },
    /** what lies in the wheel and in the presents: first of all what no mission gives */
    ziehe: (z, zufall = Math.random) => { const O = schatz.offen, frei2 = O.filter(id => !auftragVon(id)), P = frei2.length >= z ? frei2 : [...frei2, ...O.filter(id => auftragVon(id))], je = {}; P.forEach(id => { (je[id.split(':')[0]] = je[id.split(':')[0]] || []).push(id); }); const aus = []; while (aus.length < z && Object.values(je).some(l => l.length)) { const G = Object.keys(je).filter(g => je[g].length), g = G[zufall() * G.length | 0]; aus.push(je[g].splice(zufall() * je[g].length | 0, 1)[0]); } return aus; },
    name: id => { const [g, k] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)]; return n(GRUPPEN[g][2][k]) || k; }, art: id => { const g = id.slice(0, id.indexOf(':')); return GRUPPEN[g][0]; }
};
const WO = new Map(); KAPITEL.forEach((K, i) => K.auftraege.forEach((a, j) => a.gibt.forEach(id => { if (!WO.has(id)) { WO.set(id, [i, j]); } })));
export const auftragVon = id => WO.get(eigen(id) || id) || null; void vomSchrank;
