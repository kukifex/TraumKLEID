/* TraumKLEID - sw.js: offline. Program files are stored at installation, a new version replaces them. Pictures, models and libraries (GROSS)
   have a checksum: they come after the start and stay until exactly that file changes.
   VERSION, STAND and the list are written by tools\Update-Dateilisten.ps1 - do not edit by hand. */
var VERSION = '1.0.0';
var STAND = '4831ef8105';
var KERN = 'traumkleid-' + VERSION + '-' + STAND;
var LAGER = 'traumkleid-gross';
var GROSS = {
    /* GROSS-ANFANG */
    'img/app-180.png': '91f7bc34',
    'img/app-192.png': '09503269',
    'img/app-512.png': 'c33a649a',
    'img/app-maske-512.png': 'c33a649a',
    'img/dame/aschenputtel.webp': '2b12822c',
    'img/dame/dornroeschen.webp': 'a790fc09',
    'img/dame/herbst.webp': '21376c98',
    'img/dame/kirsch.webp': 'eb04fc77',
    'img/dame/kleopatra.webp': 'c7d8e063',
    'img/dame/marie.webp': 'dbd9adb0',
    'img/dame/meerjungfrau.webp': '6a0862ec',
    'img/dame/mondweberin.webp': '4d12c214',
    'img/dame/nofretete.webp': '81fc27ba',
    'img/dame/nordlicht.webp': '1c869b9d',
    'img/dame/rapunzel.webp': '10cc8783',
    'img/dame/schneewittchen.webp': '5da1e64f',
    'img/dame/sisi.webp': 'd63c8bbb',
    'img/dame/tiefsee.webp': '8c4f45f1',
    'img/dame/wu.webp': 'f9aa75b4',
    'img/schnitt/aschenputtel-0.webp': 'c8fca8c5',
    'img/schnitt/aschenputtel-1.webp': 'e044254d',
    'img/schnitt/aschenputtel-2.webp': 'b3e978b6',
    'img/schnitt/dornroeschen-0.webp': '5771eb28',
    'img/schnitt/dornroeschen-1.webp': 'c7c0f9db',
    'img/schnitt/dornroeschen-2.webp': '9026075a',
    'img/schnitt/herbst-0.webp': 'b39bd665',
    'img/schnitt/herbst-1.webp': 'f6bec1b4',
    'img/schnitt/herbst-2.webp': '39fa608d',
    'img/schnitt/kirsch-0.webp': 'fb8b2556',
    'img/schnitt/kirsch-1.webp': 'dea0f33c',
    'img/schnitt/kirsch-2.webp': '70d01cfc',
    'img/schnitt/kleopatra-0.webp': '9798b73e',
    'img/schnitt/kleopatra-1.webp': '40aea3e3',
    'img/schnitt/kleopatra-2.webp': 'd013fad1',
    'img/schnitt/marie-0.webp': '460418ec',
    'img/schnitt/marie-1.webp': '43641ad3',
    'img/schnitt/marie-2.webp': '139057db',
    'img/schnitt/meerjungfrau-0.webp': '31e32de5',
    'img/schnitt/meerjungfrau-1.webp': '1a8c91cb',
    'img/schnitt/meerjungfrau-2.webp': '4ac585f9',
    'img/schnitt/mondweberin-0.webp': '13d0c812',
    'img/schnitt/mondweberin-1.webp': '465cde83',
    'img/schnitt/mondweberin-2.webp': '24d42aeb',
    'img/schnitt/nofretete-0.webp': 'f16a445d',
    'img/schnitt/nofretete-1.webp': 'e80268fa',
    'img/schnitt/nofretete-2.webp': 'd803effe',
    'img/schnitt/nordlicht-0.webp': '4585424d',
    'img/schnitt/nordlicht-1.webp': 'aab3e7a3',
    'img/schnitt/nordlicht-2.webp': '9b1a206d',
    'img/schnitt/rapunzel-0.webp': 'a0fc6558',
    'img/schnitt/rapunzel-1.webp': 'd7817632',
    'img/schnitt/rapunzel-2.webp': '079b7fb4',
    'img/schnitt/schneewittchen-0.webp': '0456e9a1',
    'img/schnitt/schneewittchen-1.webp': '948cdbf7',
    'img/schnitt/schneewittchen-2.webp': 'b0865a58',
    'img/schnitt/sisi-0.webp': 'bee81d35',
    'img/schnitt/sisi-1.webp': '1ef7018d',
    'img/schnitt/sisi-2.webp': 'e2e6c7a4',
    'img/schnitt/tiefsee-0.webp': '4de4bd85',
    'img/schnitt/tiefsee-1.webp': 'be6ea10c',
    'img/schnitt/tiefsee-2.webp': '9690a31e',
    'img/schnitt/wu-0.webp': 'e69b5f55',
    'img/schnitt/wu-1.webp': '1ee543e0',
    'img/schnitt/wu-2.webp': '4ae100aa',
    'img/stoff-blaetter.webp': 'a4a9cb9b',
    'img/stoff-blueten.webp': '1e7028e1',
    'img/stoff-brokat.webp': 'bb90d5de',
    'img/stoff-chiffon.webp': 'cad04bc5',
    'img/stoff-kristall.webp': 'c94d5a03',
    'img/stoff-lame.webp': '2d72e85c',
    'img/stoff-nordlicht.webp': 'd2785bff',
    'img/stoff-organza.webp': '49b23945',
    'img/stoff-perle.webp': '64d9c31f',
    'img/stoff-plissee.webp': 'fd7937a5',
    'img/stoff-samt.webp': 'cf274321',
    'img/stoff-satin.webp': '517ca242',
    'img/stoff-schuppen.webp': '36487cb5',
    'img/stoff-seide.webp': '2dfdc4f0',
    'img/stoff-spitze.webp': '23f6dc37',
    'img/stoff-sterne.webp': 'b8b855cd',
    'img/stoff-taft.webp': '3e3ab016',
    'img/stoff-tuell.webp': '2f592d9a',
    'img/tor-galerie.webp': '6405839c',
    'img/tor-kleid.webp': 'f96e573c',
    'img/tor-mandala.webp': '877cf339',
    'lib/three-LICENSE.txt': '8b378ebe',
    'lib/three.core.js': 'd1b39908',
    'lib/three.module.js': '39285d39',
    'modelle/figuren/aschenputtel.bin': '47e515c1',
    'modelle/figuren/dornroeschen.bin': '61e2d771',
    'modelle/figuren/herbst.bin': '5c409fc6',
    'modelle/figuren/kirsch.bin': 'e23627f3',
    'modelle/figuren/kleopatra.bin': 'ed900a1c',
    'modelle/figuren/marie.bin': 'cf538bda',
    'modelle/figuren/meerjungfrau.bin': '98cfccf4',
    'modelle/figuren/mondweberin.bin': '36f57096',
    'modelle/figuren/nofretete.bin': '8796c579',
    'modelle/figuren/nordlicht.bin': 'b753795d',
    'modelle/figuren/rapunzel.bin': 'b3fe7dcb',
    'modelle/figuren/schneewittchen.bin': 'f4ebd971',
    'modelle/figuren/sisi.bin': 'e4fc14cd',
    'modelle/figuren/tiefsee.bin': 'e84c15eb',
    'modelle/figuren/wu.bin': '86edd0ab',
    'modelle/grund.bin': 'abdaac72',
    'modelle/LIZENZ.md': '3c69530e',
    'modelle/stein.webp': '736d1042'
    /* GROSS-ENDE */
};
var LISTE = [
    /* LISTE-ANFANG */
    './',
    'css/app.css',
    'js/arbeiter.js',
    'js/atelier.js',
    'js/auswahl.js',
    'js/bild.js',
    'js/frisch.js',
    'js/gesicht.js',
    'js/haar.js',
    'js/kern.js',
    'js/klang.js',
    'js/kleid.js',
    'js/koerper.js',
    'js/mandala.js',
    'js/muster.js',
    'js/nutzung-app.js',
    'js/nutzung.js',
    'js/prinzessinnen.js',
    'js/schmuck.js',
    'js/speicher.js',
    'js/start.js',
    'js/stoff.js',
    'js/tuch.js',
    'js/welt.js',
    'js/weltbild.js',
    'js/welten.js',
    'kukifex.json',
    'manifest.webmanifest'
    /* LISTE-ENDE */
];

self.addEventListener('install', function (ev) {
    ev.waitUntil(caches.open(KERN).then(function (c) { return c.addAll(LISTE.map(function (u) { return new Request(u, { cache: 'reload' }); }));   // past the browser cache: never mix files of two versions
    }).then(function () { return self.skipWaiting(); }));
});
// after the start: fetch the big files that are missing, drop those that no longer belong to this version
function adresse(n) { return new URL(n + '?h=' + GROSS[n], self.registration.scope).href; }
// The page asks for one missing file at a time (js/start.js) and stops as soon as a new version is announced: the browser puts a new
// worker off while the old one is busy, and all big files in one go would keep it busy for a long time.
self.addEventListener('message', function (ev) {
    if (ev.data === 'nachladen') { ev.waitUntil(aufraeumen()); }
    if (ev.data === 'eine') { ev.waitUntil(eineHolen().catch(function () { return -1; }).then(function (rest) { if (ev.ports[0]) { ev.ports[0].postMessage(rest); } })); }
});
function aufraeumen() {
    var soll = Object.keys(GROSS).map(adresse);
    return caches.open(LAGER).then(function (c) { return c.keys().then(function (da) { return Promise.all(da.filter(function (r) { return soll.indexOf(r.url) < 0; }).map(function (r) { return c.delete(r); })); }); }).catch(function () { /* next time */ });
}
function eineHolen() {      // -> number of files still missing
    return caches.open(LAGER).then(function (c) { return c.keys().then(function (da) {
        var hat = da.map(function (r) { return r.url; }), fehlt = Object.keys(GROSS).map(adresse).filter(function (u) { return hat.indexOf(u) < 0; });
        return fehlt.length ? c.add(fehlt[0]).then(function () { return fehlt.length - 1; }) : 0;
    }); });
}
self.addEventListener('activate', function (ev) {
    var gabAlte = false;
    ev.waitUntil(caches.keys().then(function (namen) {
        return Promise.all(namen.map(function (n) {
            if (n !== KERN && n !== LAGER && n.indexOf('traumkleid-') === 0) { gabAlte = true; return caches.delete(n); }
        }));
    }).then(function () { return self.clients.claim(); }).then(function () { return gabAlte ? alteSeiten() : null; }));
});
// Pages of versions before frisch.js do not know how to renew themselves: whoever does not answer is loaded again, once.
function alteSeiten() {
    return self.clients.matchAll({ type: 'window' }).then(function (l) {
        return Promise.all(l.map(function (s) {
            return new Promise(function (ok) {
                var k = new MessageChannel(), uhr = setTimeout(function () { try { if (s.navigate) { s.navigate(s.url).catch(function () { /* next start */ }); } } catch (e) { /* next start */ } ok(); }, 1500);
                k.port1.onmessage = function () { clearTimeout(uhr); ok(); };
                s.postMessage({ frisch: 'neu' }, [k.port2]);
            });
        }));
    });
}
self.addEventListener('fetch', function (ev) {
    var anfrage = ev.request;
    if (anfrage.method !== 'GET') { return; }
    var url = new URL(anfrage.url);
    if (url.origin !== self.location.origin || /\/sw\.js$/.test(url.pathname)) { return; }      // sw.js = the question for a new version
    var name = decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length));
    if (GROSS[name]) {
        var u = adresse(name);
        ev.respondWith(caches.open(LAGER).then(function (c) { return c.match(u).then(function (t) { return t || fetch(u).then(function (a) { if (a.status === 200) { c.put(u, a.clone()); } return a; }); }); }));
        return;
    }
    ev.respondWith(caches.match(anfrage, { ignoreSearch: true }).then(function (treffer) {
        if (treffer) { return treffer; }
        return fetch(anfrage).then(function (antwort) {
            if (antwort && antwort.status === 200 && antwort.type === 'basic') {
                var kopie = antwort.clone();
                caches.open(KERN).then(function (c) { c.put(anfrage, kopie); });
            }
            return antwort;
        });
    }));
});
