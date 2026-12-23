// anruf.js: das Handy auf dem Tisch, Clem am Telefon und das Buchstabenlegen auf der Anzeige
import * as T from "./drei.js";
import { FENSTER, WAND } from "./zug.js";
import { R } from "./welt.js";

const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const FY = FENSTER.y, HB = .0752, HH = .1560, RU = .0112;

// ---------- das Handy ----------
export class Handy {
  constructor(zug, video) { // video: { warte, rede } Texturen
    const g = this.g = new T.Group(); zug.ihr.add(g); this.Z = zug; const rund = (b, h, r) => { const s = new T.Shape(); s.moveTo(-b + r, -h); s.lineTo(b - r, -h); s.absarc(b - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(b, h - r); s.absarc(b - r, h - r, r, 0, Math.PI / 2); s.lineTo(-b + r, h); s.absarc(-b + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-b, -h + r); s.absarc(-b + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
    const kg = new T.ExtrudeGeometry(rund(HB / 2 - .0008, HH / 2 - .0008, RU), { depth: .0062, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 3, curveSegments: 10 }); kg.translate(0, 0, -.0072); this.lm = { value: 1 };
    const k = new T.Mesh(kg, new T.ShaderMaterial({ uniforms: { lk: zug.L.lk, aussen: zug.L.aussen, schein: this.schein = { value: 0 } }, vertexShader: `varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`, fragmentShader: `precision highp float;varying vec3 n,v;uniform float lk,schein;uniform vec3 aussen;void main(){vec3 m=normalize(n);float f=pow(1.-clamp(dot(m,v),0.,1.),2.);vec3 c=vec3(.016,.012,.022)+vec3(.30,.25,.40)*f*(.25+.6*lk)+vec3(1.,.62,.38)*pow(max(dot(m,normalize(vec3(-.5,.75,.4))),0.),6.)*.35*lk+aussen*f*.4+vec3(.30,.22,.45)*schein*f;gl_FragColor=vec4(c,1.);}` })); g.add(k);
    const c = this.c = document.createElement("canvas"); c.width = 512; c.height = 1096; this.x = c.getContext("2d"); this.ot = new T.CanvasTexture(c); this.ot.generateMipmaps = true; this.ot.minFilter = T.LinearMipmapLinearFilter; this.ot.anisotropy = 4;
    const u = this.u = { w: video.warte, r: video.rede, o: { value: this.ot }, an: { value: 0 }, vid: { value: 0 }, misch: { value: 0 }, stoer: { value: 0 }, zeit: R.zeit, puls: { value: 0 }, lampe: { value: 0 }, grau: { value: 0 } };
    const sg = new T.ShapeGeometry(rund(HB / 2 - .0022, HH / 2 - .0022, RU - .0016), 12); { const p = sg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / (HB - .0044) + .5; uv[i * 2 + 1] = p.getY(i) / (HH - .0044) + .5; } sg.setAttribute("uv", new T.BufferAttribute(uv, 2)); }
    const s = this.schirm = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: u, vertexShader: `varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;varying vec2 q;uniform sampler2D w,r,o;uniform float an,vid,misch,stoer,zeit,puls,lampe,grau;float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){vec2 p=q;float z=floor(zeit*22.),b=step(1.-.55*stoer,H(vec2(floor(q.y*17.),z)))*stoer;p.x+=(H(vec2(floor(q.y*17.),z+3.))-.5)*.34*b;vec2 bl=mix(vec2(400.,860.),vec2(26.,56.),min(1.,stoer*1.4));vec2 pp=stoer>.03?(floor(p*bl)+.5)/bl:p;
      vec3 a=mix(texture2D(w,pp).rgb,texture2D(r,pp).rgb,misch);if(stoer>.03){a.r=mix(a.r,mix(texture2D(w,pp+vec2(.02*stoer,0.)).r,texture2D(r,pp+vec2(.02*stoer,0.)).r,misch),.8);a*=1.-.25*b;}
      a=pow(a,vec3(1.32))*1.02;a*=.80+.34*lampe;a+=vec3(1.,.62,.36)*.05*lampe;float l=dot(a,vec3(.3,.59,.11));a=mix(a,vec3(l)*.42,grau);
      vec4 t=texture2D(o,q);vec3 hg=mix(vec3(.050,.022,.095),vec3(.150,.075,.260),q.y)+vec3(.20,.10,.36)*exp(-dot((q-vec2(.5,.66))*vec2(1.6,2.8),(q-vec2(.5,.66))*vec2(1.6,2.8))*3.)*(.7+.3*puls);
      vec3 c=mix(hg,a,vid);c=mix(c,pow(t.rgb,vec3(1.35)),t.a);c*=an;c+=vec3(.010,.008,.016);c+=vec3(1.,.95,1.)*.020*smoothstep(.02,.0,abs(q.x*.7+q.y-1.05)-.10);gl_FragColor=vec4(c,1.);}` })); s.position.z = .0004; g.add(s);
    this.text = ""; this.zustand("aus"); this.q0 = new T.Quaternion(); this.p0 = new T.Vector3(); this.q1 = new T.Quaternion(); this.p1 = new T.Vector3(); this.M = new T.Matrix4(); this.e = new T.Vector3();
  }
  herz(x, y, g, f) { const c = this.x; c.fillStyle = f; c.beginPath(); c.moveTo(x, y + g * .42); c.bezierCurveTo(x - g * .62, y, x - g * .52, y - g * .46, x - g * .24, y - g * .46); c.bezierCurveTo(x - g * .08, y - g * .46, x, y - g * .34, x, y - g * .22); c.bezierCurveTo(x, y - g * .34, x + g * .08, y - g * .46, x + g * .24, y - g * .46); c.bezierCurveTo(x + g * .52, y - g * .46, x + g * .62, y, x, y + g * .42); c.fill(); }
  hoerer(x, y, r, w) { const c = this.x; c.save(); c.translate(x, y); c.rotate(w); c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = r * .30; c.beginPath(); c.arc(0, r * .42, r * .66, Math.PI * 1.17, Math.PI * 1.83); c.stroke(); c.lineWidth = r * .40; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * .56, r * .10); c.lineTo(s * r * .52, r * .20); c.stroke(); } c.restore(); }
  zustand(z, info = "") {
    const s = z + info; if (s === this.text) return; this.text = s; this.z = z; const c = this.x; c.clearRect(0, 0, 512, 1096); c.textAlign = "center"; c.textBaseline = "alphabetic";
    if (z === "klingelt") { c.fillStyle = "#fff"; c.font = "600 88px Schmal, sans-serif"; const b = c.measureText("Clem").width; c.fillText("Clem", 256 - 34, 270); this.herz(256 + b / 2 + 8, 240, 56, "#b98cff"); c.font = "500 36px Lauftext, sans-serif"; c.fillStyle = "rgba(255,255,255,.72)"; c.fillText("ruft an …", 256, 330); c.fillStyle = "#34c36b"; c.beginPath(); c.arc(256, 880, 82, 0, 7); c.fill(); this.hoerer(256, 880, 82, -.62); c.fillStyle = "rgba(255,255,255,.80)"; c.font = "500 32px Lauftext, sans-serif"; c.fillText("Annehmen", 256, 1016); }
    if (z === "spricht") { const v = c.createLinearGradient(0, 0, 0, 170); v.addColorStop(0, "rgba(8,4,16,.62)"); v.addColorStop(1, "rgba(8,4,16,0)"); c.fillStyle = v; c.fillRect(0, 0, 512, 170); c.fillStyle = "#fff"; c.font = "600 44px Schmal, sans-serif"; c.fillText("Clem", 256, 74); c.font = "500 30px Lauftext, sans-serif"; c.fillStyle = "rgba(255,255,255,.78)"; c.fillText(info, 256, 112); }
    if (z === "weg") { c.fillStyle = "rgba(6,3,14,.55)"; c.fillRect(0, 0, 512, 1096); c.fillStyle = "#fff"; c.font = "600 52px Schmal, sans-serif"; c.fillText("Kein Netz", 256, 540); c.font = "500 32px Lauftext, sans-serif"; c.fillStyle = "rgba(255,255,255,.70)"; c.fillText("Tunnel", 256, 592); }
    this.ot.needsUpdate = true;
  }
  // auf: 0 = lehnt am Fenster, 1 = in der Hand; weg: 0..1 sinkt nach unten aus dem Bild
  lage(kamera, auf, weg, rappel, uhr, ecke = 0, pult = 0) {
    this.p0.set(.368, FY - .692 + HH * .5 * .955, WAND + .158); this.e.set(0, 0, 0); this.q0.setFromAxisAngle(this.e.set(1, 0, 0), -.30); this.q1.setFromAxisAngle(this.e.set(0, 1, 0), .05); this.q0.premultiply(this.q1);
    if (rappel) { this.p0.x += Math.sin(uhr * 190) * .0009 * rappel; this.q1.setFromAxisAngle(this.e.set(0, 0, 1), Math.sin(uhr * 173) * .006 * rappel); this.q0.multiply(this.q1); }
    if (auf > 0) {
      this.Z.ihr.updateMatrixWorld(); this.M.copy(this.Z.ihr.matrixWorld).invert().multiply(kamera.matrixWorld); const pu = pult * (1 - ecke), D = .335 + .30 * ecke + .105 * pu, hh = Math.tan(kamera.fov * Math.PI / 360) * D, y = -hh * ((.435 + 1.6 * weg) * (1 - ecke) * (1 - pu) - .60 * ecke - .086 * pu), sw = Math.sin(uhr * 1.1) * .0012 + (ecke * .56 + pu * .50) * hh * kamera.aspect; this.p1.set(sw, y + Math.sin(uhr * .83) * .0010, -D).applyMatrix4(this.M); this.q1.setFromRotationMatrix(this.M); const n = new T.Quaternion().setFromAxisAngle(this.e.set(1, 0, 0), -.10 + Math.sin(uhr * .7) * .008); this.q1.multiply(n); const m = new T.Quaternion().setFromAxisAngle(this.e.set(0, 0, 1), Math.sin(uhr * .9) * .006 + .012); this.q1.multiply(m);
      const s = auf * auf * (3 - 2 * auf); this.g.position.lerpVectors(this.p0, this.p1, s); this.g.position.y += Math.sin(s * 3.14) * .05; this.g.quaternion.slerpQuaternions(this.q0, this.q1, s);
    } else { this.g.position.copy(this.p0); this.g.quaternion.copy(this.q0); }
    this.g.visible = weg < 1;
  }
}

// ---------- Regie: welcher Clip kommt wann ----------
export class Regie {
  constructor(F, plan, ton) { this.F = F; this.p = plan; this.ton = ton; this.neu(); }
  neu() { clearTimeout(this.uhr); this.jetzt = null; this.warten = []; this.gesagt = {}; this.tipps = 0; this.ruhe = 0; this.stoer = 0; this.dauer = 0; this.stimme?.stop?.(.05); this.stimme = null; this.lauf = (this.lauf || 0) + 1; }
  // wichtig: unterbricht, was gerade läuft
  async sag(n, wichtig = false) {
    const c = this.p.clips[n]; if (!c) return; if (this.jetzt && !wichtig) { if (this.warten.length < 2) this.warten.push(n); return; } if (wichtig) this.warten = []; const lauf = ++this.lauf; this.gesagt[n] = true; this.jetzt = n; this.stimme?.stop?.(.06); this.F.C.rede.direkt(); const v = this.F.vr; this.F.ereignis("sagt", this.F, null);
    await new Promise((ok) => { const f = () => { v.removeEventListener("seeked", f); clearTimeout(u); ok(); }, u = setTimeout(f, 450); v.addEventListener("seeked", f); v.pause(); v.currentTime = c.a + .001; }); if (lauf !== this.lauf) return;
    await v.play().catch(() => {}); if (lauf !== this.lauf) return; this.F.H.u.misch.value = 1; this.stoer = .55; this.t = 0; this.dauer = c.e - c.a; this.stimme = this.ton?.spiel("anruf", { laut: 1, ab: c.a, lang: this.dauer }); this.F.ereignis("sagt", this.F, c);
  }
  schritt(dt) {
    this.stoer *= Math.exp(-dt * 9); if (this.stoer < .02) this.stoer = 0; const v = this.F.vr;
    if (this.jetzt && this.dauer) { this.t += dt; const c = this.p.clips[this.jetzt]; if (this.t >= this.dauer) { const n = this.jetzt; this.dauer = 0; if (c.halt) { v.pause(); this.F.ereignis("clipende", this.F, n); return; } this.jetzt = null; v.pause(); this.F.H.u.misch.value = 0; this.stoer = .35; this.F.ereignis("sagt", this.F, null); this.F.ereignis("clipende", this.F, n); if (this.warten.length) { const w = this.warten.shift(); setTimeout(() => { if (!this.jetzt) this.sag(w); }, 500); } } }
    else if (!this.jetzt) this.ruhe += dt;
  }
}

// ---------- zwei Hinweise aus dem Tresor als Kofferanhänger unter der Anzeige (der dritte ist die Tasche selbst) ----------
export const HINWEISE = ["Es sind 3 bis 4 Teile.", "Am Ende steht kein Wer und kein Was, sondern ein Wo."];
export class Anhaenger {
  constructor(zug, wort = "HINWEIS") {
    const N = this.N = 2, M = zug.tafelMass, B = 512, H = 264, c = this.c = document.createElement("canvas"); c.width = B * N; c.height = H * 2; this.x = c.getContext("2d"); this.B = B; this.H = H; this.wort = wort; this.b = .368; this.h = this.b * H / B; this.y0 = M.y - M.h / 2 - .028; this.lang = [.040, .040 + this.h + .030]; this.x0 = -.218; this.g = new T.Group(); zug.ihr.add(this.g); this.g.visible = false;
    this.t = new T.CanvasTexture(c); this.t.generateMipmaps = true; this.t.minFilter = T.LinearMipmapLinearFilter; this.t.anisotropy = 4; this.D = []; this.neu();
    for (let i = 0; i < N; i++) {
      const a = new T.Group(); a.position.set(this.x0, this.y0, M.z + .018 - .006 * i); this.g.add(a); const f = new T.Mesh(new T.PlaneGeometry(.0035, this.lang[i] + .035), new T.MeshBasicMaterial({ color: 0x6a55a0 })); f.position.y = -(this.lang[i] + .035) / 2 + .012; a.add(f); const d = new T.Group(); d.position.y = -this.lang[i]; a.add(d); const u = { t: { value: this.t }, i: { value: i }, lk: zug.L.lk, hell: { value: 0 } };
      const m = new T.Mesh(new T.PlaneGeometry(this.b, this.h), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: `varying vec2 q;varying vec3 n;void main(){q=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;varying vec2 q;varying vec3 n;uniform sampler2D t;uniform float i,lk,hell;void main(){bool v=gl_FrontFacing;vec2 p=v?q:vec2(1.-q.x,q.y);vec4 c=texture2D(t,vec2((p.x+i)/2.,(p.y+(v?1.:0.))*.5));if(c.a<.5)discard;float l=.42+.42*abs(n.z)+.16*lk;vec3 f=pow(c.rgb,vec3(1.75))*l*.50;f+=vec3(.42,.24,.80)*hell*.16;gl_FragColor=vec4(f,1.);}` })); m.position.y = -this.h / 2; m.frustumCulled = false; d.add(m); this.D.push({ a, d, u });
    }
  }
  neu() { this.um = [false, false]; this.herz = [false, false]; this.w = [0, 0]; this.wz = [0, 0]; this.da = 0; this.raus = false; this.zeit = 0; this.malen(); }
  malen() {
    const c = this.x, { B, H } = this; c.clearRect(0, 0, B * 2, H * 2); for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) {
      c.save(); c.translate(i * B, r * H); c.beginPath(); c.moveTo(70, 5); c.lineTo(B - 70, 5); c.quadraticCurveTo(B - 62, 5, B - 56, 11); c.lineTo(B - 12, 55); c.quadraticCurveTo(B - 6, 61, B - 6, 70); c.lineTo(B - 6, H - 22); c.quadraticCurveTo(B - 6, H - 6, B - 22, H - 6); c.lineTo(22, H - 6); c.quadraticCurveTo(6, H - 6, 6, H - 22); c.lineTo(6, 70); c.quadraticCurveTo(6, 61, 12, 55); c.lineTo(56, 11); c.quadraticCurveTo(62, 5, 70, 5); c.closePath(); const v = c.createLinearGradient(0, 0, B * .4, H); v.addColorStop(0, "#f7f0ff"); v.addColorStop(1, "#d8c4f0"); c.fillStyle = v; c.fill(); c.lineWidth = 3; c.strokeStyle = "#a98bd3"; c.stroke();
      c.fillStyle = "#7a49cf"; c.beginPath(); c.arc(B / 2, 30, 17, 0, 7); c.fill(); c.fillStyle = "#1a0f2c"; c.beginPath(); c.arc(B / 2, 30, 8, 0, 7); c.fill(); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = "#23113d";
      if (r === 0) { c.font = "600 34px Tafel, sans-serif"; try { c.letterSpacing = "6px"; } catch {} c.fillStyle = "#6c4bad"; c.fillText(this.wort, B / 2 + 3, 98); try { c.letterSpacing = "0px"; } catch {} c.fillStyle = "#23113d"; c.font = "600 138px Tafel, sans-serif"; c.fillText(String(i + 1), B / 2, 226); }
      else { let g = 48, Z; for (; g > 28; g -= 2) { c.font = `500 ${g}px Lauftext, sans-serif`; Z = []; let z = ""; for (const w of HINWEISE[i].split(" ")) { const n = z ? z + " " + w : w; if (c.measureText(n).width > B - 40 && z) { Z.push(z); z = w; } else z = n; } Z.push(z); if (Z.length * g * 1.16 < H - 82) break; } const y0 = 62 + (H - 74) / 2 - Z.length * g * 1.16 / 2 + g * .82; Z.forEach((z, k) => c.fillText(z, B / 2, y0 + k * g * 1.16)); }
      if (this.herz[i]) { const x = B - 46, y = H - 48, g = 46; c.fillStyle = "#8a4fe0"; c.beginPath(); c.moveTo(x, y + g * .42); c.bezierCurveTo(x - g * .62, y, x - g * .52, y - g * .46, x - g * .24, y - g * .46); c.bezierCurveTo(x - g * .08, y - g * .46, x, y - g * .34, x, y - g * .22); c.bezierCurveTo(x, y - g * .34, x + g * .08, y - g * .46, x + g * .24, y - g * .46); c.bezierCurveTo(x + g * .52, y - g * .46, x + g * .62, y, x, y + g * .42); c.fill(); }
      c.restore(); } this.t.needsUpdate = true;
  }
  drehe(i) { this.um[i] = !this.um[i]; this.wz[i] += Math.PI; }
  naechster() { return this.um.indexOf(false); }
  haken(i) { if (!this.herz[i]) { this.herz[i] = true; this.D[i].u.hell.value = 1; this.malen(); } }
  // Punkt in Zugkoordinaten auf der Ebene der Anhänger
  trifft(x, y) { if (!this.g.visible || this.da < .8) return -1; for (let i = 0; i < 2; i++) if (Math.abs(x - this.x0) < this.b / 2 + .012 && y < this.y0 - this.lang[i] + .014 && y > this.y0 - this.lang[i] - this.h - .014) return i; return -1; }
  schritt(dt, uhr, an) {
    this.da = klemm(this.da + (an && !this.raus ? dt / 1.1 : -dt / .7)); this.g.visible = this.da > .002; if (!this.g.visible) return; const e = this.da, f = 1 - (1 - e) ** 3, fed = e < 1 && !this.raus ? Math.sin(e * 9) * (1 - e) * .05 : 0;
    this.D.forEach((d, i) => { this.w[i] += (this.wz[i] - this.w[i]) * (1 - Math.exp(-dt * 7)); d.a.position.y = this.y0 + (1 - f) * .34 - fed; const s = Math.sin(uhr * 1.65 + i * .9) * .028 + Math.sin(uhr * 3.1 + i * 2.1) * .010 + (this.wz[i] - this.w[i]) * .035; d.a.rotation.z = s * (i ? .55 : 1); d.d.rotation.y = this.w[i] + Math.sin(uhr * 1.1 + i * 1.7) * .07; d.u.hell.value *= Math.exp(-dt * 2.2); });
  }
}

// ---------- ihre Reisetasche: geht auf, die 19 Buchstaben fliegen auf den Tisch (pult.js) ----------
export class Tasche {
  constructor(zug) {
    this.Z = zug; const g = this.g = new T.Group(); g.position.set(.058, FY - .693, WAND + .245); zug.ab.add(g); this.NS = 40; this.NT = 44; this.A = .130; this.Bz = .080; this.H = .120; this.auf = -1; const ex = { ver: { value: g.position.clone() }, fu: { value: .42 } };
    const n = (this.NS + 1) * (this.NT + 1), q = this.geo = new T.BufferGeometry(), uv = new Float32Array(n * 2), ix = []; this.pos = new Float32Array(n * 3); for (let i = 0; i <= this.NS; i++) for (let j = 0; j <= this.NT; j++) { const k = i * (this.NT + 1) + j; uv[k * 2] = i / this.NS * 2 - 1; uv[k * 2 + 1] = j / this.NT; if (i && j) ix.push(k - this.NT - 2, k - 1, k, k - this.NT - 2, k, k - this.NT - 1); }
    q.setAttribute("position", new T.BufferAttribute(this.pos, 3)); q.setAttribute("uv", new T.BufferAttribute(uv, 2)); q.setIndex(ix);
    const m = new T.Mesh(q, zug.stoff([.215, .085, .345], 16, `float innen=gl_FrontFacing?0.:1.;float ge=N(p.xy*900.)*.5+N(p.xz*700.)*.5;k*=.72+.56*ge;float bd=ss(.075,.060,abs(abs(u.x)-.52));vec3 le=vec3(.34,.155,.075)*(.75+.5*N(p.xy*vec2(260.,90.)));k=mix(k,le,bd);k=mix(k,vec3(.60,.42,.28),bd*ss(.010,.004,abs(abs(abs(u.x)-.52)-.052))*step(.5,fract(u.y*46.)));float zp=min(u.y,1.-u.y);k=mix(k,vec3(.055,.035,.085),ss(.050,.040,zp));k=mix(k,vec3(.62,.55,.66),ss(.012,.005,zp)*(.45+.55*step(.45,fract(u.x*34.))));k=mix(k,le*.9,ss(.86,.885,abs(u.x)));k*=1.-innen*.72;`, ex));
    m.frustumCulled = false; g.add(m);
    // Henkel
    const leder = zug.stoff([.30, .135, .065], 20, `k*=.8+.4*N(p.xy*300.);`, ex); for (const s of [-1, 1]) { const P = [], N_ = 26, V = [], I = [], r = .0052; for (let i = 0; i <= N_; i++) { const t = i / N_, w = Math.PI * t; P.push([-.52 * this.A * Math.cos(w), this.H * .74 + Math.sin(w) ** .8 * .066, s * (this.Bz * .82 - Math.sin(w) * .026)]); } P.forEach(([x, y, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N_, i + 1)], d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u1 = new T.Vector3(0, 0, 1).cross(d).normalize(), v1 = d.clone().cross(u1); for (let j = 0; j <= 8; j++) { const w = j / 8 * 6.2832; V.push(x + (u1.x * Math.cos(w) + v1.x * Math.sin(w)) * r, y + (u1.y * Math.cos(w) + v1.y * Math.sin(w)) * r, z + (u1.z * Math.cos(w) + v1.z * Math.sin(w)) * r); if (i && j) { const k = i * 9 + j; I.push(k - 10, k - 1, k, k - 10, k, k - 9); } } }); const h = new T.BufferGeometry(); h.setAttribute("position", new T.BufferAttribute(new Float32Array(V), 3)); h.setAttribute("uv", new T.BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); h.setIndex(I); h.computeVertexNormals(); const hm = new T.Mesh(h, leder); hm.frustumCulled = false; g.add(hm); (this.hk ||= []).push(hm); }
    // Schein aus dem Inneren
    this.sch = { hell: { value: 0 } }; const s = new T.Mesh(new T.PlaneGeometry(.62, .50), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: this.sch, vertexShader: `varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 q;uniform float hell;void main(){vec2 p=(q-vec2(.5,.20))*vec2(1.,1.25);float d=length(p*vec2(1.,p.y>0.?.72:2.4));gl_FragColor=vec4(vec3(.66,.40,1.)*exp(-d*d*26.)*hell,1.);}` })); s.position.set(0, this.H + .13, .02); s.renderOrder = 19; g.add(s); this.sm = s;
    this.form(0);
  }
  form(auf) {
    if (Math.abs(auf - this.auf) < .002) return; this.auf = auf; const { NS, NT, A, Bz, H, pos } = this, e = .77; for (let i = 0; i <= NS; i++) { const s = i / NS * 2 - 1, as = Math.abs(s), w = Math.pow(1 - Math.pow(as, 4.5), .30), off = auf * 1.02 * Math.pow(Math.max(0, 1 - as * as), .75), sack = 1 - auf * .10 * (1 - as); for (let j = 0; j <= NT; j++) { const f = Math.PI / 2 + off + (j / NT) * (2 * Math.PI - 2 * off), c = Math.cos(f), n = Math.sin(f), k = (i * (NT + 1) + j) * 3; pos[k] = A * s; pos[k + 2] = Bz * Math.sign(c) * Math.abs(c) ** e * w * (1 + auf * .10 * Math.max(0, n)); pos[k + 1] = H * (.5 + .5 * Math.sign(n) * Math.abs(n) ** e * (n > 0 ? (.62 + .38 * w) * sack : 1)) + .0015 * Math.sin(s * 19) * Math.max(0, n); } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.hk.forEach((h, i) => { h.rotation.x = (i ? 1 : -1) * auf * .55; h.position.y = -auf * .004; });
  }
  // z: Sekunden seit dem Antippen (<0 = zu)
  bild(z, uhr, lockt) {
    const o = z < 0 ? 0 : glatt(.22, .74, z) * (1 - .82 * glatt(2.6, 3.8, z)); this.form(o); this.sch.hell.value = z < 0 ? 0 : glatt(.3, .8, z) * (1 - glatt(1.9, 3.2, z)) * .85; const wa = lockt && z < 0 ? Math.max(0, Math.sin(uhr * 2.1)) ** 6 : 0; this.g.rotation.z = Math.sin(uhr * 34) * .012 * wa; this.g.position.y = FY - .693 + .006 * wa;
  }
  // liegt der Finger auf der Tasche? (Punkt der Tischebene, großzügig)
  trifft(x, y) { return Math.abs(x - this.g.position.x) < this.A + .10 && y > FY - .80 && y < FY - .38; }
}

// ---------- was sonst noch auf dem Tisch steht: Koffer und Geschenk. Beide gehen auf, beide sind leer ----------
export class Gepaeck {
  constructor(zug) {
    const Y = FY - .693, rund = (b, h, r) => { const s = new T.Shape(); s.moveTo(-b + r, -h); s.lineTo(b - r, -h); s.absarc(b - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(b, h - r); s.absarc(b - r, h - r, r, 0, Math.PI / 2); s.lineTo(-b + r, h); s.absarc(-b + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-b, -h + r); s.absarc(-b + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
    const kiste = (b, t, h, r = .012, f = .005) => { const g = new T.ExtrudeGeometry(rund(b / 2 - f, t / 2 - f, r), { depth: h - 2 * f, bevelEnabled: true, bevelSize: f, bevelThickness: f, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, f, 0); return g; };
    const teil = (g, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.frustumCulled = false; return k; }, mat = (f, gl, mu, o, fu = .40) => zug.stoff(f, gl, mu, { ver: { value: o }, fu: { value: fu } });
    // Koffer: Leder, zwei Schnallen, Griff
    { const g = this.k = new T.Group(), o = new T.Vector3(-.207, Y, WAND + .235); g.position.copy(o); zug.ab.add(g); const b = .226, t = .150, L = `float ge=N(p.xz*320.)*.4+N(p.xy*260.)*.6;k*=.70+.55*ge;float x=p.x+.207;k=mix(k,vec3(.13,.055,.030)*(.8+.4*ge),ss(.0135,.0115,abs(abs(x)-.062)));k=mix(k,vec3(.50,.36,.22),ss(.0125,.0115,abs(abs(x)-.062))*ss(.0100,.0110,abs(abs(x)-.062))*step(.5,fract((p.y+p.z)*130.)));`, le = [.31, .135, .070];
      g.add(teil(kiste(b, t, .062), mat(le, 26, L, o))); const d = this.kd = new T.Group(); d.position.set(0, .062, -t / 2); g.add(d); const od = o.clone().add(new T.Vector3(0, .062, 0)); d.add(teil(kiste(b + .003, t + .003, .036), mat(le, 26, L, od), 0, .001, t / 2)); g.add(teil(new T.PlaneGeometry(b - .02, t - .02).rotateX(-Math.PI / 2), mat([.05, .025, .07], 8, `k*=.7+.6*N(p.xz*240.);`, o, .22), 0, .0635, 0));
      const me = mat([.62, .46, .30], 60, "", o, .55); for (const s of [-1, 1]) { g.add(teil(new T.BoxGeometry(.017, .020, .006), me, s * .062, .060, t / 2 + .003)); } const V = [], I = [], P = [], n = 16; for (let i = 0; i <= n; i++) { const w = Math.PI * i / n; P.push([-.030 * Math.cos(w), .044 - .0 * w, t / 2 + .002 + Math.sin(w) * .017]); } P.forEach(([x, y, z], i) => { for (let j = 0; j <= 6; j++) { const w = j / 6 * 6.2832, dx = Math.cos(Math.PI * i / n), dz = Math.sin(Math.PI * i / n); V.push(x - dx * Math.cos(w) * .0045, y + Math.sin(w) * .0045, z + dz * Math.cos(w) * .0045); if (i && j) { const k = i * 7 + j; I.push(k - 8, k - 1, k, k - 8, k, k - 7); } } }); const h = new T.BufferGeometry(); h.setAttribute("position", new T.BufferAttribute(new Float32Array(V), 3)); h.setAttribute("uv", new T.BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); h.setIndex(I); h.computeVertexNormals(); g.add(teil(h, mat([.16, .07, .04], 30, "", o))); }
    // Geschenk: helles Papier, lila Band, Schleife
    { const g = this.p = new T.Group(), o = new T.Vector3(.262, Y, WAND + .240); g.position.copy(o); zug.ab.add(g); const b = .108, M = `float x=p.x-.262,z=p.z-${(WAND + .240).toFixed(3)};float st=ss(.0020,.0008,length(fract(vec2(x+z*.5,p.y+z*.5)*44.+vec2(0.,.5*floor((x+z*.5)*44.)))-.5)*.02);k=mix(k,vec3(.56,.40,.80),st*.8);float ba=max(ss(.0105,.0095,abs(x)),ss(.0105,.0095,abs(z)));k=mix(k,vec3(.33,.12,.62),ba);`;
      g.add(teil(kiste(b, b, .080, .006, .003), mat([.60, .52, .70], 20, M, o, .30))); g.add(teil(new T.PlaneGeometry(b - .012, b - .012).rotateX(-Math.PI / 2), mat([.05, .03, .08], 6, "", o, .2), 0, .0802, 0)); const d = this.pd = new T.Group(); d.position.y = .080; g.add(d); d.add(teil(kiste(b + .008, b + .008, .022, .006, .003), mat([.64, .56, .74], 20, M, o, .30)));
      const S = mat([.36, .13, .66], 40, `k*=.8+.4*N(p.xy*180.);`, o, .5); for (const s of [-1, 1]) { const V = [], I = [], n = 18; for (let i = 0; i <= n; i++) { const w = 2 * Math.PI * i / n, r = .5 - .5 * Math.cos(w); for (const q of [-1, 1]) V.push(s * (.004 + r * .036), .022 + .017 * r + Math.sin(w) * .013 * (.4 + r), q * (.004 + .006 * r)); if (i) { const k = i * 2; I.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } } const h = new T.BufferGeometry(); h.setAttribute("position", new T.BufferAttribute(new Float32Array(V), 3)); h.setAttribute("uv", new T.BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); h.setIndex(I); h.computeVertexNormals(); d.add(teil(h, S)); } d.add(teil(new T.SphereGeometry(.0075, 10, 8), S, 0, .027, 0)); }
    this.ort = { koffer: [-.207, Y + .055, WAND + .30], tasche: [.058, Y + .065, WAND + .31], geschenk: [.262, Y + .055, WAND + .29] }; this.neu();
  }
  neu() { this.t = { koffer: -1, geschenk: -1 }; this.stellung(); }
  auf(n) { this.t[n] = 0; }
  schritt(dt) { let l = false; for (const n in this.t) if (this.t[n] >= 0) { this.t[n] += dt; l = true; if (this.t[n] > 2.1) this.t[n] = -1; } if (l) this.stellung(); }
  stellung() { const h = (t) => (t < 0 ? 0 : glatt(0, .38, t) * (1 - glatt(1.45, 1.85, t))), k = h(this.t.koffer), p = h(this.t.geschenk), w = (t) => (t < 0 ? 0 : Math.sin(t * 38) * Math.exp(-t * 7) * .02); this.kd.rotation.x = -k * 1.25; this.k.rotation.y = w(this.t.koffer); this.pd.position.y = .080 + p * .062; this.pd.rotation.z = -p * .42; this.pd.position.x = p * .018; this.p.rotation.y = w(this.t.geschenk) * 1.6; }
}
