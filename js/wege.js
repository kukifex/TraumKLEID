/* wege.js - made by entwurf/wege.html: what one owns at the beginning and what every mission of the campaign gives. Everything else lies in the wheel of fortune and in the presents of the battles */
export const START = ['p:schneewittchen', 'p:aschenputtel', 'p:rapunzel', 'p:dornroeschen', 'p:kirsch', 'k:n-7', 'k:n-6', 'k:n-55', 'k:n-70', 'k:n-32', 'stoff:seide', 'stoff:satin', 'stoff:samt', 'stoff:chiffon', 'stoff:tuell', 'stoff:spitze', 'muster:punkte', 'muster:streifen', 'muster:rosen', 'muster:blueten', 'muster:herzen', 'borte:rosen', 'borte:blueten', 'borte:kronen', 'krone:diadem', 'krone:blumen', 'krone:schleife', 'schmuck:perlen', 'schmuck:herz', 'besatz:bluete', 'besatz:kugel', 'volant:saum', 'volant:zwei', 'zauber:gluehen'];
export const KAPITEL = [
    { name: 'Der erste Vorhang', text: 'Klein anfangen, groß träumen.', auftraege: [
        { t: 'garten', ziel: 60, wunsch: 'krone', gibt: ['p:aphrodite', 'k:aphrodite-1', 'k:aphrodite-2', 'k:n-5', 'k:n-56', 'k:n-58', 'tier:hase', 'stoff:blueten', 'besatz:rose', 'krone:rosen', 'volant:drei', 'stoff:perle', 'borte:muscheln'] },
        { t: 'fruehling', ziel: 61, wunsch: 'farbe-gruen', gibt: ['p:sonnenblume', 'k:sonnenblume-1', 'k:sonnenblume-2', 'k:n-103', 'k:n-33', 'k:n-84', 'tier:lamm', 'muster:wiese', 'muster:margeriten', 'besatz:margerite', 'zauber:blueten', 'muster:sonnenblumen', 'krone:sonnenblumen', 'schmuck:blueten'] },
        { t: 'krone', ziel: 61, wunsch: 'umhang', gibt: ['p:elisabeth', 'k:elisabeth-1', 'k:elisabeth-2', 'k:n-22', 'k:n-114', 'k:n-72', 'stoff:brokat', 'krone:krone', 'muster:kronen', 'muster:rauten', 'muster:damastRose'] },
        { t: 'meer', ziel: 62, wunsch: 'farbe-tuerkis', gibt: ['p:meerjungfrau', 'k:meerjungfrau-1', 'k:meerjungfrau-2', 'k:n-91', 'k:n-8', 'k:n-11', 'tier:seedrache', 'stoff:wasser', 'stoff:schuppen', 'krone:koralle', 'muster:muscheln', 'zauber:blasen', 'stoff:organza'] },
        { t: 'sterne', ziel: 62, wunsch: 'krone', gibt: ['p:mondweberin', 'k:mondweberin-1', 'k:mondweberin-2', 'k:n-0', 'k:n-74', 'k:n-93', 'k:n-46', 'stoff:sterne', 'stoff:galaxie', 'stoff:sternentuell', 'besatz:stern', 'krone:sterne', 'zauber:sterne', 'muster:sternbild', 'krone:mond', 'schmuck:mond', 'borte:monde'] }
    ] },
    { name: 'Süße Träume', text: 'Zucker, Glitzer und sehr viele Schleifen.', auftraege: [
        { t: 'zucker', ziel: 63, wunsch: 'volant', gibt: ['p:mondkatze', 'k:mondkatze-1', 'k:mondkatze-2', 'k:n-123', 'k:n-42', 'k:n-80', 'volant:wolke', 'volant:fuenf', 'krone:herz', 'krone:katze', 'schmuck:schleife'] },
        { t: 'katze', ziel: 64, wunsch: 'kurz', gibt: ['p:fuchsgeist', 'k:fuchsgeist-1', 'k:fuchsgeist-2', 'k:n-81', 'k:n-19', 'k:n-83', 'tier:katze', 'krone:hase', 'stoff:damastseide', 'muster:wolken', 'borte:wolken'] },
        { t: 'einhorn', ziel: 64, wunsch: 'tier', gibt: ['p:einhorn', 'k:einhorn-1', 'k:einhorn-2', 'k:n-31', 'k:n-3', 'k:n-17', 'tier:einhorn', 'krone:einhorn', 'stoff:regenbogen', 'stoff:opal', 'schmuck:sterne', 'borte:sterne'] },
        { t: 'konditorei', ziel: 65, wunsch: 'muster', gibt: ['p:zuckerfee', 'k:zuckerfee-1', 'k:zuckerfee-2', 'k:n-57', 'k:n-30', 'k:n-126', 'muster:erdbeeren', 'muster:kirschen'] },
        { t: 'regenbogen', ziel: 65, wunsch: 'fluegel', gibt: ['p:titania', 'k:titania-1', 'k:titania-2', 'k:n-21', 'k:n-10', 'k:n-65', 'stoff:batik', 'krone:falterkrone', 'fluegel:falter', 'stoff:mondstein', 'schmuck:falter', 'borte:falter'] }
    ] },
    { name: 'Im Zauberwald', text: 'Zwischen Farnen und Laternen wohnt die Magie.', auftraege: [
        { t: 'feen', ziel: 66, wunsch: 'fluegel', gibt: ['p:waldelfe', 'k:waldelfe-1', 'k:waldelfe-2', 'k:n-16', 'k:n-18', 'k:n-68', 'tier:reh', 'fluegel:libelle', 'fluegel:blatt', 'stoff:blaetter', 'krone:tiara', 'borte:blaetter'] },
        { t: 'herbst', ziel: 67, wunsch: 'besatz', gibt: ['p:herbst', 'k:herbst-1', 'k:herbst-2', 'k:n-40', 'k:n-111', 'k:n-107', 'tier:fuchs', 'besatz:ahorn', 'besatz:blatt', 'krone:blaetter', 'zauber:laub', 'muster:ahorn', 'stoff:taft', 'stoff:lame', 'schmuck:tropfen'] },
        { t: 'honig', ziel: 67, wunsch: 'muster', gibt: ['p:bienenkoenigin', 'k:bienenkoenigin-1', 'k:bienenkoenigin-2', 'k:n-87', 'k:n-106', 'k:n-104', 'muster:waben', 'muster:bienen', 'stoff:panne'] },
        { t: 'jagd', ziel: 68, wunsch: 'tier', gibt: ['p:artemis', 'k:artemis-1', 'k:artemis-2', 'k:n-95', 'k:n-54', 'k:n-110', 'tier:eule', 'krone:geweih'] },
        { t: 'nordlicht', ziel: 68, wunsch: 'zauber', gibt: ['p:nordlicht', 'k:nordlicht-1', 'k:nordlicht-2', 'k:n-4', 'k:n-118', 'k:n-47', 'stoff:nordlicht', 'zauber:baender', 'fluegel:eis', 'stoff:kristall', 'krone:eis', 'borte:flocken'] }
    ] },
    { name: 'Eis und Himmel', text: 'Hoch hinaus, bis es schneit.', auftraege: [
        { t: 'eis', ziel: 69, wunsch: 'krone', gibt: ['p:schneekoenigin', 'k:schneekoenigin-1', 'k:schneekoenigin-2', 'k:n-13', 'k:n-71', 'k:n-115', 'stoff:eisglas', 'krone:kristall', 'zauber:schnee', 'muster:flocken', 'schmuck:kristall'] },
        { t: 'hochzeit', ziel: 70, wunsch: 'schleppe', gibt: ['p:sisi', 'k:sisi-1', 'k:sisi-2', 'k:n-73', 'k:n-125', 'k:n-14', 'k:n-88', 'muster:sterne', 'krone:haarsterne'] },
        { t: 'ballett', ziel: 70, wunsch: 'kurz', gibt: ['p:primaballerina', 'k:primaballerina-1', 'k:primaballerina-2', 'k:n-130', 'k:n-25', 'k:n-36', 'besatz:feder', 'stoff:federn', 'zauber:federn'] },
        { t: 'olymp', ziel: 71, wunsch: 'schmal', gibt: ['p:athene', 'k:athene-1', 'k:athene-2', 'k:n-35', 'k:n-90', 'k:n-98', 'stoff:plissee', 'krone:lorbeer', 'krone:schwingen', 'stoff:blattgold', 'schmuck:kragen'] },
        { t: 'engel', ziel: 71, wunsch: 'fluegel', gibt: ['p:lichtengel', 'k:lichtengel-1', 'k:lichtengel-2', 'k:n-92', 'k:n-122', 'k:n-99', 'fluegel:engel', 'krone:schein'] }
    ] },
    { name: 'Paläste der Welt', text: 'Von Versailles bis zum Nil.', auftraege: [
        { t: 'rokoko', ziel: 72, wunsch: 'volant', gibt: ['p:marie', 'k:marie-1', 'k:marie-2', 'k:n-44', 'k:n-52', 'k:n-66', 'muster:blumenstreif', 'krone:federn', 'muster:rosenranke', 'schmuck:band'] },
        { t: 'seide', ziel: 73, wunsch: 'muster', gibt: ['p:wu', 'k:wu-1', 'k:wu-2', 'k:n-96', 'k:n-37', 'k:n-77', 'tier:phoenix', 'muster:kranich', 'muster:lotus', 'muster:pfau', 'krone:phoenix', 'schmuck:collier'] },
        { t: 'orient', ziel: 73, wunsch: 'umhang', gibt: ['p:mumtaz', 'k:mumtaz-1', 'k:mumtaz-2', 'k:n-102', 'k:n-20', 'k:n-23', 'krone:perlen', 'besatz:lotus', 'borte:lotus'] },
        { t: 'pharao', ziel: 74, wunsch: 'kette', gibt: ['p:kleopatra', 'k:kleopatra-1', 'k:kleopatra-2', 'k:n-61', 'k:n-94', 'k:n-75', 'krone:sonne', 'muster:aegypten', 'borte:federn'] },
        { t: 'maske', ziel: 74, wunsch: 'handschuh', gibt: ['p:rabenhexe', 'k:rabenhexe-1', 'k:rabenhexe-2', 'k:n-41', 'k:n-78', 'k:n-89', 'k:n-51'] }
    ] },
    { name: 'Mitternacht', text: 'Jetzt wird es dunkel und ein wenig gruselig.', auftraege: [
        { t: 'halloween', ziel: 75, wunsch: 'zauber', gibt: ['p:kuerbishexe', 'k:kuerbishexe-1', 'k:kuerbishexe-2', 'k:n-85', 'k:n-113', 'k:n-116', 'krone:hexenhut', 'krone:netz', 'muster:kuerbisse', 'muster:spinnweb', 'stoff:glitzersamt'] },
        { t: 'spuk', ziel: 76, wunsch: 'schleppe', gibt: ['p:geisterbraut', 'k:geisterbraut-1', 'k:geisterbraut-2', 'k:n-53', 'k:n-69', 'k:n-100', 'stoff:nebel'] },
        { t: 'vampir', ziel: 76, wunsch: 'umhang', gibt: ['p:vampir', 'k:vampir-1', 'k:vampir-2', 'k:n-50', 'k:n-86', 'k:n-9', 'krone:ranken'] },
        { t: 'samurai', ziel: 77, wunsch: 'handschuh', gibt: ['p:tomoe', 'k:tomoe-1', 'k:tomoe-2', 'k:n-109', 'k:n-62', 'k:n-38', 'muster:wellen'] },
        { t: 'drache', ziel: 77, wunsch: 'tier', gibt: ['p:drache', 'k:drache-1', 'k:drache-2', 'k:n-39', 'k:n-2', 'k:n-12', 'tier:drache', 'stoff:feuer', 'krone:hoerner', 'fluegel:feuer'] }
    ] },
    { name: 'Die große Bühne', text: 'Scheinwerfer an, Musik ab.', auftraege: [
        { t: 'schwarzweiss', ziel: 64, wunsch: 'handschuh', gibt: ['p:wolfsfrau', 'k:wolfsfrau-1', 'k:wolfsfrau-2', 'k:n-79', 'k:n-117', 'k:n-27', 'stoff:boucle'] },
        { t: 'jazz', ziel: 79, wunsch: 'kette', gibt: ['p:charleston', 'k:charleston-1', 'k:charleston-2', 'k:n-1', 'k:n-45', 'k:n-127', 'stoff:pailletten', 'krone:jazz', 'schmuck:lagen', 'muster:faecher'] },
        { t: 'kino', ziel: 79, wunsch: 'schmal', gibt: ['p:filmstar', 'k:filmstar-1', 'k:filmstar-2', 'k:n-76', 'k:n-82', 'k:n-24', 'besatz:brillant', 'zauber:funken'] },
        { t: 'neon', ziel: 80, wunsch: 'kurz', gibt: ['p:neonsaengerin', 'k:neonsaengerin-1', 'k:neonsaengerin-2', 'k:n-128', 'k:n-29', 'k:n-120', 'stoff:lackseide', 'krone:kopfhoerer', 'muster:blitze'] },
        { t: 'teppich', ziel: 80, wunsch: 'schleppe', gibt: ['p:phoenix', 'k:phoenix-1', 'k:phoenix-2', 'k:n-60', 'k:n-97', 'k:n-49', 'k:n-119'] }
    ] },
    { name: 'Bis zu den Sternen', text: 'Über alle Meere und dann weiter hinauf.', auftraege: [
        { t: 'pirat', ziel: 81, wunsch: 'kette', gibt: ['p:grania', 'k:grania-1', 'k:grania-2', 'k:n-28', 'k:n-15', 'k:n-26', 'krone:zylinder', 'muster:anker'] },
        { t: 'wikinger', ziel: 81, wunsch: 'umhang', gibt: ['p:walkuere', 'k:walkuere-1', 'k:walkuere-2', 'k:n-101', 'k:n-48', 'k:n-43', 'muster:zweige'] },
        { t: 'dampf', ziel: 82, wunsch: 'muster', gibt: ['p:uhrmacherin', 'k:uhrmacherin-1', 'k:uhrmacherin-2', 'k:n-59', 'k:n-129', 'k:n-112', 'muster:feinstreif', 'borte:lilien'] },
        { t: 'raumfahrt', ziel: 83, wunsch: 'zauber', gibt: ['p:kapitaenin', 'k:kapitaenin-1', 'k:kapitaenin-2', 'k:n-121', 'k:n-67', 'k:n-105', 'krone:phasen', 'zauber:galaxie'] },
        { t: 'galaxie', ziel: 83, wunsch: 'tier', gibt: ['p:schatten', 'k:schatten-1', 'k:schatten-2', 'k:n-34', 'k:n-124', 'k:n-108', 'tier:sternfuchs'] }
    ] }
];
