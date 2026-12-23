// buehne.js: Renderer, Leuchten, Filmkorn, Bildqualität passt sich dem Handy an
import * as T from "./drei.js";
import { R } from "./welt.js";

export function bauBuehne(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: !!window.TEST });
  r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping; r.autoClear = true; r.setClearColor(0x05030b, 1);
  const kamera = new T.PerspectiveCamera(60, 1, .12, 14000);
  let stufe = Math.min(2, window.devicePixelRatio || 1); if (window.TEST) stufe = window.TEST_DPR || 2;
  const ziel = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
  const comp = new T.EffectComposer(r, ziel);
  const rp = new T.RenderPass(new T.Scene(), kamera); comp.addPass(rp);
  const bloom = new T.UnrealBloomPass(new T.Vector2(64, 64), .50, .62, .34); bloom.highPassUniforms.smoothWidth.value = .62; comp.addPass(bloom);
  const film = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, zeit: { value: 0 }, dunkel: { value: 0 }, weiss: { value: 0 }, vig: { value: 1 }, seite: { value: .46 } }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float zeit,dunkel,weiss,vig,seite;float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(tDiffuse,u).rgb;c=c*1.05;c=c/(1.+max(max(c.r,c.g),c.b)*.42)*1.32;   // weiche Schulter, Farben bleiben satt
    vec2 p=(u-.5)*vec2(seite*1.5,1.);c*=mix(1.,smoothstep(.86,.18,length(p)),.55*vig);c=mix(c,vec3(1.,.93,.97),weiss);c*=1.-dunkel;c+=(H(u*vec2(917.,613.)+fract(zeit)*37.)-.5)*.022;gl_FragColor=vec4(pow(max(c,0.),vec3(.84)),1.);}` }); comp.addPass(film);
  let B = 0, Hh = 0;
  function groesse() {
    B = canvas.clientWidth || innerWidth; Hh = canvas.clientHeight || innerHeight; r.setPixelRatio(stufe); r.setSize(B, Hh, false); comp.setPixelRatio(stufe); comp.setSize(B, Hh); bloom.resolution.set(B * stufe / 2, Hh * stufe / 2);
    kamera.aspect = B / Hh; kamera.updateProjectionMatrix(); R.px.value.set(B * stufe, Hh * stufe); R.dpr.value = stufe; film.uniforms.seite.value = B / Hh;
  }
  groesse(); addEventListener("resize", groesse);
  // Qualitätsbremse: wird es zäh, sinkt die Auflösung in Stufen. Bringt das nichts (z. B. Stromsparmodus mit 30 Bildern), geht es zurück und bleibt so.
  let summe = 0, zahl = 0, ruhe = 1200, probe = null, fest = false;
  function messen(ms) {
    if (window.TEST || fest || ms > 250) return; if (ruhe > 0) { ruhe -= ms; return; } summe += ms; if (++zahl < 40) return;
    const m = summe / zahl; summe = zahl = 0;
    if (probe) { const besser = m < probe.m * .88; if (!besser) { stufe = probe.stufe; fest = true; groesse(); return; } probe = null; }
    if (m > 23 && stufe > 1) { probe = { m, stufe }; stufe = Math.max(1, stufe - (m > 34 ? .5 : .3)); groesse(); ruhe = 700; }
  }
  return { r, kamera, film: film.uniforms, bloom, groesse, messen, get stufe() { return stufe; }, zeichne(szene) { rp.scene = szene; comp.render(); } };
}
