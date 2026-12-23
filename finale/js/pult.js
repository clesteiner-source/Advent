// pult.js: der Tisch vor ihr. Darauf liegen die 19 Buchstaben, von hier wandern sie auf die Anzeige.
import * as T from "./drei.js";
import { FENSTER, WAND } from "./zug.js";
import { R } from "./welt.js";

const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const FY = FENSTER.y, BW = .062, BH = .0800, TAN = Math.tan(Math.PI / 6);
// ---------- das Rätsel: 30 leere Felder, 19 Buchstaben, keiner verrät, wo Lücken sind ----------
export const ZIEL = "DATE-NIGHT" + "    IN    " + " BUDAPEST ", BUCHSTABEN = [..."TGUNADHPIESBTDNAEIT"];
const WORT = { 0: ["DATENIGHT", [0, 1, 2, 3, 5, 6, 7, 8, 9]], 1: ["IN", [14, 15]], 2: ["BUDAPEST", [21, 22, 23, 24, 25, 26, 27, 28]] }, PLATZ = [...ZIEL].map((c) => c !== " " && c !== "-");
export class Raetsel {
  constructor(anz, melde, pult) { this.a = anz; this.m = melde; this.p = pult; this.neu(); }
  neu() { this.wer = Array(30).fill(-1); this.da = Array(30).fill(false); this.fest = Array(30).fill(false); this.ort = BUCHSTABEN.map(() => -1); this.luecken = false; this.cursor = 0; this.ziel = this.weg = -1; this.zuege = 0; this.fertig = { 0: false, 1: false, 2: false }; this.geloest = false; this.dreh = 0; this.sicher = -1; this.an = false; this.farben(); }
  darf(i) { return i >= 0 && i < 30 && !this.fest[i] && (!this.luecken || PLATZ[i]) && !(this.fertig[0] && i === 4); }
  naechste() { for (let n = 0; n < 30; n++) { const i = (this.cursor + n) % 30; if (this.wer[i] < 0 && this.darf(i)) return i; } return -1; }
  farben() { const n = this.an && !this.geloest ? this.naechste() : -1; this.a.farbe = this.wer.map((k, i) => (this.fest[i] && this.da[i] ? 2 : i === this.ziel ? 1 : i === n ? 3 : this.luecken && !this.geloest ? (PLATZ[i] ? 4 : i === 4 ? 0 : 5) : 0)); if (this.fertig[0]) this.a.farbe[4] = 2; this.a.malen = true; }
  zeilen() { const t = this.wer.map((k, i) => (i === 4 && (this.luecken || this.fertig[0]) ? "-" : k >= 0 && this.da[i] && i !== this.weg ? BUCHSTABEN[k] : " ")).join(""); return [t.slice(0, 10), t.slice(10, 20), t.slice(20)]; }
  lose() { return this.wer.map((k, i) => (k >= 0 && !this.fest[i] ? i : -1)).filter((i) => i >= 0); }
  text() { return this.lose().map((i) => BUCHSTABEN[this.wer[i]]).join(""); }
  raus(i) { const k = this.wer[i]; this.wer[i] = -1; this.da[i] = this.fest[i] = false; if (k >= 0) this.ort[k] = -1; return k; }
  heim(i) { const k = this.raus(i); if (k >= 0) this.p.runter(k, i); }
  // k: Buchstabe vom Tisch, i: Feld. direkt = sie hat ihn mit dem Finger hingelegt
  lege(k, i, direkt = false, vonHand = true) { if (k < 0 || i < 0) return; if (this.wer[i] >= 0) this.heim(i); this.wer[i] = k; this.ort[k] = i; this.da[i] = false; this.cursor = (i + 1) % 30; if (vonHand) this.zuege++; if (direkt) { this.p.weg(k); this.landet(k); } else { this.p.hoch(k, i, () => this.landet(k)); this.farben(); } }
  landet(k) { const i = this.ort[k]; if (i < 0) return; this.da[i] = true; if (this.sicher === k) { this.fest[i] = true; this.sicher = -1; this.m("rastet", 1); } this.m("liegt", i); this.pruefe(); this.farben(); }
  tippe(k) { const i = this.naechste(); if (i >= 0) this.lege(k, i); }
  zurueck(i) { this.heim(i); this.cursor = i; this.m("liegt", -1); this.pruefe(); this.farben(); }
  bewege(a, b) { const k = this.raus(a), l = this.wer[b] >= 0 ? this.raus(b) : -1; this.wer[b] = k; this.ort[k] = b; this.da[b] = true; if (l >= 0) { this.wer[a] = l; this.ort[l] = a; this.da[a] = true; } this.cursor = (b + 1) % 30; this.zuege++; this.m("liegt", b); this.pruefe(); this.farben(); }
  // ein Wort steht irgendwo richtig da: es rutscht an seinen Platz und bleibt
  rasteEin(z, K) { const [, F] = WORT[z]; for (const k of K) this.raus(this.ort[k]); for (const i of F) if (this.wer[i] >= 0) this.heim(i); K.forEach((k, n) => { const i = F[n]; this.wer[i] = k; this.ort[k] = i; this.da[i] = this.fest[i] = true; }); if (z === 0 && this.wer[4] >= 0) this.heim(4); this.fertig[z] = true; this.m("rastet", K.length); }
  pruefe() {
    if (this.geloest) return; let neu = -1; for (const z of [0, 2, 1]) {
      if (this.fertig[z] || (z === 1 && !(this.fertig[0] && this.fertig[2]))) continue; const [w, F] = WORT[z]; if (F.every((i, n) => this.da[i] && BUCHSTABEN[this.wer[i]] === w[n])) { this.rasteEin(z, F.map((i) => this.wer[i])); neu = z; continue; }
      const L = this.lose(), j = this.text().indexOf(w); if (j >= 0) { const C = L.slice(j, j + w.length); if (C.every((i) => this.da[i])) { this.rasteEin(z, C.map((i) => this.wer[i])); neu = z; continue; } } if (z === 1 && L.length === 2 && L.every((i) => this.da[i])) this.dreh = .55;
    }
    if (neu >= 0) { this.cursor = !this.fertig[0] ? 0 : this.fertig[2] ? 14 : this.luecken ? 14 : 10; if (this.fertig[0] && this.fertig[1] && this.fertig[2]) { this.geloest = true; this.farben(); this.m("geloest"); } else this.m("wort", neu); }
  }
  // „NI“ statt „IN“: die letzten zwei drehen sich von selbst
  schritt(dt) { if (this.dreh > 0) { this.dreh -= dt; if (this.dreh <= 0) { const L = this.lose(); if (L.length === 2) this.bewege(L[0], L[1]); } } }
  zeigeLuecken() { if (this.luecken || this.geloest) return false; const L = this.lose().filter((i) => this.da[i]).map((i) => this.raus(i)); this.lose().forEach((i) => this.heim(i)); this.luecken = true; this.cursor = 0; for (const k of L) { const i = this.naechste(); this.wer[i] = k; this.ort[k] = i; this.da[i] = true; this.cursor = i + 1; } this.cursor %= 30; this.m("luecken"); this.pruefe(); this.farben(); return true; }
  // Hilfe: ein richtiger Buchstabe geht an seinen Platz und bleibt
  helfen() { for (const i of [21, 0, 5, 25, 14, 22, 1, 27, 6, 3, 28, 9, 23, 2, 24, 7, 26, 8, 15]) { if (this.fest[i]) continue; const c = ZIEL[i]; if (this.wer[i] >= 0 && this.da[i] && BUCHSTABEN[this.wer[i]] === c) { this.fest[i] = true; continue; } let k = BUCHSTABEN.findIndex((b, n) => b === c && this.ort[n] < 0 && this.p.liegt(n)); if (k < 0) { const j = this.lose().find((j) => this.da[j] && BUCHSTABEN[this.wer[j]] === c); if (j === undefined) continue; k = this.raus(j); this.p.vonTafel(k, j); } this.sicher = k; const cu = this.cursor; this.lege(k, i, false, false); this.cursor = cu; this.pruefe(); this.farben(); return true; } this.pruefe(); this.farben(); return false; }
}

// ---------- Tischplatte und Plättchen ----------
export class Pult {
  constructor(zug, tasche) {
    this.Z = zug; this.TA = tasche; const g = this.g = new T.Group(); zug.ab.add(g); g.visible = false; this.auf = 0; this.asp = 0; const al = Math.atan(.185 / 1.93), C = this.C = new T.Vector3(0, FY + .13, WAND + 1.93), f = this.f = new T.Vector3(0, Math.sin(al), -Math.cos(al)), o = this.o = new T.Vector3(0, Math.cos(al), Math.sin(al)), pt = (s, d) => C.clone().addScaledVector(f, d).addScaledVector(o, -(s - .5) * 2 * TAN * d);
    this.A = pt(.640, 1.12); const B = pt(1.04, .72); this.y = this.A.clone().sub(B).normalize(); this.n = new T.Vector3(1, 0, 0).cross(this.y); this.q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), this.y, this.n)); g.quaternion.copy(this.q);
    const rund = (b, h, r) => { const s = new T.Shape(); s.moveTo(-b + r, -h); s.lineTo(b - r, -h); s.absarc(b - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(b, h - r); s.absarc(b - r, h - r, r, 0, Math.PI / 2); s.lineTo(-b + r, h); s.absarc(-b + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-b, -h + r); s.absarc(-b + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
    const pg = new T.ExtrudeGeometry(rund(.80, .40, .05), { depth: .018, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 3, curveSegments: 8 }); pg.translate(0, -.405, -.024);
    const pl = new T.Mesh(pg, new T.ShaderMaterial({ uniforms: { lk: zug.L.lk, aussen: zug.L.aussen }, vertexShader: `varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `precision highp float;varying vec3 p,n;uniform float lk;uniform vec3 aussen;float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float w=N(vec2(p.x*2.6,p.y*7.))*.05,ma=N(vec2(p.x*3.+w*8.,(p.y+w)*46.))*.55+N(vec2(p.x*9.,p.y*150.))*.28+N(vec2(p.x*30.,p.y*420.))*.14;vec3 k=vec3(.300,.128,.078)*(.52+.92*ma);vec2 l=(p.xy-vec2(-.20,.02))*vec2(1.,.8);float li=1./(1.+dot(l,l)*6.5);vec3 c=k*(.10+lk*vec3(1.,.72,.50)*li*1.05)+vec3(1.,.70,.45)*lk*exp(-dot(l*vec2(1.6,3.6),l*vec2(1.6,3.6))*9.)*.035*(.6+.6*ma);
      float ka=smoothstep(-.013,-.004,p.y);c=mix(c,vec3(.62,.40,.24)*(.35+.65*lk)*(.55+.6*max(n.y,0.)+.25*li),ka*.85);c+=aussen*.05*smoothstep(-.5,0.,p.y);c*=1.-.35*smoothstep(-.35,-.75,p.y);gl_FragColor=vec4(c,1.);}` })); pl.frustumCulled = false; g.add(pl);
    // Plättchen
    const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const x = c.getContext("2d"), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "600 122px Tafel, sans-serif"; [...A].forEach((b, i) => { const X = (i % 8) * 128, Y = Math.floor(i / 8) * 160, v = x.createLinearGradient(0, Y, 0, Y + 160); v.addColorStop(0, "#8a5fe0"); v.addColorStop(.49, "#6a42bd"); v.addColorStop(.51, "#5733a4"); v.addColorStop(1, "#7a50cf"); x.fillStyle = v; x.fillRect(X, Y, 128, 160); x.fillStyle = "#160c28"; x.fillRect(X, Y + 78, 128, 4); x.fillStyle = "#fff"; x.fillText(b, X + 64, Y + 86); }); const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4;
    const kg = new T.ExtrudeGeometry(rund(BW / 2 - .001, BH / 2 - .001, .006), { depth: .0065, bevelEnabled: true, bevelSize: .001, bevelThickness: .001, bevelSegments: 2, curveSegments: 5 }); kg.translate(0, 0, .001); const vs = `varying vec3 p,n;varying vec2 u;void main(){p=position;u=position.xy/vec2(${BW},${BH})+.5;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fs = `precision highp float;varying vec3 p,n;varying vec2 u;uniform sampler2D t;uniform vec2 b;uniform float hell,lk;void main(){vec3 c;vec3 m=normalize(n);if(p.z>.0078){vec2 e=clamp(u,.01,.99);c=pow(texture2D(t,(b+e)*vec2(.125,.25)).rgb,vec3(1.6))*(.56+.36*lk);c+=vec3(.55,.38,.9)*smoothstep(.93,1.,u.y)*.18;}else c=vec3(.090,.045,.18)*(.5+1.1*max(m.y,0.))+vec3(.35,.22,.65)*max(m.y,0.)*.25;c+=vec3(.55,.34,1.)*hell*.22;gl_FragColor=vec4(c,1.);}`;
    const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {}, vertexShader: `varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 q;void main(){vec2 d=max(abs(q)-vec2(.52,.60),0.);gl_FragColor=vec4(.02,.005,.02,.66*smoothstep(.42,.0,length(d)));}` }), sg = new T.PlaneGeometry(BW * 1.75, BH * 1.60);
    this.S = BUCHSTABEN.map((b, k) => { const i = A.indexOf(b), u = { t: { value: t }, b: { value: new T.Vector2(i % 8, 3 - Math.floor(i / 8)) }, hell: { value: 0 }, lk: zug.L.lk }, m = new T.Mesh(kg, new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.visible = false; zug.ab.add(m); const s = new T.Mesh(sg, sm); s.frustumCulled = false; s.renderOrder = 1; g.add(s); return { b, k, m, s, u, art: "tasche", t: 0, d: 1, p0: new T.Vector3(), q0: new T.Quaternion(), s0: 1, hx: 0, hy: 0, hr: 0, heb: 0 }; });
    let z = 11; this.zf = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) this.zf(); this.S.forEach((s) => { s.z = [this.zf(), this.zf(), this.zf(), this.zf()]; }); const F = this.S.map((_, i) => i).sort((a, b) => this.S[a].z[3] - this.S[b].z[3]); F.forEach((k, n) => { this.S[k].los = .86 + n * .072; }); this.dauer = .86 + 18 * .072 + 1.0; this.v = new T.Vector3(); this.w = new T.Vector3(); this.r = new T.Quaternion(); this.E = new T.Vector3(0, 0, 1);
  }
  neu() { this.auf = 0; this.heben = -1; this.g.visible = false; this.S.forEach((s) => { s.art = "tasche"; s.m.visible = false; s.heb = 0; s.fertig = null; }); }
  // einmal alles sichtbar, damit die Shader vorab gebaut werden
  probe() { this.auf = 1; this.S.forEach((s) => { s.art = "tisch"; }); }
  // Plätze auf dem Tisch so verteilen, dass sie auf jedem Handy ins Bild passen
  verteilen(asp) {
    if (Math.abs(asp - this.asp) < .004) return; this.asp = asp; const Z = [7, 7, 5], Y = asp > .52 ? [.700, .776, .852] : [.706, .789, .876]; this.gr = .93 * klemm(asp / .462, .85, asp > .52 ? 1.02 : 1.1); let k = 0; Z.forEach((n, r) => { for (let i = 0; i < n; i++) { const s = this.S[k++], br = Math.min(1, .62 / asp) * .93, sx = .5 + ((i + .5) / n - .5) * br * (r ? .96 : 1) + (s.z[0] - .5) * .030, sy = Y[r] + (s.z[1] - .5) * .026, d = this.v.copy(this.f).addScaledVector(this.o, (1 - 2 * sy) * TAN); d.x += (2 * sx - 1) * TAN * asp; const l = this.w.copy(this.A).sub(this.C).dot(this.n) / d.dot(this.n), P = this.w.copy(this.C).addScaledVector(d, l).sub(this.A); s.hx = P.x; s.hy = P.dot(this.y); s.hr = (s.z[2] - .5) * .50; } });
  }
  aufTisch(s, p, q) { p.set(s.hx, s.hy, .0004 + s.heb * .030).applyQuaternion(this.q).add(this.g.position); q.setFromAxisAngle(this.E, s.hr * (1 - s.heb * .8)).premultiply(this.q); return this.gr * (1 + s.heb * .10); }
  aufTafel(i, p, q) { const M = this.Z.tafelMass; p.set(((i % 10 + .5) / 10 - .5) * M.b, M.y + (.5 - (Math.floor(i / 10) + .5) / 3) * M.h, M.z + .002); q.identity(); return M.b / 10 * .93 / BW; }
  merke(s) { s.p0.copy(s.m.position); s.q0.copy(s.m.quaternion); s.s0 = s.m.scale.x; }
  liegt(k) { return this.S[k].art === "tisch" || this.S[k].art === "runter"; }
  hoch(k, i, fertig) { const s = this.S[k]; this.merke(s); s.art = "hoch"; s.t = 0; s.d = .40; s.zu = i; s.fertig = fertig; }
  vonTafel(k, i) { const s = this.S[k]; s.s0 = this.aufTafel(i, s.p0, s.q0); s.m.position.copy(s.p0); s.m.quaternion.copy(s.q0); s.m.scale.setScalar(s.s0); }
  runter(k, i) { const s = this.S[k]; if (s.art !== "hoch") this.vonTafel(k, i); else this.merke(s); s.fertig = null; s.art = "runter"; s.t = 0; s.d = .42; s.heb = 0; }
  weg(k) { const s = this.S[k]; s.art = "tafel"; s.fertig = null; s.heb = 0; }
  hand(k) { this.S[k].art = "hand"; }
  ablegen(k) { const s = this.S[k]; s.art = "tisch"; s.heb = 1; }
  // welcher Buchstabe liegt unter dem Finger? mx, my in Bildpunkten
  trifft(mx, my, b, h, kamera, matrix) { let best = -1, bd = 1e9; this.S.forEach((s, k) => { if (s.art !== "tisch" && s.art !== "runter") return; this.aufTisch(s, this.v, this.r); this.v.applyMatrix4(matrix).project(kamera); const d = Math.hypot((this.v.x + 1) / 2 * b - mx, ((1 - this.v.y) / 2 * h - my) * .9); if (d < bd) { bd = d; best = k; } }); return bd < Math.max(34, b * .095) ? best : -1; }
  // tz: Sekunden seit dem Öffnen der Tasche; an: Tisch ausgeklappt
  schritt(dt, tz, an, asp, gelandet) {
    this.verteilen(asp); this.auf = klemm(this.auf + (an ? dt / .75 : -dt / .65)); const e = this.auf, z = an ? 1 - (1 - e) ** 3 : e * e * (3 - 2 * e); this.g.visible = e > .001; this.g.position.copy(this.A).addScaledVector(this.o, -(1 - z) * .62); const tp = this.TA.g.position;
    for (const s of this.S) {
      const m = s.m; let schatten = 0; s.heb += ((this.heben === s.k ? 1 : 0) - s.heb) * (1 - Math.exp(-dt * 16)); s.u.hell.value = s.heb; m.visible = s.art !== "tafel" && s.art !== "hand" && s.art !== "tasche";
      if (s.art === "tasche") { if (tz > s.los) { s.art = "flug"; s.t = tz - s.los; s.d = 1.0; s.p0.set(tp.x + (s.z[0] - .5) * .15, FY - .693 + this.TA.H * .8, tp.z); s.q0.setFromAxisAngle(this.w.set(s.z[1] - .5, s.z[2] - .5, .3).normalize(), 3 + s.z[0] * 2); s.s0 = .35; m.visible = true; } else { s.s.visible = false; continue; } }
      if (s.art === "tisch") { m.scale.setScalar(this.aufTisch(s, m.position, m.quaternion)); schatten = 1; }
      else if (s.art === "flug" || s.art === "hoch" || s.art === "runter") {
        s.t += dt; const t = klemm(s.t / s.d), w = s.art === "flug" ? glatt(0, 1, t) : t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, zs = s.art === "hoch" ? this.aufTafel(s.zu, this.v, this.r) : this.aufTisch(s, this.v, this.r); m.position.lerpVectors(s.p0, this.v, w); const bo = Math.sin(w * Math.PI); if (s.art === "flug") { m.position.y += bo * (.30 + .14 * s.z[2]); m.position.x += bo * (s.z[1] - .5) * .34; m.position.z += bo * .10; } else { m.position.y += bo * .03; m.position.z += bo * .10; } m.quaternion.slerpQuaternions(s.q0, this.r, s.art === "flug" ? glatt(0, .92, t) : w); m.scale.setScalar(s.s0 + (zs - s.s0) * (s.art === "flug" ? glatt(0, .5, t) : w)); if (s.art !== "hoch") schatten = glatt(.84, 1, t);
        if (t >= 1) { const a = s.art; if (a === "hoch") { s.art = "tafel"; const f = s.fertig; s.fertig = null; m.visible = false; f?.(); } else { s.art = "tisch"; gelandet?.(a, s.k); } }
      }
      s.s.visible = schatten > .01 && m.visible; if (s.s.visible) { const h = 1 + s.heb * .35 + (1 - schatten) * .15; s.s.position.set(s.hx + .003, s.hy - .005 - s.heb * .012, .0003); s.s.rotation.z = s.hr; s.s.scale.setScalar(this.gr * h); }
    }
  }
}
