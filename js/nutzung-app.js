/* TraumKLEID - usage statistics on this device (js/nutzung.js is the same file in all kukifex web apps; kept 1 year, nothing is sent).
     art 'schirm'     was = start | wahl | galerie | mandalas          (time)
     art 'prinzessin' was = id of the princess      aktiv while she is dressed; 'fertig' (performance), 'gespeichert', 'gedruckt'
     art 'mandala'    was = number of the pattern | zeichnen   aktiv; 'fertig', 'gespeichert', 'gedruckt'
     art 'stoff', 'palette'   was = id              'gewählt' */
(function () {
    var N = window.NUTZUNG, SCHIRM = { start: 'Startbild', wahl: 'Auswahl der Prinzessinnen', galerie: 'Galerie', mandalas: 'Auswahl der Mandalas' };
    TK.namen = {};                                             // filled by start.js: { art: { was: name } }
    function name(art, was) { var g = TK.namen[art]; return (g && g[was]) || SCHIRM[was] || was; }
    TK.nutzung = {
        aktiv: function (art, was) { if (N) { try { N.aktiv(art, was, name(art, was)); } catch (e) { /* statistics never break the game */ } } },
        ereignis: function (art, was, ergebnis) { if (N) { try { N.ereignis(art, was, ergebnis, name(art, was)); } catch (e) { /* ignore */ } } }
    };
    if (!N) { return; }
    N.start('TraumKLEID', { farbe: '#a066c8', name: name, arten: { prinzessin: 'Prinzessinnen', mandala: 'Mandalas', stoff: 'Stoffe', palette: 'Paletten', schirm: 'Auswahl und Galerie' }, bericht: function () { return TK.bericht ? TK.bericht() : {}; } });
    var k = document.getElementById('e-nutzung'); if (k) { k.hidden = false; k.addEventListener('click', function () { document.getElementById('mehr').close(); N.ansicht(true); }); }
})();
