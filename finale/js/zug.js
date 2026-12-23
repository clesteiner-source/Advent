// zug.js: die zwei Nachtzüge, ihr Abteil, die Scheibe (beschlägt, lässt sich freiwischen) und die Fallblatt-Anzeige
import * as T from "./drei.js";
import { R, DECK } from "./welt.js";

export const SCHIENE = DECK + .2, WAND = .62, FENSTER = { b: .475, h: .60, r: .13, y: SCHIENE + 2.28 };
const KOPF = `precision highp float;
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
`;
const FB = `vec2(${FENSTER.b.toFixed(3)},${FENSTER.h.toFixed(3)})`, FR = FENSTER.r.toFixed(3), FY = FENSTER.y.toFixed(3);
// Wagenmuster: Fenster alle 1,75 m, ein Fenster genau in der Mitte
const MUSTER = `const float P=27.;float wx(float x){return mod(x+13.975,P);}
float fensterNr(float x){return floor((wx(x)-2.6)/1.75);}
float fenster(vec2 p){float w=wx(p.x);if(w<2.6||w>23.6)return 1.;return rr(vec2(mod(w-2.6,1.75)-.875,p.y-${FY}),${FB},${FR});}`;

const LAENGE = 27 * 7;
function wagenZug(seite) {   // seite -1: Clems Zug (nördlich), +1: ihr Zug
  const g = new T.Group(), u = { licht: R.bruecke, zeit: R.zeit, px: R.px, x0: { value: 0 }, clem: { value: seite < 0 ? 1 : 0 } };
  const z0 = seite * WAND, zi = seite * (WAND + 1.25), za = seite * (WAND + 2.85);
  const V = `varying vec3 p;varying float z;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}`;
  const flaeche = (z, y0, y1) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(new Float32Array([-LAENGE / 2 - .5, y0, z, LAENGE / 2 - .5, y0, z, LAENGE / 2 - .5, y1, z, -LAENGE / 2 - .5, y1, z]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); return q; };
  // Außenwände
  const wand = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: V, fragmentShader: KOPF + MUSTER + `varying vec3 p;varying float z;uniform float licht;void main(){float w=wx(p.x),aa=fwidth(p.x)+fwidth(p.y);if(w>26.1){gl_FragColor=vec4(.008,.006,.014,1.);return;}
    float f=fenster(p.xy);if(f<0.)discard;float y=p.y-${SCHIENE.toFixed(2)};
    vec3 c=vec3(.043,.030,.082)*(.72+.28*ss(.9,3.,y));float ril=step(.62,y)*step(y,1.30);c*=1.-ril*.35*(.5+.5*sin(y*92.));
    c=mix(c,vec3(.130,.098,.215),ss(.035+aa,.035-aa,abs(y-1.43))*.9);c=mix(c,vec3(.130,.090,.220),ss(.014+aa,.014-aa,abs(y-1.52))*.8);
    float r=1.-ss(.030,.030+aa,f);c=mix(c,vec3(.006,.005,.010),r);float m=ss(.030,.034,f)*(1.-ss(.052,.056,f));c=mix(c,vec3(.150,.128,.180),m*.9);
    c+=vec3(1.,.58,.30)*exp(-f*7.5)*.050*(1.-r);c+=vec3(1.,.66,.40)*ss(0.,60.,licht)*.050*(.4+.6*y/3.4);
    float t=rr(vec2(abs(w-13.05)-11.95,y-1.75),vec2(.40,1.22),.08);c=mix(c,vec3(.012,.009,.02),ss(.014+aa,.014-aa,abs(t))*.9);float tf=rr(vec2(abs(w-13.05)-11.95,y-2.25),vec2(.23,.42),.08);c=mix(c,vec3(.52,.29,.15)*.55,ss(aa,-aa,tf));
    c*=.94+.10*N(p.xy*vec2(1.3,5.));gl_FragColor=vec4(c,1.);}` });
  for (const z of [z0, za]) { const m = new T.Mesh(flaeche(z, SCHIENE + .28, SCHIENE + 3.42), wand); m.frustumCulled = false; g.add(m); }
  // Abteile dahinter
  const innen = new T.Mesh(flaeche(zi, SCHIENE + .6, SCHIENE + 3.4), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: V, fragmentShader: KOPF + MUSTER + `varying vec3 p;varying float z;uniform float zeit;void main(){float n=floor((wx(p.x)-2.6)/1.75)+floor((p.x+13.975)/27.)*17.,x=mod(wx(p.x)-2.6,1.75)-.875,y=p.y-${FY};float k=H(vec2(n,3.1));
    // die anderen schlafen schon: Vorhänge zu, warmes Licht dahinter
    vec3 warm=mix(vec3(1.,.55,.27),vec3(1.,.68,.42),H(vec2(n,7.)));float an=k<.34?.10:.42+.38*k,fa=sin(x*46.+2.2*N(vec2(x*5.+n,y*1.3)))*.5+.5;
    vec3 c=warm*(.20+.34*exp(-pow(length(vec2(x*.75,y-.40))/.75,2.)))*(.72+.28*fa)*mix(vec3(1.),vec3(.95,.62,.70),.55);c*=.9+.1*N(vec2(x*140.,y*60.));c+=warm*ss(.022,.004,abs(x+.012*sin(y*4.+n)))*.30;c*=ss(-1.2,-.1,y)*.35+.65;gl_FragColor=vec4(c*an,1.);}` })); innen.frustumCulled = false; g.add(innen); g.userData.innen = innen;
  // Dach mit Schnee
  { const q = [], ix = [], m = 9; for (let i = 0; i <= m; i++) { const t = i / m, z = z0 + (za - z0) * t, y = SCHIENE + 3.42 + .62 * Math.sin(Math.PI * t) ** .55; q.push(-LAENGE / 2 - .5, y, z, LAENGE / 2 - .5, y, z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }
    const d = new T.BufferGeometry(); d.setAttribute("position", new T.BufferAttribute(new Float32Array(q), 3)); d.setIndex(ix); const me = new T.Mesh(d, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: V, fragmentShader: KOPF + MUSTER + `varying vec3 p;varying float z;uniform float licht,zeit;void main(){float w=wx(p.x);if(w>26.1)discard;float t=(p.y-${(SCHIENE + 3.42).toFixed(2)})/.62,a=N(p.xz*vec2(.9,1.7))*.6+N(p.xz*vec2(3.1,4.7))*.4,b=N(p.xz*vec2(16.,19.)),s=ss(.14,.50,t+.17*a+.015*b-.10);
      vec3 c=mix(vec3(.030,.020,.055),vec3(.205,.180,.315)*(.80+.18*a+.05*b),s);vec2 gi=floor(p.xz*46.),gf=fract(p.xz*46.)-.5;c+=vec3(1.,.95,1.)*step(.965,H(gi))*ss(.34,.05,length(gf))*s*.30*exp(-z*.22);c+=vec3(1.,.60,.34)*(1.-t)*.05;c+=vec3(1.,.64,.42)*ss(0.,60.,licht)*(.115+.05*a)*s*(.55+.45*t);c*=1.-.5*ss(.25,.0,min(w,26.1-w));gl_FragColor=vec4(c,1.);}` })); me.frustumCulled = false; g.add(me); g.userData.dach = me; }
  { const q = new T.BufferGeometry(), y = SCHIENE + 3.05, X = LAENGE / 2; q.setAttribute('position', new T.BufferAttribute(new Float32Array([-X, y, z0, X, y, z0, X, y, zi, -X, y, zi]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const m = new T.Mesh(q, new T.MeshBasicMaterial({ color: 0x120a0a, side: T.DoubleSide })); m.frustumCulled = false; g.add(m); g.userData.decke = m; m.visible = seite < 0; }
  g.userData.u = u; return g;
}

// ---------- Fallblatt-Anzeige ----------
const ZEICHEN = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.,-";
export class Anzeige {
  constructor(zeilen, spalten, schrift) {
    this.z = zeilen; this.s = spalten; this.f = schrift; this.c = document.createElement("canvas"); this.c.width = 1024; this.zh = Math.floor(1024 / spalten * 1.36); this.c.height = this.zh * zeilen; this.x = this.c.getContext("2d");
    this.alt = Array(zeilen * spalten).fill(" "); this.neu = [...this.alt]; this.start = this.alt.map(() => -9); this.schritte = this.alt.map(() => 0); this.dauer = .075; this.malen = true; this.tex = new T.CanvasTexture(this.c); this.tex.generateMipmaps = false; this.tex.minFilter = T.LinearFilter; this.tex.anisotropy = 4; this.klack = null; this.zuletzt = ""; this.farbe = this.alt.map(() => 0);
  }
  setze(text, jetzt, wild = true) {  // text: Zeilen
    const t = []; for (let i = 0; i < this.z; i++) t.push(...(text[i] || "").padEnd(this.s).slice(0, this.s)); let n = 0;
    t.forEach((c, i) => { const ist = this.zeichenBei(i, jetzt); if (ist === c) { this.alt[i] = this.neu[i] = c; this.schritte[i] = 0; return; } this.alt[i] = ist; this.neu[i] = c; this.start[i] = jetzt + (wild ? (i % this.s) * .035 + Math.floor(i / this.s) * .09 : 0); this.schritte[i] = wild ? 4 + ((i * 7) % 6) : 1; n++; }); return n;
  }
  zeichenBei(i, t) { if (!this.schritte[i]) return this.neu[i]; const k = Math.floor((t - this.start[i]) / this.dauer); if (k < 0) return this.alt[i]; if (k >= this.schritte[i]) return this.neu[i]; if (this.schritte[i] === 1) return this.alt[i]; return ZEICHEN[(ZEICHEN.indexOf(this.neu[i]) + ZEICHEN.length * 2 - (this.schritte[i] - k)) % ZEICHEN.length]; }
  zelle(x, y, b, h, oben, unten, p, naechst, fa = 0) {
    const g = this.x, m = y + h / 2, r = b * .07, text = (z, hell) => { g.fillStyle = hell; g.fillText(z, x + b / 2, y + h * .535); };
    g.fillStyle = "#0d0a15"; g.beginPath(); g.roundRect(x, y, b, h, r); g.fill();
    const teil = (z, o, sk, licht) => { g.save(); g.beginPath(); if (o) g.rect(x, y, b, h / 2 - 1); else g.rect(x, m + 1, b, h / 2 - 1); g.clip(); if (sk !== 1) { g.translate(0, m); g.scale(1, sk); g.translate(0, -m); g.beginPath(); if (o) g.rect(x, y, b, h / 2 - 1); else g.rect(x, m + 1, b, h / 2 - 1); g.clip(); } const v = g.createLinearGradient(0, o ? y : m, 0, o ? m : y + h); const G = fa === 4 ? ["#43356a", "#332752", "#2f244b", "#3d3060"] : fa === 5 ? ["#0b0911", "#0b0911", "#0b0911", "#0b0911"] : fa === 1 ? ["#7a4fd0", "#5b36a8", "#51309a", "#6b43bd"] : fa === 3 ? ["#4a3672", "#3a2a5c", "#352654", "#443268"] : fa === 2 ? ["#33264d", "#271c3c", "#231937", "#2e2247"] : ["#2a2338", "#1c1728", "#1f192c", "#251f33"]; v.addColorStop(0, o ? G[0] : G[1]); v.addColorStop(1, o ? G[2] : G[3]); g.fillStyle = v; g.fillRect(x, y, b, h); text(z, licht); g.restore(); };
    const W = fa === 2 ? "#d3b6ff" : "#f7efe4";
    if (p <= 0) { teil(oben, 1, 1, W); teil(oben, 0, 1, W); } else { teil(naechst, 1, 1, W); teil(oben, 0, 1, W); if (p < .5) teil(oben, 1, 1 - 2 * p, "#cfc6bd"); else teil(naechst, 0, 2 * p - 1, "#ffffff"); }
    if (fa !== 5) { g.fillStyle = "#07050c"; g.fillRect(x, m - 1.5, b, 3); } if (fa === 3 || fa === 4) { g.fillStyle = fa === 3 ? "#c9a6ff" : "#8468bd"; g.fillRect(x + b * .16, y + h * .90, b * .68, h * .035); }
  }
  tick(t) {
    let lebt = false, klacks = 0; for (let i = 0; i < this.neu.length; i++) if (this.schritte[i] && t < this.start[i] + this.schritte[i] * this.dauer + .05) lebt = true;
    if (!lebt && !this.malen) return 0; this.malen = lebt; const g = this.x, b = this.c.width / this.s, h = this.zh; g.clearRect(0, 0, this.c.width, this.c.height); g.fillStyle = "#07050c"; g.fillRect(0, 0, this.c.width, this.c.height); g.font = `600 ${Math.round(h * .80)}px ${this.f}`; g.textAlign = "center"; g.textBaseline = "middle"; let stand = "";
    for (let i = 0; i < this.neu.length; i++) { const x = (i % this.s) * b, y = Math.floor(i / this.s) * h, d = this.schritte[i], k = (t - this.start[i]) / this.dauer, a = this.zeichenBei(i, t); let p = 0, n = a; if (d && k >= 0 && k < d) { p = k % 1; n = this.zeichenBei(i, t + this.dauer); } stand += a; this.zelle(x + 3, y + 4, b - 6, h - 8, a, a, p, n, this.farbe[i]); }
    if (stand !== this.zuletzt) { for (let i = 0; i < stand.length; i++) if (stand[i] !== this.zuletzt[i]) klacks++; this.zuletzt = stand; } this.tex.needsUpdate = true; return klacks;
  }
}

// ---------- alles zusammen ----------
export function bauZug(welt, buehne, medien, schrift) {
  const br = welt.bruecke, ihr = wagenZug(1), sein = wagenZug(-1); br.add(ihr, sein);
  // sein Abteil: Video hinter der Scheibe
  const vid = { a: medien.a, b: medien.b, misch: { value: 0 }, an: { value: 1 }, schnitt: { value: new T.Vector4(.5, .553, 1, 1) } };
  const vb = 1.24, vh = 1.80, vm = new T.Mesh(new T.PlaneGeometry(vb, vh), new T.ShaderMaterial({ uniforms: vid, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 u;uniform sampler2D a,b;uniform float misch,an;uniform vec4 schnitt;void main(){vec2 p=(u-.5)*vec2(1.,${(vh / vb * .5625).toFixed(4)})*schnitt.z+schnitt.xy;vec3 c=mix(texture2D(a,p).rgb,texture2D(b,p).rgb,misch);c=pow(c,vec3(1.38))*vec3(.96,.90,.90)*.80;float v=ss(.0,.16,u.x)*ss(1.,.84,u.x)*ss(.0,.10,u.y)*ss(1.,.86,u.y);c=mix(vec3(.13,.058,.034),c,.18+.82*v);gl_FragColor=vec4(c*an,1.);}` }));
  vm.position.set(0, FENSTER.y + .10, -WAND - .34); sein.add(vm);

  // ihr Abteil
  const ab = new T.Group(); ihr.add(ab); const L = { lampe: { value: new T.Vector3(-.62, FENSTER.y + 1.02, WAND + .62) }, lk: { value: 1 }, aussen: { value: new T.Color(0, 0, 0) }, ax: { value: 0 }, zeit: R.zeit };
  const stoff = (farbe, glanz, muster = "", extra = {}) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...L, f: { value: new T.Color(...farbe) }, ver: { value: new T.Vector3() }, fu: { value: 0 }, ...extra }, vertexShader: `varying vec3 p,n;varying vec2 u;uniform vec3 ver;void main(){u=uv;p=position+ver;n=normal;vec4 q=vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*q;}`,
    fragmentShader: KOPF + `varying vec3 p,n;varying vec2 u;uniform vec3 f,lampe,aussen;uniform float lk,ax,zeit,fu;uniform mat4 modelMatrix;void main(){vec3 k=f,N_=normalize(n);${muster}
      vec3 v=normalize(vec3(0.,${(FENSTER.y + .05).toFixed(2)},${(WAND + 1.9).toFixed(2)})-p);if(dot(N_,v)<0.)N_=-N_;vec3 l=lampe-p;float d=length(l);l/=d;float s=pow(max(dot(N_,normalize(l+v)),0.),${glanz.toFixed(1)});vec3 c=k*(vec3(.030,.022,.055)+lk*vec3(1.,.62,.36)*max(dot(N_,l),0.)*1.25/(.35+d*d*1.4))+lk*vec3(1.,.72,.46)*s*.55/(.4+d*d);
      vec3 o=vec3(ax,${FY},${(WAND - .5).toFixed(2)})-p;float e=length(o);o/=e;c+=aussen*(k*(.25+max(dot(N_,o),0.))+pow(max(dot(N_,normalize(o+v)),0.),${(glanz * .6).toFixed(1)})*.35)/(.35+e*e*1.6);c+=k*fu*(lk*.8+.2)*vec3(1.,.74,.56)*(.55+.45*max(dot(N_,v),0.));gl_FragColor=vec4(c,1.);}` });
  const rund = (b, h, r, S = T.Shape) => { const s = new S(); s.moveTo(-b + r, -h); s.lineTo(b - r, -h); s.absarc(b - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(b, h - r); s.absarc(b - r, h - r, r, 0, Math.PI / 2); s.lineTo(-b + r, h); s.absarc(-b + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-b, -h + r); s.absarc(-b + r, -h + r, r, Math.PI, Math.PI * 1.5); return s; };
  const dazu = (g, m, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const k = new T.Mesh(g, m); k.frustumCulled = false; ab.add(k); return k; };
  const holz = `float ma=N(vec2(p.x*2.2+N(p.xy*3.)*.35,p.y*24.))*.5+N(vec2(p.x*7.,p.y*90.))*.3;k*=.62+.75*ma;float fu=abs(abs(p.x)-.76);k*=ss(.0,.006,fu);`;
  { const s = rund(1.5, 1.7, .02); s.holes.push(rund(FENSTER.b + .045, FENSTER.h + .045, FENSTER.r + .04, T.Path)); dazu(new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false, curveSegments: 14 }), stoff([.30, .125, .085], 22, holz), 0, FENSTER.y, WAND + .05); }
  { const s = rund(FENSTER.b + .062, FENSTER.h + .062, FENSTER.r + .055); s.holes.push(rund(FENSTER.b, FENSTER.h, FENSTER.r, T.Path)); dazu(new T.ExtrudeGeometry(s, { depth: .055, bevelEnabled: true, bevelSize: .010, bevelThickness: .012, bevelSegments: 3, curveSegments: 18 }), stoff([.34, .27, .24], 46), 0, FENSTER.y, WAND + .045); }
  { const s = rund(FENSTER.b + .012, FENSTER.h + .012, FENSTER.r + .01); s.holes.push(rund(FENSTER.b - .012, FENSTER.h - .012, FENSTER.r - .01, T.Path)); dazu(new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false, curveSegments: 16 }), stoff([.012, .010, .016], 30), 0, FENSTER.y, WAND - .01); }
  // Tisch, Kante aus Messing
  const ty = FENSTER.y - FENSTER.h - .115;
  { const s = new T.Shape(); s.moveTo(-.46, 0); s.lineTo(.46, 0); s.lineTo(.46, .20); s.absarc(.36, .20, .10, 0, Math.PI / 2); s.lineTo(-.36, .30); s.absarc(-.36, .20, .10, Math.PI / 2, Math.PI); s.lineTo(-.46, 0); const g = new T.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 2 }); g.rotateX(Math.PI / 2); dazu(g, stoff([.36, .16, .10], 40, `float ma=N(vec2(p.x*3.,p.z*40.))*.6+N(vec2(p.x*9.,p.z*120.))*.3;k*=.65+.7*ma;`), 0, ty + .022, WAND + .085); }
  // Aperol-Glas
  { const gx = -.378, gz = WAND + .235, G = new T.Group(); ab.add(G); const dreh = (pr) => { const p = [], ix = [], u = [], m = 28; pr.forEach(([r, y], i) => { for (let k = 0; k <= m; k++) { const w = k / m * 6.2832; p.push(gx + Math.sin(w) * r, ty + .024 + y, gz + Math.cos(w) * r); u.push(k / m, i / pr.length); if (i && k < m) { const a = (i - 1) * (m + 1) + k, b = i * (m + 1) + k; ix.push(a, a + 1, b + 1, a, b + 1, b); } } }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(u), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const saft = new T.Mesh(dreh([[.0, .074], [.020, .078], [.036, .094], [.044, .118], [.046, .146], [.0, .146]]), new T.ShaderMaterial({ uniforms: L, vertexShader: `varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*(normal+vec3(1e-4)));vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`, fragmentShader: KOPF + `varying vec3 n,v,p;uniform float lk;uniform vec3 aussen;void main(){float f=clamp(dot(normalize(n+vec3(1e-4)),v),0.,1.);vec3 c=mix(vec3(.55,.10,.015),vec3(1.,.36,.05),f*f)*(.20+.62*lk)+aussen*vec3(1.,.4,.1)*.18;c+=vec3(1.,.7,.4)*pow(f,18.)*.10;c+=vec3(1.,.85,.7)*step(.972,H(floor(p.xy*420.)))*.18*lk;gl_FragColor=vec4(c,1.);}` })); G.add(saft);
    const glas = new T.Mesh(dreh([[.036, 0], [.034, .003], [.004, .008], [.0035, .06], [.022, .072], [.040, .092], [.049, .120], [.050, .150], [.045, .190]]), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: L, vertexShader: `varying vec3 n,v,p;void main(){p=position;n=normalize(normalMatrix*(normal+vec3(1e-4)));vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`, fragmentShader: KOPF + `varying vec3 n,v,p;uniform float lk;uniform vec3 aussen;void main(){vec3 m=normalize(n+vec3(1e-4));float f=clamp(1.-abs(dot(m,v)),0.001,1.);vec3 c=vec3(.75,.66,.80)*pow(f,3.2)*.50*(lk+.25)+aussen*pow(f,2.)*.5;c+=vec3(1.,.9,.8)*ss(.965,.995,dot(m,normalize(vec3(-.55,.35,.75))))*.8*lk;gl_FragColor=vec4(c,1.);}` })); glas.renderOrder = 20; G.add(glas);
    const halm = new T.Mesh(new T.CylinderGeometry(.0032, .0032, .17, 8), stoff([.62, .40, .95], 20)); halm.geometry.rotateZ(-.30); halm.geometry.translate(gx + .026, ty + .19, gz); G.add(halm); }
  // Vorhänge links und rechts
  for (const s of [-1, 1]) { const g = new T.PlaneGeometry(.34, 1.36, 60, 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, .020 * Math.sin(x * 74 + s) + .010 * Math.sin(x * 151)); } g.computeVertexNormals(); dazu(g, stoff([.235, .070, .155], 7, `k*=.80+.25*N(p.xy*vec2(160.,30.));`), s * (FENSTER.b + .118), FENSTER.y - .015, WAND + .155); }
  // Anzeige über dem Fenster
  const anz = new Anzeige(3, 10, schrift), ab_ = .90, ah = ab_ * anz.c.height / anz.c.width, ay = FENSTER.y + FENSTER.h + .115 + ah / 2;
  dazu(new T.BoxGeometry(ab_ + .05, ah + .05, .07), stoff([.10, .08, .12], 30), 0, ay, WAND + .135);
  const am = new T.Mesh(new T.PlaneGeometry(ab_, ah), new T.ShaderMaterial({ uniforms: { t: { value: anz.tex }, hell: { value: 1 } }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float hell;void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(pow(c,vec3(1.35))*hell,1.);}` })); am.position.set(0, ay, WAND + .172); ab.add(am);

  // ---- ihre Scheibe: Beschlag, freiwischen, Berührung ----
  const MB = 256, MH = 320, wisch = document.createElement("canvas"); wisch.width = MB; wisch.height = MH; const wx = wisch.getContext("2d", { willReadFrequently: true }); const wt = new T.CanvasTexture(wisch); wt.generateMipmaps = false; wt.minFilter = T.LinearFilter;
  const leeren = () => { wx.globalCompositeOperation = "source-over"; wx.fillStyle = "#fff"; wx.fillRect(0, 0, MB, MH); wt.needsUpdate = true; }; leeren();
  const klein = [0, 1].map(() => new T.WebGLRenderTarget(108, 234, { type: T.HalfFloatType, depthBuffer: true })), weich = new T.WebGLRenderTarget(108, 234, { type: T.HalfFloatType, depthBuffer: false });
  const qs = new T.Scene(), qk = new T.PerspectiveCamera(), qm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, r: { value: new T.Vector2() } }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 r;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)*.055);c+=min(texture2D(t,u+r*float(i)).rgb,vec3(3.))*w;s+=w;}gl_FragColor=vec4(c/s,1.);}` }), qq = new T.Mesh(new T.PlaneGeometry(2, 2), qm); qq.frustumCulled = false; qs.add(qq);
  const gu = { maske: { value: wt }, hinten: { value: weich.texture }, nebel: { value: 0 }, zeit: R.zeit, px: R.px, ort: { value: new T.Vector2(.075, -.045) }, ring: { value: 0 }, fuell: { value: 0 }, stoss: { value: -1 }, lampe: { value: 1 }, schmelz: { value: 0 } };
  const scheibe = new T.Mesh(new T.PlaneGeometry(FENSTER.b * 2, FENSTER.h * 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: gu, vertexShader: `varying vec2 u,p;void main(){u=uv;p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: KOPF + `varying vec2 u,p;uniform sampler2D maske,hinten;uniform float nebel,zeit,ring,fuell,stoss,lampe,schmelz;uniform vec2 px,ort;void main(){vec2 s=gl_FragCoord.xy/px;
      float m=texture2D(maske,u).r;vec2 e=vec2(1./${MB}.,1./${MH}.)*1.5;vec2 gr=vec2(texture2D(maske,u+vec2(e.x,0.)).r-texture2D(maske,u-vec2(e.x,0.)).r,texture2D(maske,u+vec2(0.,e.y)).r-texture2D(maske,u-vec2(0.,e.y)).r);
      float rand=rr(p,${FB},${FR}),eis=ss(-.17,.0,rand+.10*(N(p*17.)-.5)+.05*(N(p*61.)-.5));
      float f=clamp(m*nebel*(1.-schmelz*ss(.75,.0,length(p-ort)-schmelz*1.1)),0.,1.);f=max(f,eis*.34*min(1.,nebel*3.));
      float k1=H(floor(p*430.)),k2=N(p*90.);vec2 st=(vec2(k1,H(floor(p*430.)+7.))-.5)*.012+gr*.05;vec3 h=texture2D(hinten,s+st).rgb;
      vec3 c=h*1.12+vec3(.050,.042,.072)*(.62+.38*k2)+vec3(.030,.018,.016)*lampe;float a=f*.965;
      float kante=ss(.10,.9,length(gr)*2.2)*nebel;c+=(vec3(.09,.08,.12)+h*.5)*kante*.8*(gr.y>0.?1.:.4);a=max(a,kante*.35);
      float tr=0.;for(int i=0;i<2;i++){float g=i==0?34.:19.;vec2 q=p*g+float(i)*3.7,id=floor(q);vec2 z=fract(q)-.5-.3*(vec2(H(id),H(id+9.))-.5);float r=.10+.16*H(id+4.);tr+=ss(r,r*.4,length(z))*step(.80,H(id+2.))*(z.y>0.?1.2:.35);}c+=(vec3(.10,.09,.13)+h*.55)*tr*.55*f;
      // Spiegelung der Leselampe
      float sp=exp(-pow(length((p-vec2(-.30,.40))*vec2(1.,.55))/.085,2.))*.10*lampe+exp(-pow((p.x+p.y*.35+.06)/.05,2.))*.012;vec3 add=vec3(1.,.72,.46)*sp;
      // Berührungspunkt: atmende Ringe, füllen sich beim Halten
      vec2 o=p-ort;float d=length(o),w=fract(atan(o.x,o.y)/6.28318+1.);float r0=.100+.006*sin(zeit*2.6);float li=ss(.0052,.0012,abs(d-r0)),nach=0.;for(int i=0;i<2;i++){float t=fract(zeit*.42+float(i)*.5);nach+=ss(.004,.0008,abs(d-r0-t*.11))*(1.-t)*(1.-t);}
      float bog=ss(.0100,.0035,abs(d-.100))*step(w,fuell);float schein=exp(-d*d*95.);add+=vec3(.86,.66,1.)*ring*((li*.85+nach*.5)*(1.-fuell*.6)+schein*(.07+.03*sin(zeit*2.6)));add+=vec3(1.,.88,1.)*bog*1.0+vec3(.85,.60,1.)*schein*fuell*.34;
      if(stoss>=0.){float q=.1+stoss*1.3;add+=vec3(.92,.72,1.)*exp(-pow((d-q)/(.012+q*.05),2.))*.42*(1.-ss(.25,.9,stoss))+vec3(1.,.80,.98)*exp(-d*d*(46.-stoss*38.))*.55*(1.-ss(.0,.85,stoss));}
      gl_FragColor=vec4(c*a+add,a);}`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: 205 })); // vormultipliziert
  scheibe.position.set(0, FENSTER.y, WAND + .012); scheibe.renderOrder = 18; ihr.add(scheibe);

  // ---- Tunnelwand ----
  const tu = { x: { value: 0 }, v: { value: 1 }, ende: { value: 1e4 } }, tunnel = new T.Mesh(new T.PlaneGeometry(60, 12), new T.ShaderMaterial({ uniforms: tu, vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: KOPF + `varying vec2 p;uniform float x,v,ende;void main(){float X=p.x+x;if(X>ende)discard;float b=.02+v*.055,q=mod(X,15.)-7.5;float n=N(vec2(X*.5/(1.+v*.25),p.y*3.))*.6+N(vec2(X*2./(1.+v*.8),p.y*13.))*.4;vec3 c=vec3(.040,.028,.062)*(.45+.85*n);
      float g=exp(-pow(q/(1.6+v*.09),2.)-pow((p.y-1.05)/1.5,2.));c+=vec3(1.,.56,.30)*g*.34*(.6+.6*n);float l=ss(.34+b*4.,.30,abs(q))*ss(.075,.045,abs(p.y-1.25));c+=vec3(1.,.80,.58)*l*mix(2.4,1.2,min(v*.04,1.));
      float ka=0.;for(int i=0;i<3;i++){float y=-.55-float(i)*.13+.035*cos(mod(X,7.5)/7.5*6.283);ka+=ss(.022,.012,abs(p.y-y));}c*=1.-ka*.55;c+=vec3(.5,.32,.28)*ka*.05;gl_FragColor=vec4(c,1.);}` })); tunnel.position.set(0, FENSTER.y, WAND - 2.1); tunnel.visible = false; ihr.add(tunnel);

  return {
    ihr, sein, ab, anz, stoff, L, gu, tu, tunnel, vid, scheibe, am, leeren, tafelMass: { b: ab_, h: ah, y: ay, z: WAND + .172 },
    // Hintergrund unscharf rendern (nur solange die Scheibe beschlagen ist)
    unscharf(szene, kamera) { const r = buehne.r, alt = r.getRenderTarget(), f = [ab.visible, scheibe.visible]; ab.visible = scheibe.visible = false; r.setRenderTarget(klein[0]); r.clear(); r.render(szene, kamera); ab.visible = f[0]; scheibe.visible = f[1]; qm.uniforms.t.value = klein[0].texture; qm.uniforms.r.value.set(1.75 / 108, 0); r.setRenderTarget(klein[1]); r.render(qs, qk); qm.uniforms.t.value = klein[1].texture; qm.uniforms.r.value.set(0, 1.75 / 234); r.setRenderTarget(weich); r.render(qs, qk); r.setRenderTarget(alt); },
    // u,v in 0..1 auf der Scheibe
    wische(u0, v0, u1, v1, r = 30) { wx.globalCompositeOperation = "destination-out"; const l = Math.hypot((u1 - u0) * MB, (v1 - v0) * MH), n = Math.max(1, Math.ceil(l / 5)); for (let i = 0; i <= n; i++) { const x = (u0 + (u1 - u0) * i / n) * MB, y = (1 - (v0 + (v1 - v0) * i / n)) * MH, g = wx.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)"); wx.fillStyle = g; wx.fillRect(x - r, y - r, 2 * r, 2 * r); } wx.globalCompositeOperation = "destination-over"; wx.fillStyle = "#000"; wx.fillRect(0, 0, MB, MH); wx.globalCompositeOperation = "source-over"; wt.needsUpdate = true; },
    frei() { const d = wx.getImageData(MB * .18, MH * .18, MB * .64, MH * .62).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 37) { s += d[i] < 110 ? 1 : 0; n++; } return s / n; },
  };
}
