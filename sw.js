/* TraumKLEID - sw.js: offline. The app files are stored at installation; a new version replaces them.
   VERSION, STAND and the list are written by tools\Update-Dateilisten.ps1 - do not edit by hand. */
var VERSION = '0.1.0';
var STAND = 'fb937ca12f';
var KERN = 'traumkleid-' + VERSION + '-' + STAND;
var LISTE = [
    /* LISTE-ANFANG */
    './',
    'css/app.css',
    'gemalt/farbe.webp',
    'gemalt/form.webp',
    'gemalt/gold.webp',
    'gemalt/himmel.webp',
    'gemalt/linie.webp',
    'gemalt/rahmen.webp',
    'gemalt/teil.webp',
    'gemalt/tuell.webp',
    'gemalt/wolken.webp',
    'gemalt/zier.webp',
    'img/app-180.png',
    'img/app-192.png',
    'img/app-512.png',
    'img/app-maske-512.png',
    'img/karte-a.webp',
    'img/karte-b.webp',
    'img/stoff-perle.webp',
    'img/stoff-samt.webp',
    'img/stoff-seide.webp',
    'img/stoff-sterne.webp',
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
    'lib/pixi-LICENSE.txt',
    'lib/pixi.min.mjs',
    'lib/three-LICENSE.txt',
    'lib/three.core.js',
    'lib/three.module.js',
    'manifest.webmanifest',
    'modelle/baum.webp',
    'modelle/figur.bin',
    'modelle/gesicht-zu.webp',
    'modelle/gesicht.webp',
    'modelle/mieder.webp',
    'modelle/ruhe.bin',
    'modelle/stein.webp',
    'modelle/stick.webp'
    /* LISTE-ENDE */
];

self.addEventListener('install', function (ev) {
    ev.waitUntil(caches.open(KERN).then(function (c) { return c.addAll(LISTE.map(function (u) { return new Request(u, { cache: 'reload' }); }));   // past the browser cache: never mix files of two versions
    }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (ev) {
    var gabAlte = false;
    ev.waitUntil(caches.keys().then(function (namen) {
        return Promise.all(namen.map(function (n) {
            if (n !== KERN && n.indexOf('traumkleid-') === 0) { gabAlte = true; return caches.delete(n); }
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
