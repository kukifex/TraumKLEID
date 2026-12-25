/* TraumKLEID - sw.js: offline. Program files are stored at installation, a new version replaces them. Pictures, models and libraries (GROSS)
   have a checksum: they come after the start and stay until exactly that file changes.
   VERSION, STAND and the list are written by tools\Update-Dateilisten.ps1 - do not edit by hand. */
var VERSION = '0.1.2';
var STAND = '867b589fc6';
var KERN = 'traumkleid-' + VERSION + '-' + STAND;
var LAGER = 'traumkleid-gross';
var GROSS = {
    /* GROSS-ANFANG */
    'gemalt/farbe.webp': '9f21d3a3',
    'gemalt/form.webp': '48d74c17',
    'gemalt/gold.webp': 'b034b74f',
    'gemalt/himmel.webp': '206bab70',
    'gemalt/linie.webp': '2d3fe478',
    'gemalt/rahmen.webp': '6380ffef',
    'gemalt/teil.webp': 'cdae8c29',
    'gemalt/tuell.webp': '79d80197',
    'gemalt/wolken.webp': 'e116891a',
    'gemalt/zier.webp': '1d7948fe',
    'img/app-180.png': '242641cb',
    'img/app-192.png': 'f585afdd',
    'img/app-512.png': '19343a3f',
    'img/app-maske-512.png': 'fda8ba3c',
    'img/karte-a.webp': 'a41bf4ce',
    'img/karte-b.webp': '23b85873',
    'img/stoff-perle.webp': '0a1bf3f0',
    'img/stoff-samt.webp': '8f62d430',
    'img/stoff-seide.webp': '0f3ba12e',
    'img/stoff-sterne.webp': '83200a1d',
    'lib/pixi-LICENSE.txt': '5ce7447b',
    'lib/pixi.min.mjs': 'd0bc562e',
    'lib/three-LICENSE.txt': '8b378ebe',
    'lib/three.core.js': 'd1b39908',
    'lib/three.module.js': '39285d39',
    'modelle/baum.webp': 'f1567a9b',
    'modelle/figur.bin': 'dd0b12e8',
    'modelle/gesicht-zu.webp': '618c87de',
    'modelle/gesicht.webp': '6dcaff97',
    'modelle/mieder.webp': 'c8b265a4',
    'modelle/ruhe.bin': 'a2d2d899',
    'modelle/stein.webp': '736d1042',
    'modelle/stick.webp': '7a1b3d7b'
    /* GROSS-ENDE */
};
var LISTE = [
    /* LISTE-ANFANG */
    './',
    'css/app.css',
    'js/arbeiter.js',
    'js/bild.js',
    'js/fassung-a.js',
    'js/fassung-b.js',
    'js/frisch.js',
    'js/haar.js',
    'js/kern.js',
    'js/klang.js',
    'js/netz.js',
    'js/start.js',
    'js/startwerte.js',
    'js/stoff.js',
    'js/tuch.js',
    'js/welt.js',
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
