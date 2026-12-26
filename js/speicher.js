/* speicher.js - gallery on the device (IndexedDB): dresses with a small picture (may still hold mandalas of version 1, they are left alone) */
let db = null;
function auf() { return db || (db = new Promise((ok, nein) => { const a = indexedDB.open('TraumKLEID', 1); a.onupgradeneeded = () => { a.result.createObjectStore('werke', { keyPath: 'id' }); }; a.onsuccess = () => { a.result.onversionchange = () => { a.result.close(); db = null; }; ok(a.result); }; a.onerror = () => { db = null; nein(a.error); }; })); }
const mach = async (art, tu) => { const d = await auf(); return new Promise((ok, nein) => { const t = d.transaction('werke', art), r = tu(t.objectStore('werke')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error); }); };
export const lege = w => mach('readwrite', s => s.put(w)), hole = id => mach('readonly', s => s.get(id)), wirf = id => mach('readwrite', s => s.delete(id));
export async function alle() { const L = await mach('readonly', s => s.getAll()); return (L || []).sort((a, b) => b.zeit - a.zeit); }
export const neueNummer = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/** ask the browser to keep the gallery even when space gets short */
export function behalte() { try { if (navigator.storage && navigator.storage.persist) { navigator.storage.persist(); } } catch (e) { /* not possible here */ } }
