/* bild.js - the picture after drawing: soft glow over five steps, film curve that keeps the colours, a little vignette and grain. */
import * as THREE from '../lib/three.module.js';
const VS = 'varying vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export class Bild {
    constructor(r, o = {}) {
        this.r = r; this.s = new THREE.Scene(); this.k = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.s.add(this.q);
        const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 vU;' + f, uniforms: u, depthTest: false, depthWrite: false });
        this.ab = mat(`uniform sampler2D t; uniform vec2 p; uniform float ersterSchritt; vec3 h(vec2 o) { vec3 c = texture2D(t, vU + o * p).rgb; if (ersterSchritt > .5) { c = min(c, vec3(14.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.75, 2.2, l) / (1. + l * .10); } return c; }
            void main() { vec3 c = h(vec2(0.)) * .25; c += (h(vec2(-1., -1.)) + h(vec2(1., -1.)) + h(vec2(-1., 1.)) + h(vec2(1., 1.))) * .125; c += (h(vec2(-2., 0.)) + h(vec2(2., 0.)) + h(vec2(0., -2.)) + h(vec2(0., 2.))) * .0625; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, p: { value: new THREE.Vector2() }, ersterSchritt: { value: 0 } });
        this.auf = mat('uniform sampler2D t, b; uniform vec2 p; uniform float g; void main() { vec3 c = vec3(0.); for (int y = -1; y <= 1; y++) { for (int x = -1; x <= 1; x++) { float w = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.) / 16.; c += texture2D(t, vU + vec2(x, y) * p).rgb * w; } } gl_FragColor = vec4(texture2D(b, vU).rgb + c * g, 1.); }', { t: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, g: { value: 1 } });
        this.ende = mat(`uniform sampler2D t, b; uniform float leucht, zeit, blende; uniform vec2 gr;
            vec3 kurve(vec3 x) { x *= .92; float l = max(x.r, max(x.g, x.b)); vec3 a = clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); float m = clamp((l * (2.51 * l + .03)) / (l * (2.43 * l + .59) + .14), 0., 1.); vec3 hue = x / max(l, 1e-4) * m; hue = mix(hue, vec3(m), smoothstep(1.2, 9., l) * .8); return mix(a, hue, .62); }
            void main() { vec3 c = texture2D(t, vU).rgb + texture2D(b, vU).rgb * leucht; vec2 q = vU - .5; c *= 1. - .55 * smoothstep(.25, .95, length(q * vec2(1., .92)) * 1.15); c = kurve(c); c = mix(c, c * c * (3. - 2. * c), .34); float l = dot(c, vec3(.3, .55, .15)); c = mix(vec3(l), c, 1.16); c += vec3(.012, .006, .030) * (1. - l);
                c = mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); float n = fract(sin(dot(gl_FragCoord.xy + zeit, vec2(12.9898, 78.233))) * 43758.5453); c += (n - .5) * .012; gl_FragColor = vec4(c * blende, 1.); }`, { t: { value: null }, b: { value: null }, leucht: { value: .30 }, zeit: { value: 0 }, blende: { value: 1 }, gr: { value: new THREE.Vector2() } });
        this.stoffe = [this.ab, this.auf, this.ende]; this.probe = o.probe === undefined ? 4 : o.probe; this.b = this.h = 0;
    }
    groesse(b, h) {
        if (b === this.b && h === this.h) { return; } this.b = b; this.h = h; this.frei();
        this.ziel = new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType, samples: this.probe }); this.st = []; let x = b, y = h;
        for (let i = 0; i < 5; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); const n = () => new THREE.WebGLRenderTarget(x, y, { type: THREE.HalfFloatType, depthBuffer: false }); this.st.push([n(), n()]); }
    }
    setzeProbe(p) { if (p === this.probe) { return; } this.probe = p; if (this.ziel) { this.ziel.dispose(); this.ziel = new THREE.WebGLRenderTarget(this.b, this.h, { type: THREE.HalfFloatType, samples: p }); } }
    frei() { if (this.ziel) { this.ziel.dispose(); this.st.forEach(s => s.forEach(z => z.dispose())); } }
    lauf(m, z) { this.q.material = m; this.r.setRenderTarget(z); this.r.render(this.s, this.k); }
    zeichne(szene, kamera, zeit, nach = null, glut = 1) {
        const r = this.r; r.setRenderTarget(this.ziel); r.clear(); r.render(szene, kamera); let v = this.ziel.texture; const a = this.ab.uniforms, u = this.auf.uniforms;
        if (glut) { for (let i = 0; i < 5; i++) { a.t.value = v; a.p.value.set(1 / (this.b >> i), 1 / (this.h >> i)); a.ersterSchritt.value = i ? 0 : 1; this.lauf(this.ab, this.st[i][0]); v = this.st[i][0].texture; }
        for (let i = 3; i >= 0; i--) { u.t.value = v; u.b.value = this.st[i][0].texture; u.p.value.set(1 / this.st[i + 1][0].width, 1 / this.st[i + 1][0].height); u.g.value = .85; this.lauf(this.auf, this.st[i][1]); v = this.st[i][1].texture; } }
        const e = this.ende.uniforms; e.t.value = this.ziel.texture; e.b.value = v; e.leucht.value = glut ? .30 : 0; e.zeit.value = zeit % 7; this.lauf(this.ende, nach);
    }
}
