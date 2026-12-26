/* prinzessinnen.js - who they are, their cuts and how they are dressed at the beginning */
export const BEREICHE = { mieder: 'Oberteil', rock: 'Rock', unterrock: 'Unterrock', aermel: 'Ärmel', schulter: 'Schultern', guertel: 'Gürtel', borte: 'Borte', umhang: 'Umhang', handschuh: 'Handschuhe', schuhe: 'Schuhe', krone: 'Kopfschmuck', schmuck: 'Schmuck', haar: 'Haar', gesicht: 'Gesicht' };

/* petticoat shapes: radius by height */
export const REIF = {
    ball: [[0, .43], [.25, .39], [.5, .325], [.7, .26], [.85, .205], [.95, .17], [1.03, .135], [1.12, .10]], weit: [[0, .56], [.25, .52], [.5, .44], [.7, .36], [.85, .28], [.95, .22], [1.03, .16], [1.12, .10]],
    glocke: [[0, .52], [.3, .49], [.55, .43], [.72, .36], [.86, .28], [.97, .20], [1.05, .14], [1.12, .10]], a: [[0, .33], [.3, .27], [.6, .20], [.85, .15], [1.0, .12], [1.12, .09]], meer: [[0, .37], [.12, .30], [.26, .19], [.38, .135], [.5, .12], [1.12, .08]],
    schmal: [[0, .20], [.4, .15], [.8, .12], [1.12, .08]], empire: [[0, .32], [.4, .24], [.8, .165], [1.1, .125], [1.25, .10]], huefte: [[0, .34], [.3, .32], [.6, .29], [.8, .25], [.92, .20], [1.02, .14], [1.12, .10]]
};
const k = (stoff, f1, f2, mehr) => ({ stoff, f1, f2: f2 || f1, ...mehr }), mu = (muster, mf, mg = 1, mz = 0, ms = .92) => ({ muster, mf, mg, mz, md: 0, ms });
/* a long cut in one line each: names of the fields are explained in kleid.js (body) and tuch.js (cloth) */

export const PRINZESSINNEN = {
    schneewittchen: {
        name: 'Schneewittchen', gruppe: 'Märchen', satz: 'Winterwald, dunkler Samt und Pelz.', welt: 'winterwald', licht: 'morgen', klang: 'eis', haut: '#fce6de', wange: '#f0808e', auge: ['#1a1210', '#6a3e2a', '#e0a878'], blick: [.04, -.05], schmuckG: '',
        haar: { typ: 'halb', lang: .58, welle: 1.1, dichte: 11, saat: 3, scheitel: -.010, pony: { lang: .016, seit: .25 }, zoepfe: [{ art: 'kranz', y: .108, kipp: .010, dick: .011, hub: .024 }] },
        schnitte: [
            { name: 'Winterkönigin', aus: 'boot', reif: REIF.glocke, unten: { falten: 18, tiefe: .05, weite: 1.35 }, oben: { oeff: .42, plus: .034, falten: 20, weite: 1.3, schleppe: .55 }, aermel: { typ: 'eng', bis: .98 }, umhang: { lang: 1.9, hoch: 1.40 }, gurt: { hoch: .034 } },
            { name: 'Apfelblüte', aus: 'herz', reif: REIF.ball, unten: { falten: 20, tiefe: .06, weite: 1.3 }, aermel: { typ: 'puff', von: -.05, bis: .36, weit: .050 }, gurt: { hoch: .055, falten: 2, schleife: 1 } },
            { name: 'Schneeflocke', aus: 'hoch', taille: 1.105, spitz: .03, reif: REIF.a, unten: { falten: 16, tiefe: .045, weite: 1.05, schleppe: .45 }, aermel: { typ: 'trompete', bis: 1.0, weit: .055 }, gurt: { hoch: .026 }, umhang: { lang: 1.8, hoch: 1.40 } }
        ],
        start: { mieder: k('samt', '#a3122e', '#7a0c24', mu('flocken', '#f4d8a8', .8, 1)), rock: k('samt', '#8c1230', '#4c0a24', mu('flocken', '#f0d0a0', 1.3, 1)), unterrock: k('brokat', '#f6ece4', '#e8d4cc'), aermel: k('samt', '#a3122e', '#7a0c24'), schulter: k('satin', '#f6ece4'), guertel: k('satin', '#e8c884'), borte: { art: 'flocken', kante: 'pelz', f1: '#f4d49a', f2: '#ffffff' }, umhang: k('samt', '#5c0c26', '#f4e8e8'), handschuh: k('satin', '#ffffff'), schuhe: k('samt', '#7a0c24'), krone: { art: 'diadem', f1: '#f6e4c0', f2: '#e02848', f3: '#ffffff' }, schmuck: { art: 'tropfen', f1: '#f6e4c0', f2: '#e02848', f3: '#ffffff' }, haar: { f1: '#2a2028', f2: '#4a3440' }, gesicht: { f1: '#d42a48', f2: '#b07888' } }
    },
    dornroeschen: {
        name: 'Dornröschen', gruppe: 'Märchen', satz: 'Rosenhof, Spitze und ein langer Schlaf.', welt: 'rosenhof', licht: 'gold', klang: 'rose', haut: '#f9ddcc', wange: '#f08890', auge: ['#1c3020', '#4c8a58', '#d4f0b0'], blick: [-.05, -.10], lid: .30, schmuckG: 'blatt', schmuckF: '#ff9cb0',
        haar: { typ: 'offen', lang: .74, welle: 1.0, dichte: 8, saat: 11, vorn: [.40, .40], vornLang: .46, scheitel: 0, pony: { lang: .010, seit: -.2 } },
        schnitte: [
            { name: 'Rosenhecke', aus: 'schulterfrei', reif: REIF.ball, unten: { falten: 18, tiefe: .056 }, oben: { oeff: .46, falten: 22 }, aermel: { typ: 'tuch', tuch: true, ab: .30, lang: .46, spitz: .20 }, band: { hoch: .058 }, gurt: { hoch: .030 } },
            { name: 'Morgentau', aus: 'traeger', taille: 1.215, spitz: 0, reif: REIF.empire, unten: { falten: 24, tiefe: .038, weite: 1.0, schleppe: .4 }, gurt: { hoch: .040, falten: 2, schleife: 1 }, umhang: { hoch: 1.39, lang: 1.7, breit: .8 } },
            { name: 'Dornenkönigin', aus: 'vau', reif: REIF.meer, spitz: .06, unten: { falten: 13, tiefe: .052, weite: 1.05, schleppe: .65 }, aermel: { typ: 'eng', bis: .98 }, gurt: { hoch: .024 } }
        ],
        start: { mieder: k('spitze', '#e8a0ac', '#d47890'), rock: k('spitze', '#f4bcc0', '#d06a84'), unterrock: k('satin', '#fbe8dc', '#f0bcb4'), aermel: k('spitze', '#f8d0d0', '#f0a8b4'), schulter: k('satin', '#f6c4c4'), guertel: k('satin', '#c04868'), borte: { art: 'rosen', kante: 'bluete', f1: '#f2cc8c', f2: '#f07890' }, umhang: k('spitze', '#fbe4e0', '#f4b8c0'), handschuh: k('spitze', '#fbe8e4'), schuhe: k('satin', '#e08ca0'), krone: { art: 'blumen', f1: '#f2d49c', f2: '#f8a0b0', f3: '#e85878', f4: '#5c8a50' }, schmuck: { art: 'blueten', f1: '#f2d49c', f2: '#f8a0b0', f3: '#f07890', f4: '#5c8a50' }, haar: { f1: '#e6cda4', f2: '#fbeccc' }, gesicht: { f1: '#dc6478', f2: '#c87c80' } }
    },
    aschenputtel: {
        name: 'Aschenputtel', gruppe: 'Märchen', satz: 'Ballnacht, Glasperlen und eine Uhr.', welt: 'ballnacht', licht: 'laternen', klang: 'ball', haut: '#f8dcc8', wange: '#ee8478', auge: ['#241c14', '#8a6a34', '#ffdc94'], blick: [.05, .02], lach: .30, schmuckG: 'perlen', schmuckF: '#ffe8c0',
        haar: { typ: 'hoch', ziel: [0, .165, -.085], knoten: [{ ort: [0, .165, -.105], r: .048, dreh: 3.2 }], strahnen: 3, strahnLang: .16, kamm: { bausch: .015, vornBausch: 1.3 }, locken: [{ n: 4, von: 2.3, bis: 3.0, y: .03, lang: .17, r: .010, beide: true }], saat: 5 },
        schnitte: [
            { name: 'Mitternacht', aus: 'herz', reif: REIF.weit, unten: { falten: 20, tiefe: .064, weite: 1.55 }, band: { hoch: .054, y: 1.350 }, gurt: { hoch: .034, spitz: .02 }, handschuh: .40 },
            { name: 'Kupferglut', aus: 'neckholder', reif: REIF.a, spitz: .02, unten: { falten: 18, tiefe: .05, weite: 1.1 }, oben: { oeff: .60, plus: .024, falten: 18, tiefe: .06, weite: 1.05, schleppe: .9 }, gurt: { hoch: .040 } },
            { name: 'Glasperlenreigen', aus: 'karree', reif: REIF.ball, unten: { falten: 18, tiefe: .056, weite: 1.3 }, oben: { oeff: .5, lang: .60, hinten: .05, schleppe: 0, falten: 24, plus: .034, kurz: 1 }, aermel: { typ: 'puff', von: -.10, bis: .30, weit: .042 }, gurt: { hoch: .030 }, handschuh: .55 }
        ],
        start: { mieder: k('kristall', '#c87a4c', '#e8a868', mu('perlnetz', '#fff0d0', .8, 1)), rock: k('taft', '#d88a58', '#7c3428', mu('galaxie', '#ffe8c0', 1.2, 1)), unterrock: k('kristall', '#f4d8b4', '#d08c58'), aermel: k('organza', '#ffe4c4', '#f0b888'), schulter: k('organza', '#ffe8cc'), guertel: k('lame', '#f4c878'), borte: { art: 'sterne', kante: 'perlen', f1: '#ffdc9c', f2: '#fff4e4' }, umhang: k('tuell', '#ffe0b8', '#ffc890'), handschuh: k('satin', '#fbecd8'), schuhe: k('kristall', '#e4f0ff'), krone: { art: 'sterne', f1: '#ffe0a4', f2: '#fff4dc', f3: '#ffffff' }, schmuck: { art: 'collier', f1: '#ffe0a4', f2: '#fff0d4', f3: '#ffffff' }, haar: { f1: '#8c4c2c', f2: '#d08850' }, gesicht: { f1: '#d4604c', f2: '#c08850' } }
    },
    rapunzel: {
        name: 'Rapunzel', gruppe: 'Märchen', satz: 'Ein Turm, Laternen und Goldbrokat.', welt: 'laternenturm', licht: 'laternen', klang: 'laterne', haut: '#f9dcc6', wange: '#f08a80', auge: ['#1a2c38', '#3c7c94', '#c4ecf0'], blick: [-.02, -.06], lach: .28, schmuckG: '',
        haar: { typ: 'zurueck', ziel: [0, .045, -.105], zoepfe: [{ art: 'seite', seite: 1, lang: .92, dick: .030, x: .085 }], pony: { lang: .020, seit: .1 }, strahnen: 3, strahnLang: .22, kamm: { bausch: .016 }, saat: 9 },
        schnitte: [
            { name: 'Laternenfest', aus: 'karree', reif: REIF.ball, unten: { falten: 18, tiefe: .055, weite: 1.25 }, oben: { oeff: .40, falten: 22 }, aermel: { typ: 'puff', von: -.26, bis: .40, weit: .040, falten: 15, tuch: true, ab: .74, lang: .40 }, gurt: { hoch: .030 } },
            { name: 'Turmfräulein', aus: 'schulterfrei', taille: 1.20, spitz: 0, reif: REIF.empire, unten: { falten: 22, tiefe: .042, weite: 1.05, schleppe: .5 }, aermel: { typ: 'trompete', von: .06, bis: 1.0, weit: .06 }, gurt: { hoch: .032 } },
            { name: 'Sonnenhaar', aus: 'traeger', reif: REIF.weit, unten: { falten: 22, tiefe: .06, weite: 1.5 }, oben: { oeff: 1.2, plus: .034, falten: 14, lang: .95, weite: .8, schleppe: .5 }, gurt: { hoch: .055, falten: 2, schleife: 1 } }
        ],
        start: { mieder: k('brokat', '#8a5c9c', '#6c4484'), rock: k('brokat', '#a478b4', '#5c3878'), unterrock: k('brokat', '#f8dc94', '#e0a848'), aermel: k('chiffon', '#fbe8c0', '#f4c878'), schulter: k('satin', '#f8dc94'), guertel: k('lame', '#f0bc58'), borte: { art: 'lilien', kante: 'gold', f1: '#ffd67c', f2: '#fff0c8' }, umhang: k('chiffon', '#fbe8c0', '#f0b860'), handschuh: k('satin', '#fbeed8'), schuhe: k('brokat', '#c89850'), krone: { art: 'blaetter', f1: '#f8d484', f2: '#ffb84c', f3: '#ffffff', f4: '#c8a04c' }, schmuck: { art: 'tropfen', f1: '#f8d484', f2: '#ffb84c', f3: '#ffffff' }, haar: { f1: '#f2d898', f2: '#fff4d0' }, gesicht: { f1: '#e07068', f2: '#c49868' } }
    },
    meerjungfrau: {
        name: 'Die kleine Meerjungfrau', gruppe: 'Märchen', satz: 'Riff, Perlmutt und Schaumkronen.', welt: 'riff', licht: 'morgen', klang: 'wasser', haut: '#eccab6', wange: '#f08c88', auge: ['#0c2c38', '#1c8c94', '#a4f8e4'], blick: [.04, .06], schmuckG: 'perlen',
        haar: { typ: 'offen', lang: .80, welle: 1.5, dichte: 7.5, saat: 21, vorn: [.42, .10], vornLang: .42, scheitel: .02, fuelle: 1.15 },
        schnitte: [
            { name: 'Perlmuttschwinge', aus: 'herz', reif: REIF.meer, spitz: .05, unten: { falten: 15, tiefe: .07, weite: 1.25, schleppe: .7 }, umhang: { lang: 2.0, hoch: 1.34, breit: .75 }, gurt: { hoch: .026 } },
            { name: 'Schaumkrone', aus: 'neckholder', reif: REIF.ball, unten: { falten: 22, tiefe: .06, weite: 1.35 }, oben: { oeff: .8, plus: .030, falten: 20, weite: 1.1, schleppe: .9 }, gurt: { hoch: .030 } },
            { name: 'Korallenriff', aus: 'schulterfrei', reif: REIF.a, unten: { falten: 18, tiefe: .05, weite: 1.1, schleppe: .3 }, oben: { oeff: .55, lang: .48, hinten: .25, schleppe: .3, plus: .026, falten: 18, tiefe: .05, kurz: 1 }, band: { hoch: .055 }, aermel: { typ: 'tuch', tuch: true, ab: .32, lang: .5 }, gurt: { hoch: .026 } }
        ],
        start: { mieder: k('schuppen', '#7ce0d4', '#4c9cc8'), rock: k('schuppen', '#6cd4d0', '#8c84d8'), unterrock: k('perle', '#e4fff8', '#a4c8f0'), aermel: k('organza', '#dcfff6', '#b0dcf8'), schulter: k('perle', '#f0fff8'), guertel: k('perle', '#fff0e8'), borte: { art: 'muscheln', kante: 'perlen', f1: '#ffe8d0', f2: '#ffffff' }, umhang: k('organza', '#c4fff0', '#b8c8ff'), handschuh: k('organza', '#dcfff6'), schuhe: k('perle', '#e4fff8'), krone: { art: 'koralle', f1: '#ffe0c8', f2: '#7cf0e4', f3: '#ffffff', f4: '#ff8c84' }, schmuck: { art: 'perlen', f1: '#ffe8d8', f2: '#7cf0e4', f3: '#ffffff' }, haar: { f1: '#1c5c6c', f2: '#4cc4b8' }, gesicht: { f1: '#e07478', f2: '#58a8a8' } }
    },
    nofretete: {
        name: 'Nofretete', gruppe: 'Geschichte', satz: 'Hohe Krone, Faltenleinen und Morgenlicht.', welt: 'sonnenpalast', licht: 'gold', klang: 'nil', haut: '#b98563', wange: '#c8645c', auge: ['#140c08', '#4c2c18', '#c08850'], blick: [.02, 0], schmuckG: 'kohl', schmuckF: '#2c94a8',
        haar: { typ: 'zurueck', ziel: [0, .19, -.08], strahnen: 0, kamm: { bausch: .002, flaum: 0 } }, krone: { hoehe: 1 },
        schnitte: [
            { name: 'Sonnenkönigin', aus: 'wickel', taille: 1.215, spitz: 0, reif: REIF.schmal, unten: { falten: 34, tiefe: .030, ruhig: 1, weite: .85, schleppe: .3 }, aermel: { typ: 'tuch', tuch: true, ab: .22, lang: .52, spitz: .10 }, umhang: { lang: 1.75, hoch: 1.41 }, gurt: { hoch: .046, falten: 2 } },
            { name: 'Lotosteich', aus: 'traeger', taille: 1.105, spitz: 0, reif: REIF.schmal, unten: { falten: 30, tiefe: .034, ruhig: 1, weite: .85 }, oben: { oeff: .9, lang: .62, hinten: .1, schleppe: .1, plus: .018, falten: 26, tiefe: .03, ruhig: 1, weite: .7, kurz: 1 }, gurt: { hoch: .052 } },
            { name: 'Morgenstrahl', aus: 'gerade', taille: 1.215, spitz: 0, reif: REIF.a, unten: { falten: 38, tiefe: .034, ruhig: 1, weite: 1.05, schleppe: .6 }, umhang: { lang: 2.0, hoch: 1.36, breit: 1.0 }, gurt: { hoch: .040 } }
        ],
        start: { mieder: k('plissee', '#fff6e4', '#f8e4c0'), rock: k('plissee', '#fff6e6', '#f0d4a0'), unterrock: k('plissee', '#fff4e0', '#f4dcb0'), aermel: k('chiffon', '#fff8ea', '#f8e4c0'), schulter: k('plissee', '#fff6e4'), guertel: k('satin', '#c8382c', '#c8382c', mu('aegypten', '#f8cc60', .7, 1)), borte: { art: 'lotus', kante: 'gold', f1: '#f8c858', f2: '#fff4dc' }, umhang: k('chiffon', '#fff8ec', '#f8dca8'), handschuh: k('satin', '#f8e4c0'), schuhe: k('lame', '#f0c060'), krone: { art: 'helm', f1: '#f8c858', f2: '#e0503c', f3: '#ffffff', f4: '#1c5c9c' }, schmuck: { art: 'kragen', f1: '#f8c858', f2: '#1c84b0', f3: '#d8402c', f4: '#3c9464' }, haar: { f1: '#1c1418', f2: '#3c2c2c' }, gesicht: { f1: '#a84c3c', f2: '#c89040' } }
    },
    kleopatra: {
        name: 'Kleopatra', gruppe: 'Geschichte', satz: 'Nil bei Nacht, Goldstoff und Sterne.', welt: 'nil', licht: 'mond', klang: 'nil', haut: '#d3a07c', wange: '#d87468', auge: ['#101408', '#4c5c20', '#d8d068'], blick: [-.04, .02], schmuckG: 'kohl', schmuckF: '#d8a83c',
        haar: { typ: 'bob', bobEnde: -.110, breit: 1.35, strahnen: 0, saat: 4 }, krone: { y: .118 },
        schnitte: [
            { name: 'Nilkönigin', aus: 'neckholder', taille: 1.105, spitz: .03, reif: REIF.schmal, unten: { falten: 26, tiefe: .036, ruhig: 1, weite: .9, schleppe: .65 }, umhang: { lang: 2.1, hoch: 1.38 }, gurt: { hoch: .060, spitz: .03 } },
            { name: 'Alexandria', aus: 'vau', taille: 1.215, spitz: 0, reif: REIF.empire, unten: { falten: 22, tiefe: .040, weite: 1.0, schleppe: .5 }, gurt: { hoch: .034 }, umhang: { lang: 1.8, hoch: 1.40, breit: .7 } },
            { name: 'Goldene Barke', aus: 'gerade', reif: REIF.meer, spitz: .02, unten: { falten: 28, tiefe: .044, ruhig: 1, weite: 1.1, schleppe: .8 }, aermel: { typ: 'tuch', tuch: true, ab: .30, lang: .60 }, gurt: { hoch: .055 } }
        ],
        start: { mieder: k('lame', '#e8b450', '#f4d080'), rock: k('plissee', '#fff0d4', '#1c5c80'), unterrock: k('plissee', '#fff0d4', '#e8c078'), aermel: k('organza', '#ffe4a8', '#f0b860'), schulter: k('lame', '#e8b450'), guertel: k('schuppen', '#1c84a0', '#e8b450'), borte: { art: 'federn', kante: 'gold', f1: '#ffd060', f2: '#fff0c8' }, umhang: k('sterne', '#2c50a0', '#16285c'), handschuh: k('lame', '#e8b450'), schuhe: k('lame', '#e8b450'), krone: { art: 'sonne', f1: '#ffd060', f2: '#e84830', f3: '#ffffff' }, schmuck: { art: 'kragen', f1: '#ffd060', f2: '#1c94b8', f3: '#1c5c9c', f4: '#2c9c7c' }, haar: { f1: '#18141c', f2: '#2c2838' }, gesicht: { f1: '#b43c38', f2: '#3c94a0' } }
    },
    wu: {
        name: 'Kaiserin Wu', gruppe: 'Geschichte', satz: 'Päonien, Schärpen und Seide aus Luoyang.', welt: 'paeonien', licht: 'gold', klang: 'garten', haut: '#f8dcc6', wange: '#f07a78', auge: ['#1c0c08', '#5c2c1c', '#d89468'], blick: [0, -.02], schmuckG: 'perlen', schmuckF: '#ffd890', stirn: 'blume', stirnF: '#d8283c',
        haar: { typ: 'hoch', ziel: [0, .205, -.02], knoten: [{ ort: [0, .262, -.022], r: .058, ring: true, achse: [0, 0, 1], dreh: 3.2, breite: .24, n: 46 }, { ort: [0, .205, -.03], r: .044, dreh: 3 }], strahnen: 3, strahnLang: .15, kamm: { bausch: .018, vornBausch: 1.3 }, saat: 8 }, krone: { y: .150 },
        schnitte: [
            { name: 'Päonienkaiserin', aus: 'wickel', taille: 1.235, spitz: 0, reif: REIF.empire, unten: { falten: 24, tiefe: .040, weite: 1.1, schleppe: .3 }, oben: { oeff: .62, plus: .024, falten: 14, tiefe: .05, weite: .9, schleppe: 1.0 }, aermel: { typ: 'eng', bis: .55, tuch: true, ab: .60, lang: .60, spitz: .06, weite: 1.6 }, gurt: { hoch: .046 }, kragen: { typ: 'wickel', breit: .030 } },
            { name: 'Seidenstraße', aus: 'wickel', taille: 1.215, spitz: 0, reif: REIF.a, unten: { falten: 30, tiefe: .036, weite: 1.05 }, aermel: { typ: 'eng', bis: .98 }, umhang: { lang: 1.5, hoch: 1.37, breit: 1.05 }, gurt: { hoch: .036 }, kragen: { typ: 'wickel', breit: .026 } },
            { name: 'Himmelstor', aus: 'karree', taille: 1.235, spitz: 0, reif: REIF.ball, unten: { falten: 22, tiefe: .05, weite: 1.35 }, aermel: { typ: 'tuch', tuch: true, ab: .24, lang: .74, spitz: .05, weite: 1.7 }, gurt: { hoch: .060 }, umhang: { lang: 2.0, hoch: 1.40 } }
        ],
        start: { mieder: k('seide', '#fff0dc', '#ffe0c4', mu('blueten', '#e84c5c', .7)), rock: k('brokat', '#d8344c', '#8c1c3c', mu('kranich', '#ffd890', 1.6, 1)), unterrock: k('seide', '#ffb8a0', '#e85c54', mu('streifen', '#ffe4b8', 1, 0, .8)), aermel: k('seide', '#ffd8c0', '#e8545c', mu('wolken', '#fff0c8', 1.4, 1)), schulter: k('brokat', '#2c6c6c'), guertel: k('brokat', '#1c6c70', '#1c6c70', mu('wolken', '#ffd87c', .8, 1)), borte: { art: 'wolken', kante: 'gold', f1: '#ffd070', f2: '#fff0d8' }, umhang: k('chiffon', '#8cd8c8', '#ffd8a0'), handschuh: k('seide', '#fff0dc'), schuhe: k('brokat', '#c02c44'), krone: { art: 'phoenix', f1: '#ffd070', f2: '#e83850', f3: '#ff8c9c', f4: '#3cb0a0' }, schmuck: { art: 'collier', f1: '#ffd070', f2: '#3cc0a8', f3: '#ffffff' }, haar: { f1: '#1c161c', f2: '#342834' }, gesicht: { f1: '#d42840', f2: '#e88474' } }
    },
    marie: {
        name: 'Marie Antoinette', gruppe: 'Geschichte', satz: 'Rokoko, Schleifen und hohe Locken.', welt: 'rokoko', licht: 'morgen', klang: 'salon', haut: '#fbe4da', wange: '#f47c8c', auge: ['#1c2c48', '#5080b8', '#d8f0ff'], blick: [-.05, 0], lach: .28, schmuckG: '',
        haar: { typ: 'turm', turm: { hoch: .095, r: .090 }, strahnen: 3, strahnLang: .12, locken: [{ n: 3, von: 1.75, bis: 2.5, y: .02, lang: .15, r: .013, beide: true, breit: 1.3 }, { n: 2, von: 2.7, bis: 2.95, y: -.01, lang: .26, r: .013, beide: true, breit: 1.3 }], saat: 6 }, krone: { y: .140 },
        schnitte: [
            { name: 'Hofball', aus: 'karree', reif: REIF.huefte, spitz: .07, breit: .95, breitBis: .98, unten: { falten: 18, tiefe: .040, weite: 1.7 }, oben: { oeff: .52, plus: .032, falten: 18, tiefe: .05, weite: 1.75, schleppe: .7 }, aermel: { typ: 'eng', bis: .52, tuch: true, ab: .50, lang: .20, spitz: .08, weite: 1.6 }, gurt: { hoch: .020 } },
            { name: 'Trianon', aus: 'rund', taille: 1.150, spitz: 0, reif: REIF.a, unten: { falten: 30, tiefe: .05, weite: 1.25, schleppe: .2 }, aermel: { typ: 'schlitz', bis: .56, puffe: 3 }, gurt: { hoch: .070, falten: 3, schleife: 1 } },
            { name: 'Zuckerwerk', aus: 'schulterfrei', reif: REIF.glocke, breit: .35, unten: { falten: 20, tiefe: .06, weite: 1.6 }, oben: { oeff: .95, lang: .55, hinten: .25, schleppe: .2, plus: .040, falten: 26, tiefe: .08, weite: 1.4, kurz: 1 }, band: { hoch: .055 }, aermel: { typ: 'puff', von: .10, bis: .44, weit: .045 }, gurt: { hoch: .045, falten: 2, schleife: 1 } }
        ],
        start: { mieder: k('satin', '#a8d8d4', '#88c0c4', mu('rosenranke', '#f490a4', 1, 0)), rock: k('satin', '#b4e0dc', '#84bcc4', mu('rosenranke', '#f490a4', 1.8, 0)), unterrock: k('satin', '#fff0e8', '#ffd0cc', mu('rosen', '#f4a0ac', 1.6)), aermel: k('spitze', '#ffffff', '#fff0e8'), schulter: k('satin', '#ffd8d8'), guertel: k('satin', '#f8a4b4'), borte: { art: 'rosen', kante: 'ruesche', f1: '#f8d890', f2: '#fff4f0' }, umhang: k('spitze', '#ffffff', '#ffe4e0'), handschuh: k('spitze', '#ffffff'), schuhe: k('satin', '#f8a4b4'), krone: { art: 'federn', f1: '#f8d890', f2: '#a4ecf4', f3: '#ffb4c0', f4: '#8ab890' }, schmuck: { art: 'band', f1: '#f8d890', f2: '#a4ecf4', f3: '#f890a4' }, haar: { f1: '#ece0dc', f2: '#fff8f4' }, gesicht: { f1: '#e85470', f2: '#c4a0c4' } }
    },
    sisi: {
        phi: -.40, name: 'Sisi', gruppe: 'Geschichte', satz: 'Sterne im Haar und auf Tüll.', welt: 'kaiserball', licht: 'laternen', klang: 'walzer', haut: '#fae0d2', wange: '#ee8480', auge: ['#20140c', '#6c4828', '#e4b884'], blick: [-.10, .02], schmuckG: '',
        haar: { typ: 'zurueck', ziel: [0, .040, -.105], scheitel: 0, zoepfe: [{ art: 'kranz', y: .128, kipp: -.010, dick: .015, hub: .022 }, { art: 'hinten', y: .04, lang: .66, dick: .027 }], strahnen: 3, strahnLang: .13, kamm: { bausch: .015 }, saat: 2 },
        schnitte: [
            { name: 'Sternenball', aus: 'schulterfrei', reif: REIF.weit, hinten: .10, spitz: .06, unten: { falten: 22, tiefe: .062, weite: 1.7, schleppe: .75 }, band: { hoch: .070, falten: 5 }, gurt: { hoch: .022 } },
            { name: 'Ungarische Krönung', aus: 'karree', reif: REIF.glocke, spitz: .07, unten: { falten: 20, tiefe: .056, weite: 1.6, schleppe: .3 }, oben: { oeff: 1.25, plus: .026, falten: 12, weite: .8, schleppe: 1.1 }, aermel: { typ: 'puff', von: -.12, bis: .34, weit: .046 }, gurt: { hoch: .030 } },
            { name: 'Reitkleid im Mondlicht', aus: 'hoch', reif: REIF.a, spitz: .08, unten: { falten: 14, tiefe: .046, weite: 1.15, schleppe: .8 }, aermel: { typ: 'keule', bis: .98, weit: .030 }, kragen: { typ: 'steh' }, gurt: { hoch: .022 }, handschuh: .92 }
        ],
        start: { mieder: k('satin', '#ffffff', '#f0ecf4', mu('sterne', '#b4c4e8', .8, 1)), rock: k('tuell', '#ffffff', '#f4f0fa', mu('sterne', '#a8bce8', 1.25, 1)), unterrock: k('satin', '#ffffff', '#ece8f4'), aermel: k('tuell', '#ffffff', '#f0f0fa'), schulter: k('organza', '#ffffff'), guertel: k('satin', '#f4f0fa'), borte: { art: 'sterne', kante: 'spitze', f1: '#e8ecf4', f2: '#ffffff' }, umhang: k('tuell', '#ffffff', '#f0f0fa'), handschuh: k('satin', '#ffffff'), schuhe: k('satin', '#ffffff'), krone: { art: 'haarsterne', f1: '#f4f6ff', f2: '#ffffff', f3: '#ffffff' }, schmuck: { art: 'perlen', f1: '#f4f6ff', f2: '#dce8ff', f3: '#ffffff' }, haar: { f1: '#5c3420', f2: '#8c5838' }, gesicht: { f1: '#d86470', f2: '#b89888' } }
    },
    mondweberin: {
        name: 'Die Mondweberin', gruppe: 'Ausgedacht', satz: 'Sie webt das Mondlicht zu Stoff.', welt: 'mondsee', licht: 'mond', klang: 'mond', haut: '#f8dccf', auge: ['#1c1440', '#5f5ad6', '#c4dcff'], blick: [-.10, -.04], schmuckG: 'perlen',
        haar: { typ: 'offen', lang: .66, vorn: [.55, .15], vornLang: .44, welle: .8, saat: 7, zoepfe: [{ art: 'kranz', y: .124, kipp: .012, dick: .0125, hub: .036 }] },
        schnitte: [
            { name: 'Sternenschleppe', aus: 'herz', reif: REIF.ball, unten: { falten: 17 }, oben: { oeff: .34 }, band: { hoch: .064 }, aermel: { typ: 'tuch', tuch: true, ab: .40 }, umhang: { lang: 1.95 }, gurt: { hoch: .030 } },
            { name: 'Mondsichel', aus: 'neckholder', reif: REIF.meer, spitz: .02, unten: { falten: 12, tiefe: .05, weite: 1.05, schleppe: .6 }, umhang: { hoch: 1.33, lang: 2.0, breit: .7 }, gurt: { hoch: .026 } },
            { name: 'Nebelkleid', aus: 'boot', taille: 1.215, spitz: 0, reif: REIF.empire, unten: { falten: 22, tiefe: .035, weite: 1.0 }, oben: { oeff: .55, plus: .022, tiefe: .04, falten: 18, weite: .9, schleppe: .6 }, aermel: { typ: 'eng', bis: .52, tuch: true, ab: .5, lang: .5 }, gurt: { hoch: .034 } }
        ],
        start: { mieder: k('seide', '#c3cbff', '#aab4ff', mu('sternbild', '#fff2d0', 1, 1)), rock: k('seide', '#e3e6ff', '#7486e8'), unterrock: k('sterne', '#4650c4', '#262a92'), aermel: k('tuell', '#d4deff', '#f6e6ff'), schulter: k('perle', '#f1edff'), guertel: k('satin', '#e9dcff'), borte: { art: 'monde', kante: 'perlen', f1: '#ffdb9a', f2: '#ffffff' }, umhang: k('tuell', '#d4deff', '#f6e6ff'), handschuh: k('satin', '#e4e0ff'), schuhe: k('satin', '#d8d4ff'), krone: { art: 'mond', f1: '#f6e3bd', f2: '#8fb0ff', f3: '#ffffff' }, schmuck: { art: 'mond', f1: '#f6e3bd', f2: '#8fb0ff', f3: '#ffffff' }, haar: { f1: '#d9d0f6', f2: '#f7f0ff' }, gesicht: { f1: '#d8607c', f2: '#a77cc6' } }
    },
    nordlicht: {
        name: 'Die Nordlicht-Königin', gruppe: 'Ausgedacht', satz: 'Ihr Kleid fließt wie der Himmel im Norden.', welt: 'polarlicht', licht: 'nordlicht', klang: 'eis', haut: '#f4e0da', wange: '#e88ca4', auge: ['#082c34', '#1ca89c', '#c0fff0'], blick: [.02, .10], schmuckG: 'sterne', schmuckF: '#d8fff4',
        haar: { typ: 'offen', lang: .92, welle: .45, dichte: 6, saat: 13, vorn: [.30, .30], vornLang: .52, scheitel: 0 },
        schnitte: [
            { name: 'Polarschleier', aus: 'vau', reif: REIF.a, spitz: .06, unten: { falten: 18, tiefe: .05, weite: 1.15, schleppe: .3 }, oben: { oeff: .70, plus: .026, falten: 18, weite: 1.1, schleppe: 1.2 }, aermel: { typ: 'eng', bis: .50, tuch: true, ab: .48, lang: .72, spitz: .22 }, umhang: { lang: 2.3, hoch: 1.40 }, gurt: { hoch: .030, spitz: .02 } },
            { name: 'Eisfürstin', aus: 'hoch', reif: REIF.meer, spitz: .06, unten: { falten: 14, tiefe: .05, weite: 1.1, schleppe: .9 }, aermel: { typ: 'eng', bis: 1.0 }, kragen: { typ: 'steh', bis: 1.538, weit: .014 }, gurt: { hoch: .024 }, umhang: { lang: 2.2, hoch: 1.40 } },
            { name: 'Lichtwelle', aus: 'schulterfrei', reif: REIF.weit, unten: { falten: 22, tiefe: .062, weite: 1.6 }, band: { hoch: .060 }, aermel: { typ: 'tuch', tuch: true, ab: .34, lang: .62 }, gurt: { hoch: .030 } }
        ],
        start: { mieder: k('kristall', '#2c9c94', '#3c60b0'), rock: k('nordlicht', '#1c9c8c', '#7c4ce0'), unterrock: k('nordlicht', '#0c5c70', '#2cd8a8'), aermel: k('organza', '#b8fff0', '#c0b0ff'), schulter: k('perle', '#d8fff8'), guertel: k('perle', '#e8fff8'), borte: { art: 'flocken', kante: 'perlen', f1: '#d4fff4', f2: '#ffffff' }, umhang: k('tuell', '#a4ffe8', '#c8a8ff'), handschuh: k('satin', '#c8f4f0'), schuhe: k('perle', '#d8fff8'), krone: { art: 'eis', f1: '#e8fbff', f2: '#b0fff0', f3: '#ffffff' }, schmuck: { art: 'tropfen', f1: '#e8fbff', f2: '#6cf4d8', f3: '#ffffff' }, haar: { f1: '#e8eef4', f2: '#a8f0e0' }, gesicht: { f1: '#cc6c8c', f2: '#4cb0b0' } }
    },
    kirsch: {
        name: 'Die Kirschblüten-Fee', gruppe: 'Ausgedacht', satz: 'Wo sie geht, regnet es Blüten.', welt: 'kirschhain', licht: 'morgen', klang: 'garten', haut: '#fce4d8', wange: '#ff8098', auge: ['#3c1428', '#c0487c', '#ffc8dc'], blick: [.05, .0], lach: .34, schmuckG: 'blatt', schmuckF: '#ff9cbc',
        haar: { typ: 'offen', lang: .52, welle: .5, dichte: 9, saat: 17, pony: { lang: .032 }, vorn: [.28, .28], vornLang: .30, scheitel: 0, knoten: [{ ort: [.062, .172, -.02], r: .032, dreh: 3 }, { ort: [-.062, .172, -.02], r: .032, dreh: 3 }] },
        schnitte: [
            { name: 'Blütenregen', aus: 'herz', reif: REIF.weit, unten: { falten: 24, tiefe: .06, weite: 1.6 }, oben: { oeff: .9, lang: .62, hinten: .25, schleppe: .15, plus: .040, falten: 26, tiefe: .08, weite: 1.35, kurz: 1 }, aermel: { typ: 'puff', von: .04, bis: .36, weit: .048 }, gurt: { hoch: .050, falten: 2, schleife: 1 } },
            { name: 'Frühlingswind', aus: 'wickel', taille: 1.215, spitz: 0, reif: REIF.a, unten: { falten: 22, tiefe: .042, weite: 1.05, schleppe: .3 }, aermel: { typ: 'tuch', tuch: true, ab: .26, lang: .66, spitz: .05, weite: 1.5 }, gurt: { hoch: .070 }, kragen: { typ: 'wickel', breit: .028 }, umhang: { lang: 1.6, hoch: 1.39, breit: .8 } },
            { name: 'Knospe', aus: 'schulterfrei', reif: REIF.ball, unten: { falten: 18, tiefe: .056, weite: 1.35 }, oben: { oeff: .48, falten: 20, schleppe: .6 }, band: { hoch: .058 }, gurt: { hoch: .030 } }
        ],
        start: { mieder: k('blueten', '#ff9cb8', '#ffc8d4'), rock: k('blueten', '#ffb4c8', '#ff7ca0'), unterrock: k('tuell', '#fff0f4', '#ff9cc0', mu('kirsch', '#ff7ca4', 1.3)), aermel: k('chiffon', '#ffe4ec', '#ffb0c8'), schulter: k('blueten', '#ffd0dc'), guertel: k('satin', '#fff0f4', '#fff0f4'), borte: { art: 'blueten', kante: 'bluete', f1: '#ffdca8', f2: '#ffa8c0' }, umhang: k('tuell', '#ffd8e4', '#fff0f4'), handschuh: k('chiffon', '#fff0f4'), schuhe: k('satin', '#ff9cb8'), krone: { art: 'blumen', f1: '#ffe0b0', f2: '#ff9cb8', f3: '#ffa4c0', f4: '#8cb878' }, schmuck: { art: 'blueten', f1: '#ffe0b0', f2: '#ff9cb8', f3: '#ffa4c0', f4: '#8cb878' }, haar: { f1: '#e89cb0', f2: '#ffe0e8' }, gesicht: { f1: '#f05c7c', f2: '#f0a0b4' } }
    },
    tiefsee: {
        name: 'Die Tiefsee-Kaiserin', gruppe: 'Ausgedacht', satz: 'Unten, wo die Schleier leuchten.', welt: 'tiefsee', licht: 'nordlicht', klang: 'wasser', haut: '#7c4d3a', wange: '#b04858', auge: ['#081c30', '#1c74c8', '#7cfff0'], blick: [-.02, .02], schmuckG: 'sterne', schmuckF: '#7cffee',
        haar: { typ: 'hoch', ziel: [0, .185, -.055], zoepfe: [{ art: 'kranz', y: .150, kipp: 0, dick: .017, hub: .018 }], knoten: [{ ort: [0, .222, -.055], r: .062, dreh: 3.4, n: 50 }], strahnen: 2, strahnLang: .20, kamm: { bausch: .010 }, locken: [{ n: 5, von: 2.2, bis: 3.0, y: .0, lang: .40, r: .012, beide: true, dz: -.05 }], saat: 14 }, krone: { y: .142 },
        schnitte: [
            { name: 'Leuchtqualle', aus: 'neckholder', reif: REIF.glocke, unten: { falten: 16, tiefe: .05, weite: 1.5 }, oben: { oeff: .75, lang: .80, hinten: .2, plus: .034, falten: 28, tiefe: .085, weite: 1.4, schleppe: .8 }, umhang: { lang: 2.2, hoch: 1.38 }, gurt: { hoch: .036 } },
            { name: 'Abyssal', aus: 'vau', reif: REIF.meer, spitz: .07, unten: { falten: 14, tiefe: .06, weite: 1.2, schleppe: 1.0 }, aermel: { typ: 'eng', bis: .50, tuch: true, ab: .50, lang: .74, spitz: .24 }, gurt: { hoch: .026 } },
            { name: 'Perlentaucherin', aus: 'schulterfrei', taille: 1.105, reif: REIF.a, unten: { falten: 20, tiefe: .05, weite: 1.1, schleppe: .5 }, band: { hoch: .064 }, gurt: { hoch: .050, spitz: .02 }, umhang: { lang: 1.9, hoch: 1.33, breit: .8 }, handschuh: .50 }
        ],
        start: { mieder: k('schuppen', '#143c8c', '#1c94b0'), rock: k('organza', '#3cd8e8', '#7c5cf0'), unterrock: k('sterne', '#1450a0', '#081c50'), aermel: k('organza', '#7cfff0', '#8c7cff'), schulter: k('perle', '#c8fff8'), guertel: k('kristall', '#7cf4f0'), borte: { art: 'muscheln', kante: 'perlen', f1: '#8cfff0', f2: '#d8fffa' }, umhang: k('tuell', '#6cf0ff', '#a07cff'), handschuh: k('schuppen', '#143c8c', '#1c94b0'), schuhe: k('kristall', '#7cf4f0'), krone: { art: 'koralle', f1: '#c8fff4', f2: '#4cf4f0', f3: '#ffffff', f4: '#6c5cf0' }, schmuck: { art: 'collier', f1: '#c8fff4', f2: '#4cf4f0', f3: '#ffffff' }, haar: { f1: '#1c2444', f2: '#3c7cc0' }, gesicht: { f1: '#a43c60', f2: '#3cb0c0' } }
    },
    herbst: {
        name: 'Die Herbst-Prinzessin', gruppe: 'Ausgedacht', satz: 'Goldene Blätter, warmes Licht.', welt: 'goldwald', licht: 'gold', klang: 'wald', haut: '#c58f6c', wange: '#d86c54', auge: ['#28140c', '#a05c1c', '#ffcc6c'], blick: [.05, .08], lach: .28, schmuckG: 'blatt', schmuckF: '#f8b84c',
        haar: { typ: 'offen', lang: .60, welle: 1.7, dichte: 14, saat: 19, vorn: [.42, .20], vornLang: .38, scheitel: .015, fuelle: 1.35 },
        schnitte: [
            { name: 'Laubkönigin', aus: 'vau', reif: REIF.ball, unten: { falten: 18, tiefe: .056, weite: 1.25 }, oben: { oeff: .50, falten: 22, schleppe: 1.0 }, aermel: { typ: 'trompete', bis: 1.0, weit: .060 }, gurt: { hoch: .034 } },
            { name: 'Erntetanz', aus: 'schulterfrei', reif: REIF.weit, unten: { falten: 24, tiefe: .06, weite: 1.55, lang: .94 }, band: { hoch: .060 }, aermel: { typ: 'puff', von: .10, bis: .52, weit: .040 }, gurt: { hoch: .062, falten: 3, schleife: 1 } },
            { name: 'Waldgeist', aus: 'neckholder', reif: REIF.a, taille: 1.105, unten: { falten: 18, tiefe: .046, weite: 1.05, schleppe: .6 }, oben: { oeff: 1.0, lang: .7, hinten: .3, schleppe: .3, plus: .022, falten: 14, tiefe: .05, weite: .8, kurz: 1 }, umhang: { lang: 1.9, hoch: 1.37 }, gurt: { hoch: .040, spitz: .02 } }
        ],
        start: { mieder: k('blaetter', '#c8602c', '#e8983c'), rock: k('blaetter', '#d8782c', '#8c2c1c'), unterrock: k('taft', '#f4c468', '#b0541c'), aermel: k('samt', '#8c3c1c', '#c8642c'), schulter: k('blaetter', '#e8a03c'), guertel: k('lame', '#e8a848'), borte: { art: 'blaetter', kante: 'blatt', f1: '#ffd070', f2: '#d8702c' }, umhang: k('chiffon', '#ffc878', '#d8602c'), handschuh: k('samt', '#8c3c1c'), schuhe: k('samt', '#8c3c1c'), krone: { art: 'blaetter', f1: '#ffd070', f2: '#c82c2c', f3: '#ffffff', f4: '#d8782c' }, schmuck: { art: 'tropfen', f1: '#ffd070', f2: '#f07c2c', f3: '#ffffff' }, haar: { f1: '#7c2c1c', f2: '#d8782c' }, gesicht: { f1: '#b8483c', f2: '#d09040' } }
    }
};
export const REIHE = Object.keys(PRINZESSINNEN);
