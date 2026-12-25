/* netz.js - reads the mesh files written by the sculpting tool: name -> BufferGeometry */
import * as THREE from '../lib/three.module.js';

export async function ladeNetze(url) {
    const antwort = await fetch(url);
    if (!antwort.ok) { throw new Error(url + ' ' + antwort.status); }
    const b = await antwort.arrayBuffer(), n = new DataView(b).getUint32(4, true);
    const kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), o = 8 + n, aus = {};
    for (const [name, teil] of Object.entries(kopf)) {
        const g = aus[name] = new THREE.BufferGeometry();
        for (const [an, a] of Object.entries(teil)) {
            if (an === 'idx') { g.setIndex(new THREE.BufferAttribute(a.t === 'u32' ? new Uint32Array(b, o + a.o, a.n) : new Uint16Array(b, o + a.o, a.n), 1)); continue; }
            if (an === 'nor') { g.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(b, o + a.o, a.n), 3, true)); continue; }
            const q = new Uint16Array(b, o + a.o, a.n), f = new Float32Array(a.n);
            for (let i = 0; i < a.n; i++) { const k = i % a.g; f[i] = a.lo[k] + q[i] / 65535 * a.sp[k]; }
            g.setAttribute(an === 'pos' ? 'position' : an, new THREE.BufferAttribute(f, a.g));
        }
    }
    return aus;
}
