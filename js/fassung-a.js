/* fassung-a.js - version A: the moon weaver in three dimensions. */
import * as THREE from '../lib/three.module.js';
import { ladeNetze } from './netz.js';
import { machStoff, machTuell, schattenStoff, STOFFE, GLSL_WIEGE } from './stoff.js';
import { baueHaar, machHaar, welt as kopfWelt, richt } from './haar.js';
import { baueWelt, lichtraum, rauschen, machFaeden } from './welt.js';
import { Bild } from './bild.js';
import { taille, ARME } from './tuch.js';

const MOND = { p: new THREE.Vector3(-1.36, 1.62, -8.5), r: 1.32 }, GRIFF_R = new THREE.Vector3(-.155, 1.449, .328), GRIFF_L = new THREE.Vector3(.452, 1.020, .232);
export const BEREICHE = { rock: 'Rock', mieder: 'Mieder', unterrock: 'Unterkleid', band: 'Schulterband', schleier: 'Schleier', haar: 'Haar' };

export async function machFassungA(o) {
    const q = o.frage || new URLSearchParams(''), feld = o.feld;
    const r = new THREE.WebGLRenderer({ canvas: feld, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.festhalten }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = !q.get('ohneschatten'); r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; r.autoClear = true;
    const szene = new THREE.Scene(), kam = new THREE.PerspectiveCamera(26, 1, .1, 80), bild = new Bild(r, { probe: 4 });
    const lader = new THREE.TextureLoader(), bilder = async (n, farbe) => { const t = await lader.loadAsync('modelle/' + n + '.webp'); if (farbe) { t.colorSpace = THREE.SRGBColorSpace; } t.anisotropy = 8; return t; };
    o.schritt && o.schritt(.1);
    const [netze, tG, tGz, tStick, tMieder, tBaum, tStein, ruhe] = await Promise.all([ladeNetze('modelle/figur.bin'), bilder('gesicht', 1), bilder('gesicht-zu', 1), bilder('stick'), bilder('mieder'), bilder('baum', 1), bilder('stein'), fetch('modelle/ruhe.bin').then(a => a.ok ? a.arrayBuffer() : null).catch(() => null)]);
    tStick.wrapS = THREE.RepeatWrapping; o.schritt && o.schritt(.45);
    const gemein = { uZeit: { value: 0 }, uWiege: { value: new THREE.Vector4() }, uDreh: { value: new THREE.Vector2(1, 0) }, tRausch: { value: rauschen() }, tStick: { value: tStick }, tMieder: { value: tMieder }, tBaum: { value: tBaum }, tStein: { value: tStein }, uPunkt: { value: 1 }, uGr: { value: new THREE.Vector2(1, 1) } };
    szene.environment = lichtraum(r); szene.environmentIntensity = .62;
    const licht = new THREE.DirectionalLight('#fff0e2', 2.25); licht.position.set(-2.2, 3.6, 3.4); licht.target.position.set(0, .85, 0); licht.castShadow = true; licht.shadow.mapSize.set(2048, 2048); Object.assign(licht.shadow.camera, { left: -1.75, right: 1.75, top: 1.6, bottom: -1.5, near: .5, far: 9 }); licht.shadow.normalBias = .016; licht.shadow.bias = -.0012; licht.shadow.radius = 1.6; szene.add(licht, licht.target);
    const kante1 = new THREE.DirectionalLight('#c3d3ff', 4.2); kante1.position.set(-3.0, 3.2, -4.0); const kante2 = new THREE.DirectionalLight('#ffa6cf', 1.05); kante2.position.set(4.2, 1.6, -2.4); szene.add(kante1, kante2);
    const W = baueWelt(r, gemein, MOND); szene.add(W); o.schritt && o.schritt(.6);

    // ---------- figure (turns as one)
    const figur = new THREE.Group(); szene.add(figur);
    const haut = new THREE.MeshPhysicalMaterial({ color: '#f9dcd0', envMapIntensity: 1.35, roughness: .46, sheen: .55, sheenRoughness: .45, sheenColor: '#ffc9c0', specularIntensity: .55 }), uH = { tG: { value: tG }, tGz: { value: tGz }, uLid: { value: 0 }, ...gemein };
    haut.onBeforeCompile = s => { Object.assign(s.uniforms, uH);
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GLSL_WIEGE}\nattribute vec3 kopf; varying vec3 vK, vL;`).replace('#include <begin_vertex>', 'vec3 transformed = wiege(position); vK = kopf; vL = position;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK, vL; uniform sampler2D tG, tGz; uniform float uLid; float lippe = 0.;')
            .replace('#include <color_fragment>', `if (vK.z > .02 && vK.y > -.555 && vK.y < .275 && abs(vK.x) < .415) { vec2 g = vec2(vK.x / .84 + .5, 1. - (.28 - vK.y) / .84); vec4 a = texture2D(tG, g, -.6), z = texture2D(tGz, g, -.6); a = mix(a, z, uLid); float w = smoothstep(.02, .14, vK.z); diffuseColor.rgb = mix(diffuseColor.rgb, a.rgb, a.a * w); lippe = smoothstep(.05, .03, length((vK.xy - vec2(0., -.352)) * vec2(.65, 1.2))); }
                float fingerR = 0.; diffuseColor.rgb *= mix(vec3(1.), vec3(1., .86, .84), smoothstep(1.462, 1.44, vL.y) * .25);`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .24, lippe);')
            .replace('#include <aomap_fragment>', `{ vec3 Ls = directionalLights[0].direction; float nl = dot(normal, Ls), w = saturate((nl + .42) / 1.42); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.80, .38, .32) * (w * w - saturate(nl) * .72) * .30 * directionalLights[0].color * .32;
                float un = 1.; un *= mix(.50, 1., smoothstep(-.62, -.40, vK.y + max(0., .25 - vK.z) * .6 + step(1.60, vL.y))) ; reflectedLight.indirectDiffuse *= un; reflectedLight.indirectSpecular *= un * .8; reflectedLight.directSpecular *= .75; }`); };
    const wiegStoff = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, gemein); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_WIEGE).replace('#include <begin_vertex>', 'vec3 transformed = position;').replace('#include <project_vertex>', `#ifdef USE_INSTANCING
                transformed = (instanceMatrix * vec4(transformed, 1.)).xyz;
            #endif
            transformed = wiege(transformed); vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); gl_Position = projectionMatrix * mvPosition;`); }; m.customProgramCacheKey = () => 'wiege' + m.type; return m; };
    const silber = wiegStoff(new THREE.MeshStandardMaterial({ color: '#fbeccb', metalness: 1, roughness: .27, envMapIntensity: 2.6, emissive: '#8a7048', emissiveIntensity: .45 })), perlStoff = wiegStoff(new THREE.MeshPhysicalMaterial({ color: '#f6efff', roughness: .20, metalness: 0, iridescence: .6, iridescenceIOR: 1.5, envMapIntensity: 1.7, emissive: '#2c2848' })), stein = wiegStoff(new THREE.MeshPhysicalMaterial({ color: '#a9c4ff', roughness: .05, metalness: .2, emissive: '#5b7dff', emissiveIntensity: .9, envMapIntensity: 2.4, iridescence: .7 }));
    const dazu = (g, m, s = true) => { const x = new THREE.Mesh(g, m); x.castShadow = s; x.receiveShadow = true; x.frustumCulled = false; figur.add(x); return x; };
    for (const n of ['handR', 'handL']) { const g = netze[n]; g.setAttribute('kopf', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(-1), 3)); dazu(g, haut); } dazu(netze.haut, haut);
    const stoffe = { rock: machStoff({ tuch: true, art: 0, gemein }), unterrock: machStoff({ tuch: true, art: 1, gemein }), mieder: machStoff({ art: 2, gemein }), band: machStoff({ art: 3, gemein }) };
    stoffe.unterrock.userData.u.uStick.value.set(.9, .8, 1, 1); stoffe.band.userData.u.uStick.value.set(0, .7, 1, 1);
    const dT = g => { const n = g.attributes.position.count, t = new Int8Array(n * 4); for (let i = 0; i < n; i++) { t[i * 4 + 1] = 127; t[i * 4 + 3] = 127; } g.setAttribute('tangent', new THREE.BufferAttribute(t, 4, true)); return g; };
    const mMieder = dazu(dT(netze.mieder), stoffe.mieder), mBand = dazu(dT(netze.band), stoffe.band);

    for (const n in stoffe) { stoffe[n].name = n; } haut.name = 'haut'; silber.name = 'gold'; perlStoff.name = 'perle'; stein.name = 'stein';

    // ---------- hair
    const H = baueHaar(), hs = machHaar(gemein), haar = dazu(H.geo, hs.stoff); haar.customDepthMaterial = hs.schatten; const uHaar = hs.stoff.userData.u; hs.stoff.name = 'haar';

    // ---------- jewels
    const perlen = [], sterne = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
    const rohr = (p, d, zu, m = silber, n = 200) => dazu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, zu, 'centripetal'), n, d, 6, zu), m, false);
    const randlinie = (g, k0, n = 160) => { const k = g.attributes.kante, p = g.attributes.position, S = Array.from({ length: n }, () => [0, 0, 0, 0]); for (let i = 0; i < k.count; i++) { const w = Math.exp(-(((k.getY(i) - k0) / .0016) ** 2)); if (w < .05) { continue; } const j = Math.floor((k.getX(i) / 6.28318 + 1.5) * n) % n, s = S[j]; s[0] += p.getX(i) * w; s[1] += p.getY(i) * w; s[2] += p.getZ(i) * w; s[3] += w; } return S.filter(s => s[3] > .2).map(s => V(s[0] / s[3], s[1] / s[3], s[2] / s[3])); };
    const glatt = (P, mal) => { for (let m = 0; m < mal; m++) { P = P.map((p, i) => p.clone().multiplyScalar(2).add(P[(i + 1) % P.length]).add(P[(i + P.length - 1) % P.length]).multiplyScalar(.25)); } return P; };
    for (const [k, n, gr] of [[.0335, 110, .0034], [-.0335, 90, .0030]]) { const L = glatt(randlinie(netze.band, k), 5); if (L.length > 20) { rohr(L, .0024, true, silber, 400); const c = new THREE.CatmullRomCurve3(L, true); for (let i = 0; i < n; i++) { perlen.push([c.getPointAt(i / n), gr]); } } }
    // belt along the waist, with a hanging moon
    { const L = []; for (let i = 0; i < 90; i++) { const t = i / 90 * 6.28318, a = taille(t, .009); L.push(V(a[0], a[1] + .006, a[2])); } rohr(L, .0034, true, silber, 300); const c = new THREE.CatmullRomCurve3(L, true); for (let i = 0; i < 84; i++) { const p = c.getPointAt(i / 84); perlen.push([p.clone().add(V(p.x * .025, .0068, p.z * .025)), .0042]); if (i % 2) { perlen.push([p.clone().add(V(p.x * .03, -.0062, p.z * .03)), .0028]); } } }
    const sichelForm = (R, d) => { const s = new THREE.Shape(), a0 = .62, r2 = R * .80, ox = R * .42; const n = 40; for (let i = 0; i <= n; i++) { const a = a0 + (6.28318 - 2 * a0) * i / n; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } const xE = Math.cos(a0) * R, yE = Math.sin(a0) * R, b0 = Math.atan2(yE, xE - ox); const rr = Math.hypot(xE - ox, yE); for (let i = 1; i < n; i++) { const b = -b0 - (6.28318 - 2 * b0) * i / n; s.lineTo(ox + Math.cos(b) * rr, Math.sin(b) * rr); } return new THREE.ExtrudeGeometry(s, { depth: d * .3, bevelEnabled: true, bevelThickness: R * .16, bevelSize: R * .11, bevelOffset: -R * .06, bevelSegments: 5, steps: 1 }); };
    const setz = (g, m, p, x, y, z, s = false) => { const M = new THREE.Matrix4().makeBasis(x, y, z).setPosition(p); return dazu(g.clone().applyMatrix4(M), m, s); };
    const kX = richt(V(1, 0, 0)), kY = richt(V(0, 1, 0)), kZ = richt(V(0, 0, 1));
    { // diadem: moon with open side up, stars left and right, a drop on the forehead
        const vorn = H.kranz, auf = (w, hoch, raus) => { const i = ((w / 6.28318 * 120) % 120 + 120) % 120, a = vorn[Math.floor(i)].clone().lerp(vorn[Math.ceil(i) % 121], i % 1); return a.addScaledVector(kY, hoch).addScaledVector(kZ, raus * Math.cos(w)).addScaledVector(kX, raus * Math.sin(w)); };
        const g = sichelForm(.0215, .0022); g.rotateZ(Math.PI / 2 + Math.PI); setz(g, silber, auf(0, .036, .006), kX, kY, kZ); sterne.push([auf(0, .040, .009), .0085, kX, kY, kZ]);
        const L = []; for (let i = -40; i <= 40; i++) { const w = i / 40 * 1.35; L.push(auf(w, .0125 + .004 * Math.cos(w * 2), .008)); } rohr(L, .0018, false, silber, 160); const c = new THREE.CatmullRomCurve3(L); for (let i = 0; i <= 44; i++) { perlen.push([c.getPointAt(i / 44).addScaledVector(kY, .0036), .0019 + .0007 * (i % 2)]); }
        for (const [w, h, s] of [[.30, .024, .0085], [.52, .020, .0066], [.74, .0175, .0052], [.95, .015, .0042]]) { for (const z of [1, -1]) { const p = auf(w * z, h, .008), n = V(Math.sin(w * z), 0, Math.cos(w * z)), zz = kX.clone().multiplyScalar(n.x).addScaledVector(kZ, n.z).normalize(), xx = kY.clone().cross(zz); sterne.push([p, s, xx, kY, zz]); } }
        const st = kopfWelt(V(.0, .235, .415)), o1 = auf(0, .010, .010); rohr([o1, o1.clone().lerp(st, .5).addScaledVector(kZ, .002), st], .0008, false, silber, 20); const d = new THREE.SphereGeometry(.0052, 20, 16); d.scale(.8, 1.35, .7); setz(d, stein, st.clone().addScaledVector(kY, -.006), kX, kY, kZ);
        // pearls in the braid
        for (let i = 0; i < 40; i++) { const w = (i + .5) / 40 * 6.28318; perlen.push([auf(w, .0, .0125), i % 4 ? .0021 : .0034]); }
        // clasps at the temples hold the front hair: a star flower with three strings of pearls
        for (const s of [1, -1]) { const p = kopfWelt(V(s * .462, -.105, .165)), n = richt(V(s * .86, 0, .50)).normalize(), y = kY.clone().addScaledVector(n, -kY.dot(n)).normalize(), x = y.clone().cross(n); sterne.push([p, .0165, x, y, n], [p.clone().addScaledVector(n, .0035), .0105, x.clone().multiplyScalar(.707).addScaledVector(y, .707), y.clone().multiplyScalar(.707).addScaledVector(x, -.707), n]); perlen.push([p.clone().addScaledVector(n, .0085), .0046]); for (let i = 0; i < 8; i++) { const a = i * .7854 + .39; perlen.push([p.clone().addScaledVector(x, Math.cos(a) * .0135).addScaledVector(y, Math.sin(a) * .0135).addScaledVector(n, .003), .0021]); }
            for (let k = -1; k <= 1; k++) { for (let i = 0; i < 9 + (k ? 0 : 5); i++) { perlen.push([p.clone().addScaledVector(x, k * .0065).addScaledVector(n, .004 + .0002 * i).add(V(0, -.014 - i * .0046, 0)), .0014 + (i === 8 + (k ? 0 : 5) ? .0014 : 0)]); } } }
        // ear drops
        for (const s of [1, -1]) { const p = kopfWelt(V(s * .372, -.225, .075)); rohr([p, p.clone().add(V(s * .001, -.024, .001))], .0007, false, silber, 8); const e = sichelForm(.0082, .0010); e.rotateZ(-Math.PI / 2); setz(e, silber, p.clone().add(V(s * .001, -.034, .001)), kX, V(0, 1, 0), kZ); const t = new THREE.SphereGeometry(.0040, 16, 12); t.scale(.8, 1.4, .8); setz(t, stein, p.clone().add(V(s * .001, -.050, .001)), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)); }
    }
    { // necklace: rays from the axis of the neck onto the skin
        const alt = haut.side, ms = new THREE.Mesh(netze.haut, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(); ms.updateMatrixWorld(); const klein = []; { const p = netze.haut.attributes.position, ix = netze.haut.index; const I = []; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); if (p.getY(a) > 1.36 && p.getY(a) < 1.53 && Math.abs(p.getX(a)) < .13) { I.push(a, ix.getX(i + 1), ix.getX(i + 2)); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', p); g.setIndex(I); g.computeBoundingSphere(); ms.geometry = g; }
        const kette = (vorn, hinten, sp, n) => { const L = []; for (let i = 0; i < n; i++) { const t = (i / n - .5) * 6.28318, k = (1 + Math.cos(t)) / 2, y = hinten + (vorn - hinten) * Math.pow(k, sp); ray.set(V(0, y, -.018), V(Math.sin(t), 0, Math.cos(t))); const h = ray.intersectObject(ms); L.push(h.length ? h[0].point.addScaledVector(ray.ray.direction, .0022) : null); } return glatt(L.filter(Boolean), 3); };
        const a = kette(1.432, 1.492, 1.1, 64), b = kette(1.398, 1.490, 1.9, 72); rohr(a, .0011, true, silber, 220); rohr(b, .0010, true, silber, 240); const ca = new THREE.CatmullRomCurve3(a, true), cb = new THREE.CatmullRomCurve3(b, true); for (let i = 0; i < 60; i++) { perlen.push([ca.getPointAt(i / 60), i % 5 ? .0021 : .0032]); } for (let i = 0; i < 50; i++) { if (i % 2) { perlen.push([cb.getPointAt(i / 50), .0017]); } }
        const tief = b.reduce((m, p) => p.z > 0 && p.y < m.y ? p : m, V(0, 9, 0)), nz = V(0, .35, .94).normalize(), g = sichelForm(.0125, .0013); g.rotateZ(Math.PI / 2 + Math.PI); setz(g, silber, tief.clone().add(V(0, -.013, .003)), V(1, 0, 0), nz.clone().cross(V(1, 0, 0)), nz); const d = new THREE.SphereGeometry(.0046, 20, 16); d.scale(.8, 1.4, .7); setz(d, stein, tief.clone().add(V(0, -.012, .006)), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)); haut.side = alt; }
    { // bracelets
        for (const [e, w, z] of [[ARME.eR, ARME.wR, 1], [ARME.eL, ARME.wL, -1]]) { const a = V(...w).sub(V(...e)).normalize(), p = V(...w).addScaledVector(a, -.012), n = V(0, 1, .2).cross(a).normalize(), b = a.clone().cross(n); for (const [d, rr] of [[0, .0205], [-.007, .0208]]) { const L = []; for (let i = 0; i < 28; i++) { const t = i / 28 * 6.28318; L.push(p.clone().addScaledVector(a, d).addScaledVector(n, Math.cos(t) * rr).addScaledVector(b, Math.sin(t) * rr)); } rohr(L, .0010, true, silber, 60); if (!d) { L.forEach((x, i) => perlen.push([x, i % 4 ? .0016 : .0026])); } } } }
    { const g = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), perlStoff, perlen.length), M = new THREE.Matrix4(); perlen.forEach(([p, s], i) => g.setMatrixAt(i, M.makeScale(s, s, s).setPosition(p))); g.frustumCulled = false; figur.add(g);
      const sf = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? .30 : (i % 4 ? .62 : 1); sf[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } const S = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(sf, { depth: .06, bevelEnabled: true, bevelThickness: .16, bevelSize: .06, bevelSegments: 2 }), silber, sterne.length); sterne.forEach(([p, s, x, y, z], i) => S.setMatrixAt(i, M.makeBasis(x.clone().multiplyScalar(s), y.clone().multiplyScalar(s), z.clone().multiplyScalar(s)).setPosition(p))); S.frustumCulled = false; figur.add(S); }
    o.schritt && o.schritt(.75);

    // ---------- cloth
    const arb = new Worker(new URL('./arbeiter.js', import.meta.url), { type: 'module' }); let puffer = null, unterwegs = false, simPhi = 0, info, simMs = 0;
    const tuch = {}, neu = (n, d) => { const [nu, nv, zu, r0, weite, L] = info[n], t = new THREE.DataTexture(d, nu + 3, nv + 2, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; const fein = { oben: [2, 3], unten: [3, 3], armR: [3, 2], armL: [3, 2], umhang: [3, 2] }[n], a = Math.round((zu ? nu : nu - 1) * fein[0]), b = Math.round((nv - 1) * fein[1]), g = new THREE.BufferGeometry(), uv = new Float32Array((a + 1) * (b + 1) * 2), I = [];
        const u0 = n === 'unten' ? .31 : 0, u1 = n === 'unten' ? .69 : 1, A = n === 'unten' ? Math.round(a * .38) : a; for (let i = 0; i <= b; i++) { for (let j = 0; j <= A; j++) { const k = i * (A + 1) + j; uv[k * 2] = u0 + (u1 - u0) * j / A; uv[k * 2 + 1] = i / b; if (i < b && j < A) { I.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2); } } } const m = (A + 1) * (b + 1);
        g.setAttribute('uv', new THREE.BufferAttribute(uv.slice(0, m * 2), 2)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m * 3), 3)); g.setIndex(I); if (n === 'oben' || n === 'unten') { dT(g); }
        const mat = n === 'oben' ? stoffe.rock : n === 'unten' ? stoffe.unterrock : tuell[n], u = mat.userData.u || mat.uniforms; u.tPos.value = t; u.gitter.value.set(nu, nv, zu); u.uFlach.value.set(r0, L, weite, 0); if (u.uFlach2) { u.uFlach2.value.x = L; }
        const x = new THREE.Mesh(g, mat); x.frustumCulled = false; if (n === 'oben' || n === 'unten') { x.castShadow = x.receiveShadow = true; x.customDepthMaterial = schattenStoff(u); } else { x.renderOrder = n === 'umhang' ? 10 : 12; } szene.add(x); tuch[n] = { t, x, d }; };
    const tuell = { armR: machTuell({ dicht: .10, saum: .15, muster: 7, gemein }), armL: machTuell({ dicht: .10, saum: .15, muster: 7, gemein }), umhang: machTuell({ dicht: .085, saum: .26, muster: 9, gemein }) };
    let phi = o.phi === undefined ? .34 : o.phi, om = 0; await new Promise(fertig => { arb.onmessage = e => { const m = e.data; if (m.info) { info = m.info; for (const n in m.p) { neu(n, m.p[n]); } simPhi = m.phi; fertig(); return; } const alt = {}; for (const n in m.p) { alt[n] = tuch[n].d; tuch[n].d = tuch[n].t.image.data = m.p[n]; tuch[n].t.needsUpdate = true; } puffer = alt; simPhi = m.phi; simMs = m.ms; unterwegs = false; };
        let rh = null; if (ruhe && !q.get('backen')) { const k = new DataView(ruhe), n = k.getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(ruhe, 4, n))); rh = {}; for (const a in kopf) { rh[a] = ruhe.slice(4 + n + kopf[a][0], 4 + n + kopf[a][0] + kopf[a][1]); } }
        arb.postMessage({ start: true, ruhe: rh, phi: rh ? 0 : 0, vor: +(q.get('vor') || (rh ? 0 : 200)) }); });
    phi = 0; let phiZiel = o.phi === undefined ? .34 : o.phi;
    o.schritt && o.schritt(.9);

    // ---------- threads of moonlight
    const faeden = machFaeden(gemein, 40); szene.add(faeden); const gR = V(0, 0, 0), gL = V(0, 0, 0);
    function spinne(t) { figur.updateMatrixWorld(); gR.copy(GRIFF_R).add(V(uWx(GRIFF_R.y), 0, 0)).applyMatrix4(figur.matrixWorld); gL.copy(GRIFF_L).applyMatrix4(figur.matrixWorld); const L = []; for (let i = 0; i < 16; i++) { const a = -.95 + i / 15 * 2.3, rr = MOND.r * 1.15, p0 = MOND.p.clone().add(V(Math.cos(a - .5) * rr, Math.sin(a - .5) * rr, .1)), h = Math.sin(t * .5 + i * .8) * .12; L.push({ p: [p0, p0.clone().lerp(gR, .38).add(V(.15 * (i / 15 - .5), -.55 + h - i * .03, 0)), p0.clone().lerp(gR, .80).add(V(-.10 + .012 * i, -.16 + h * .4 + .010 * (i - 7), .02)), gR], b: .0030, s: i * .137 }); }
        for (let i = 0; i < 4; i++) { const h = Math.sin(t * .8 + i) * .014, m = gR.clone().add(gL).multiplyScalar(.5); L.push({ p: [gR, gR.clone().lerp(m, .5).add(V(0, -.06 - .020 * i + h, .06 + .01 * i)), gL.clone().lerp(m, .4).add(V(0, -.08 - .022 * i - h, .05)), gL], b: .0013, s: .3 + i * .21 }); }
        for (let i = 0; i < 9; i++) { const w = (i / 8 - .5), h = Math.sin(t * .6 + i * .5) * .03; L.push({ p: [gL, gL.clone().add(V(.05 + w * .05, -.18, .04)), gL.clone().add(V(.10 + w * .20 + h, -.55, .10 + w * .06)), gL.clone().add(V(.06 + w * .40 + h, -1.00 + Math.abs(w) * .06, .22 + w * .10))], b: .0020, s: .7 + i * .11 }); }
        faeden.setze(L); }
    const uWx = y => gemein.uWiege.value.x * Math.max(0, y - 1.1);

    // ---------- glow in the hands
    const glut = [gR, gL].map((p, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: gemein, vertexShader: 'varying vec2 q; uniform float uZeit; void main() { q = position.xy * 2.; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy * .30 * (1. + .08 * sin(uZeit * 2.)); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 q; void main() { float l = length(q); gl_FragColor = vec4(vec3(.78, .84, 1.) * (exp(-l * l * 900.) * 1.7 + exp(-l * 11.) * .11 + .22 * exp(-abs(q.x * q.y) * 2600.) * smoothstep(.6, .0, l)) * smoothstep(1., .6, l), 1.); }' })); s.renderOrder = 26; s.frustumCulled = false; szene.add(s); s.userData.p = p; return s; });
    const lampe = new THREE.PointLight('#cfd8ff', .035, 1.2, 2); szene.add(lampe);

    // ---------- choices
    const wahl = {}; const f3 = h => { const c = new THREE.Color(h); return new THREE.Color(c.r, c.g, c.b); };
    const laufend = {};
    function setze(b, neuW, ort) {
        const w = wahl[b] = { ...wahl[b], ...neuW };
        if (b === 'haar') { const c = new THREE.Color(w.f1), h = {}; c.getHSL(h); uHaar.uHell.value.setHSL(h.h, h.s, Math.min(.97, h.l * .92 + .10)); uHaar.uTief.value.setHSL((h.h + .97) % 1, Math.min(1, h.s * 1.1 + .05), h.l * .46); return; }
        if (b === 'schleier') { for (const n in tuell) { tuell[n].uniforms.uFarbe.value.copy(f3(w.f1)); tuell[n].uniforms.uFarbe2.value.copy(f3(w.f2 || w.f1)).lerp(new THREE.Color(1, 1, 1), .25); } return; }
        const u = stoffe[b].userData.u, s = STOFFE[w.stoff]; if (laufend[b]) { u.cA1.value.copy(u.cB1.value); u.cA2.value.copy(u.cB2.value); u.pA.value.copy(u.pB.value); u.pA2.value.copy(u.pB2.value); } u.cB1.value.copy(f3(w.f1)); u.cB2.value.copy(f3(w.f2 || w.f1)); u.pB.value.set(...s.a); u.pB2.value.set(...s.b);
        if (ort) { const p = ort.clone(), c = gemein.uDreh.value; if (b === 'rock' || b === 'unterrock') { p.set(ort.x * c.x - ort.z * c.y, ort.y, ort.x * c.y + ort.z * c.x); } else { figur.worldToLocal(p); } u.uFluss.value.set(p.x, p.y, p.z, -.05); u.uFertig.value = 0; laufend[b] = { v: (b === 'rock' ? 3.4 : b === 'unterrock' ? 2.4 : .9) / 2.6 }; } else { u.cA1.value.copy(u.cB1.value); u.cA2.value.copy(u.cB2.value); u.pA.value.copy(u.pB.value); u.pA2.value.copy(u.pB2.value); u.uFertig.value = 1; delete laufend[b]; }
    }
    /** while a finger is on the colour wheel: only the new colour changes, the flow goes on */
    function faerbe(b, neuW) { const w = wahl[b] = { ...wahl[b], ...neuW }; if (!stoffe[b]) { return setze(b, neuW); } const u = stoffe[b].userData.u; u.cB1.value.copy(f3(w.f1)); u.cB2.value.copy(f3(w.f2 || w.f1)); if (!laufend[b]) { u.cA1.value.copy(u.cB1.value); u.cA2.value.copy(u.cB2.value); } }
    // the light follows the finger or the tilt of the tablet
    const zeig = { x: 0, y: 0, zx: 0, zy: 0 };
    // what lies under the finger? cloth: coarse triangles; body parts: raycast
    const strahl = new THREE.Raycaster();
    function trifft(px, py) {
        strahl.setFromCamera(new THREE.Vector2(px * 2 - 1, 1 - py * 2), kam); const O = strahl.ray.origin, D = strahl.ray.direction; let best = 1e9, wo = null, art = null; const A = V(0, 0, 0), B = V(0, 0, 0), C = V(0, 0, 0), T = V(0, 0, 0);
        const netz = (n, name) => { const [nu, nv, zu] = info[n], d = tuch[n].d; for (let i = 0; i < nv - 1; i++) { for (let j = 0; j < (zu ? nu : nu - 1); j++) { const a = ((i + 1) * (nu + 3) + j + 1) * 4, b = a + 4, c = a + (nu + 3) * 4, e = c + 4; A.set(d[a], d[a + 1], d[a + 2]); if (A.distanceToSquared(T.copy(O).addScaledVector(D, A.clone().sub(O).dot(D))) > .02) { continue; } B.set(d[b], d[b + 1], d[b + 2]); C.set(d[c], d[c + 1], d[c + 2]); let h = strahl.ray.intersectTriangle(A, C, B, false, T); if (!h) { A.set(d[e], d[e + 1], d[e + 2]); h = strahl.ray.intersectTriangle(B, C, A, false, T); } if (h) { const l = T.distanceTo(O); if (l < best) { best = l; wo = T.clone(); art = name; } } } } };
        netz('oben', 'rock'); netz('unten', 'unterrock'); for (const [m, n] of [[mMieder, 'mieder'], [mBand, 'band'], [haar, 'haar']]) { const h = strahl.intersectObject(m, false)[0]; if (h && h.distance < best - (n === 'mieder' ? 0 : .002)) { best = h.distance; wo = h.point; art = n; } }
        if (!art || art === 'rock') { const b0 = best; netz('umhang', 'schleier'); netz('armR', 'schleier'); netz('armL', 'schleier'); if (art === 'schleier' && b0 < 1e8 && o.schleierVor !== true) { best = b0; art = 'rock'; wo = null; netz('oben', 'rock'); if (!wo) { best = 1e9; netz('oben', 'rock'); } } }
        return art ? { art, ort: wo } : null;
    }

    // ---------- camera: whole figure, or near
    const sicht = { unten: 0, untenZ: 0, nah: 0, nahZ: 0, x: 0, xZ: 0, hoch: 0, hochZ: 0 };
    function richteKamera(t) { const a = kam.aspect, n = sicht.nah, k = n * n * (3 - 2 * n), ziel = V(0, .93, 0).lerp(V(0, 1.565, .05), k), un = sicht.unten, hoehe = (2.14 + (.46 - 2.14) * k) / (1 - un), breite = (a < 1 ? 1.75 : 2.0) + (.40 - 1.75) * k; const f = Math.tan(kam.fov * Math.PI / 360), d = Math.max(hoehe / 2 / f, breite / 2 / f / a); ziel.y -= 2 * f * d * un / 2; const w = sicht.x + Math.sin(t * .11) * .025, h = .035 + sicht.hoch + Math.sin(t * .083) * .008 + .02 * (1 - k); ziel.x += (a > 1.15 ? .10 : 0) * (1 - k); kam.position.set(ziel.x + Math.sin(w) * Math.cos(h) * d, ziel.y + Math.sin(h) * d + .10 * (1 - k), ziel.z + Math.cos(w) * Math.cos(h) * d); kam.lookAt(ziel); kam.updateMatrixWorld(); }
    let zeit = 0, auf = 1, blinz = 2.5, dpr = 1, finger = null, windK = .45, tanz = 0; const lage = { hx: 0, hv: 0 };
    function groesse(b, h, d) { dpr = d; r.setPixelRatio(d); r.setSize(b, h, false); const B = r.getDrawingBufferSize(new THREE.Vector2()); bild.groesse(B.x, B.y); kam.aspect = b / h; kam.updateProjectionMatrix(); gemein.uPunkt.value = B.y / 900; gemein.uGr.value.copy(B); }
    function tick(dt) {
        zeit += dt; gemein.uZeit.value = zeit; W.tick(zeit);
        // turning with weight
        if (tanz > 0) { tanz -= dt; const k = Math.min(1, tanz / 1.2) * Math.min(1, (o.tanzDauer || 9) - tanz); om += (1.75 * Math.max(0, k) - om) * Math.min(1, dt * 1.6); phiZiel = phi; } else if (finger && finger.dreht) { om = Math.max(-5, Math.min(5, (phiZiel - phi) * 9)); } else { om += ((phiZiel - phi) * 3.2 - om * 2.6) * Math.min(1, dt * 3.4); }
        if (!unterwegs) { phi += om * Math.min(.05, dt + (tick.rest || 0)); tick.rest = 0; } else { tick.rest = (tick.rest || 0) + dt; }
        const wi = gemein.uWiege.value; wi.set(Math.sin(zeit * .62) * .020, Math.sin(zeit * .41 + 1) * .010, Math.sin(zeit * 1.25) * .0012, .0016 * Math.sin(zeit * 1.25));
        if (!unterwegs && !o.still) { unterwegs = true; const p = puffer || undefined, tr = p ? Object.values(p).map(x => x.buffer) : []; puffer = null; arb.postMessage({ dt: Math.max(dt, tick.simRest || dt), phi, wind: windK, wiege: [wi.x, wi.y, wi.z], finger: finger && finger.wind ? finger.wind : null, puffer: p }, tr); }
        figur.rotation.y = simPhi; gemein.uDreh.value.set(Math.cos(simPhi), Math.sin(simPhi));
        // hair lags behind the turn
        lage.hv += ((om * .30 - lage.hx) * 26 - lage.hv * 5) * dt; lage.hx += lage.hv * dt; uHaar.uHaar.value.set(Math.max(-1.1, Math.min(1.1, lage.hx)), windK, 0);
        // eyelids
        blinz -= dt; const l = blinz < 0 ? Math.max(0, 1 - Math.abs(-blinz - .11) / .10) : 0; uH.uLid.value = o.augen === undefined ? Math.min(1, l * 1.2) : o.augen; if (blinz < -.24) { blinz = 3 + 4 * Math.abs(Math.sin(zeit * 7.7)); }
        for (const b in laufend) { const u = stoffe[b].userData.u; u.uFluss.value.w += laufend[b].v * dt * (1 + u.uFluss.value.w * .5); if (u.uFluss.value.w > (b === 'rock' ? 3.9 : 2.4)) { u.cA1.value.copy(u.cB1.value); u.cA2.value.copy(u.cB2.value); u.pA.value.copy(u.pB.value); u.pA2.value.copy(u.pB2.value); u.uFertig.value = 1; delete laufend[b]; } }
        for (const [z, n] of [['untenZ', 'unten'], ['nahZ', 'nah'], ['xZ', 'x'], ['hochZ', 'hoch']]) { sicht[n] += (sicht[z] - sicht[n]) * Math.min(1, dt * 3.2); }
        zeig.x += (zeig.zx - zeig.x) * Math.min(1, dt * 2.5); zeig.y += (zeig.zy - zeig.y) * Math.min(1, dt * 2.5); licht.position.set(-2.2 + zeig.x * 2.6, 3.6 - zeig.y * 1.2, 3.4); kante1.position.set(-3.0 + zeig.x * 2.2, 3.2 - zeig.y, -4.0); szene.environmentRotation.y = zeig.x * .7;
        richteKamera(zeit); spinne(zeit); glut.forEach(g => { g.position.copy(g.userData.p); }); lampe.position.copy(gR).add(V(0, 0, .06));
        bild.ende.uniforms.blende.value += (auf - bild.ende.uniforms.blende.value) * Math.min(1, dt * 2);
    }
    let spFein = .5, bildNr = 0; const aus = () => [faeden, W.staub, glut[0], glut[1]];
    let guete = 2;
    // on slower devices mirror and shadow take turns, one picture each
    function zeichne() { r.info.reset(); bildNr++; const wechsel = guete < 2 && !o.festhalten; r.shadowMap.autoUpdate = false; if (!wechsel || bildNr % 2) { r.shadowMap.needsUpdate = true; } if (!wechsel || bildNr % (guete ? 2 : 4) === 0 || bildNr < 4) { const n = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; W.spiegel(szene, kam, aus(), spFein); r.shadowMap.needsUpdate = n; } bild.zeichne(szene, kam, zeit); }
    for (const b in o.start) { setze(b, o.start[b]); }
    return { r, kam, szene, sicht, figur, setze, faerbe, trifft, lichtNach: (x, y) => { zeig.zx = x; zeig.zy = y; }, get drehtempo() { return om; }, tick, zeichne, groesse, wahl, info: () => ({ aufrufe: r.info.render.calls, dreiecke: r.info.render.triangles, simMs, dpr, texturen: r.info.memory.textures, geo: r.info.memory.geometries }),
        dreheUm: d => { phiZiel += d; }, haltDreh: x => { finger = x ? { ...(finger || {}), dreht: true } : null; if (!x) { phiZiel = phi + om * .55; } }, wind: (px, py, vx, vy) => { if (px === null) { finger = finger && finger.dreht ? { dreht: true } : null; return; } strahl.setFromCamera(new THREE.Vector2(px * 2 - 1, 1 - py * 2), kam); const p = strahl.ray.at(kam.position.length() - .35, V(0, 0, 0)); finger = { ...(finger || {}), wind: { x: p.x, y: p.y, z: p.z, vx, vy, vz: -.6, r: .42 } }; }, windstaerke: x => { windK = x; }, tanze: s => { tanz = o.tanzDauer = s; }, get tanzt() { return tanz > 0; }, blende: x => { auf = x; }, sofortHell: () => { auf = 1; bild.ende.uniforms.blende.value = 1; }, qualitaet: s => { guete = s; spFein = [.25, .4, .55][s]; const p = s ? 4 : 2; if (bild.probe !== p) { bild.probe = p; const b = bild.b, h = bild.h; bild.b = 0; if (b) { bild.groesse(b, h); } } }, hand: () => [gR.clone().project(kam), gL.clone().project(kam)], tuch, dreieck: null, ende: () => { arb.terminate(); r.dispose(); } };
}
