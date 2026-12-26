/* haar.js - random numbers and the surface of the figure as something one can lie on */
import * as THREE from '../lib/three.module.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function rnd(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** nearest point with normal */
export class Flaeche {
    constructor(geos, hub = 0) { this.c = .035; this.m = new Map(); this.P = []; for (const [g, ok] of geos) { const p = g.attributes.position.array, n = g.attributes.normal.array, k = g.attributes.kan.array; for (let i = 0; i < p.length / 3; i++) { if (ok && !ok(k[i * 4], k[i * 4 + 1], k[i * 4 + 2], k[i * 4 + 3])) { continue; } const q = [p[i * 3] + n[i * 3] * hub, p[i * 3 + 1] + n[i * 3 + 1] * hub, p[i * 3 + 2] + n[i * 3 + 2] * hub, n[i * 3], n[i * 3 + 1], n[i * 3 + 2], i, g]; const s = this.s(q[0], q[1], q[2]); if (!this.m.has(s)) { this.m.set(s, []); } this.m.get(s).push(q); } } }
    s(x, y, z) { const c = this.c; return (Math.floor(x / c) + 500) * 1e6 + (Math.floor(y / c) + 500) * 1e3 + Math.floor(z / c) + 500; }
    naechster(p, weit = 1) { let b = 1e9, e = null; const c = this.c; for (let i = -weit; i <= weit; i++) { for (let j = -weit; j <= weit; j++) { for (let k = -weit; k <= weit; k++) { const l = this.m.get(this.s(p.x + i * c, p.y + j * c, p.z + k * c)); if (l) { for (const q of l) { const d = (q[0] - p.x) ** 2 + (q[1] - p.y) ** 2 + (q[2] - p.z) ** 2; if (d < b) { b = d; e = q; } } } } } } return e; }
    /** keeps p at least d in front of the surface */
    raus(p, d, weit = 1) { const q = this.naechster(p, weit); if (!q) { return p; } const s = (p.x - q[0]) * q[3] + (p.y - q[1]) * q[4] + (p.z - q[2]) * q[5]; if (s < d && s > -.09 && (p.x - q[0]) ** 2 + (p.y - q[1]) ** 2 + (p.z - q[2]) ** 2 - s * s < 9e-4) { p.x += q[3] * (d - s); p.y += q[4] * (d - s) * .3; p.z += q[5] * (d - s); } return p; }
    /** puts p onto the surface, d in front of it */
    drauf(p, d, weit = 2) { const q = this.naechster(p, weit); if (!q) { return p; } const s = (p.x - q[0]) * q[3] + (p.y - q[1]) * q[4] + (p.z - q[2]) * q[5]; p.x += q[3] * (d - s); p.y += q[4] * (d - s); p.z += q[5] * (d - s); p.n = V3(q[3], q[4], q[5]); return p; }
}
