// rueck.js: der Rückblick. Alles, was am Zugfenster vorbeifährt, hängt nur an der Zeit t (Musikuhr, 100 bpm)
import * as T from "./drei.js";
import { FENSTER, WAND } from "./zug.js";
import { R } from "./welt.js";

const S = .6, T0 = .6; export const takt = (b, s = 0) => T0 + (b - 1) * 4 * S + s * S; export const REISE_ENDE = takt(34);
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t, raus = (t) => 1 - (1 - t) ** 3;
const zufall = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const KOPF = `precision highp float;
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float herz(vec2 p){p.x=abs(p.x);p.y+=.45;if(p.y+p.x>1.)return sqrt(dot(p-vec2(.25,.75),p-vec2(.25,.75)))-sqrt(2.)/4.;return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
`;
const FY = FENSTER.y;
// Fahrt: Tempo (0..1) über die Zeit, daraus der Weg in Metern
const TEMPO = [[0, 0], [.4, .05], [4.8, .75], [6, .7], [10.2, 0], [takt(12, 3), 0], [takt(13), .05], [takt(14), .8], [takt(20), .85], [takt(30), .7], [84, .62]];
const linie = (P, t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t < P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * (t - a) / (b - a); } return P[P.length - 1][1]; };
const WEG = [0]; for (let i = 1; i < 3000; i++) WEG.push(WEG[i - 1] + linie(TEMPO, i * .05) * 26 * .05);
export const tempo = (t) => linie(TEMPO, t); const weg = (t) => { if (t > 149) return WEG[2980] + (t - 149) * .62 * 26; const k = klemm(t * 20, 0, 2998), i = Math.floor(k); return misch(WEG[i], WEG[i + 1], k - i); };

export class Rueckblick {
  constructor(zug, medien, plan) {
    this.Z = zug; this.p = plan; const g = this.g = new T.Group(); g.visible = false; zug.ihr.add(g); this.gz = { zeit: R.zeit, px: R.px };
    this.landschaft(); this.tueren(medien.fotos); this.haus(medien.haus); this.teile(medien.fotos); this.noten(); this.schneefall();
  }
  mat(o) { return new T.ShaderMaterial(o); }
  // Quads als Instanzen: pos (x,y,z,Drehung), gr (Breite,Höhe,Wenden,Helligkeit), uvr (Ausschnitt), art (frei)
  quads(n, frag, uni, opt = {}) {
    const q = new T.InstancedBufferGeometry(); q.setAttribute("position", new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.instanceCount = n; const a = {}; for (const k of ["pos", "gr", "uvr", "art"]) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); q.setAttribute(k, a[k]); }
    const m = new T.Mesh(q, this.mat({ side: T.DoubleSide, uniforms: { ...this.gz, ...uni }, vertexShader: `attribute vec4 pos,gr,uvr,art;varying vec2 u;varying vec4 vg,vr,va;varying float vorn;void main(){u=uv0();vg=gr;vr=uvr;va=art;float c=cos(pos.w),s=sin(pos.w),f=gr.z*3.14159265;vorn=cos(f);vec3 p=vec3(position.xy*gr.xy,0.);p=vec3(p.x*cos(f),p.y,p.x*sin(f));p.xy=mat2(c,s,-s,c)*p.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(p+pos.xyz,1.);}`.replace("uv0()", "position.xy+.5"), fragmentShader: KOPF + `varying vec2 u;varying vec4 vg,vr,va;varying float vorn;` + frag, ...opt })); m.frustumCulled = false; this.g.add(m); return { m, a, neu() { for (const k in a) a[k].needsUpdate = true; } };
  }
  landschaft() {
    const u = this.L = { ...this.gz, s: { value: 0 }, v: { value: 0 }, lampen: { value: 1 }, wald: { value: .8 }, mond: { value: 0 }, fern: { value: -2 }, leer: { value: 0 } }, D = 60;
    const m = new T.Mesh(new T.PlaneGeometry(D * .9, D * 1.1), this.mat({ uniforms: u, vertexShader: `varying vec2 q;uniform vec2 px;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 d=transpose(mat3(modelMatrix))*((modelMatrix*vec4(position,1.)).xyz-cameraPosition);q=d.xy/-d.z*1.93;gl_Position=projectionMatrix*m;}`,
      fragmentShader: KOPF + `varying vec2 q;uniform float s,v,lampen,wald,mond,fern,leer,zeit;
      vec2 baum(vec2 p,float zelle,float f,float hmin,float hmax){float i=floor(p.x/zelle),a=0.,sn=0.;for(float k=-1.;k<=1.;k++){float n=i+k,r=H(vec2(n,f));if(r>wald)continue;float h=mix(hmin,hmax,H(vec2(n,f+3.))),cx=(n+.5+.5*(H(vec2(n,f+5.))-.5))*zelle,y=p.y/h;if(y<0.||y>1.)continue;float st=fract(y*7.+H(vec2(n,9.))),w=(1.-y)*h*.225*(1.-st*.34)*(.86+.28*N(vec2(p.x*2.6,p.y*2.1)))+.04;float b=ss(w+.06+v*.35,w-.02,abs(p.x-cx));if(b>a){a=b;float q=fract(y*7.+H(vec2(n,9.)));sn=ss(.60,.0,q)*ss(.10,.95,abs(p.x-cx)/max(w,.05))*(.25+.95*N(vec2((p.x-cx)*4.2,p.y*3.3)+n));}}return vec2(a,sn);}
      void main(){vec2 p=q;float X=p.x;vec3 c=mix(vec3(.115,.070,.165),vec3(.012,.008,.034),ss(-.02,.46,p.y));
        // Wolkenschleier, Sterne, Mond
        float wo=N(vec2(p.x*3.+s*.0006,p.y*9.))*.6+N(vec2(p.x*8.+s*.0006,p.y*22.))*.4;c+=vec3(.060,.040,.085)*ss(.45,.95,wo)*(1.-.6*mond);
        vec2 g=p*62.,id=floor(g),z=fract(g)-.5-.35*(vec2(H(id),H(id+7.))-.5);float st=step(.90-.10*mond,H(id+3.));c+=vec3(.85,.80,1.)*st*ss(.10,.02,length(z))*(.25+.75*H(id+5.))*(.7+.3*sin(zeit*2.+H(id)*40.))*ss(.05,.30,p.y)*(.45+.75*mond)*(1.-.75*ss(.5,.9,wo)*(1.-mond));
        vec2 mo=p-vec2(.19,.27);float md=length(mo);c+=mond*(vec3(.52,.46,.80)*exp(-md*md*60.)*.17+vec3(.50,.42,.78)*exp(-md*8.)*.10);float kr=N(mo*44.+vec2(9.,3.))*.62+N(mo*95.)*.38;c=mix(c,vec3(.58,.55,.72)*(.98-.24*ss(.40,.78,kr))*(1.-.25*ss(.02,.05,md)),mond*ss(.0425,.0405,md));
        // Hügel, zwei Ebenen
        float h1=.030+.060*N(vec2(X*2.6+s*.0016,1.))+.022*N(vec2(X*8.+s*.0050,4.));vec3 f1=mix(vec3(.058,.040,.098),vec3(.080,.058,.130),ss(0.,.09,p.y));c=mix(c,f1+vec3(.03,.026,.055)*mond,ss(.0016,-.0016,p.y-h1));
        float X2=X*310.+s,h2=.008+.030*N(vec2(X2*.012,8.))+.010*N(vec2(X2*.05,2.));if(p.y<h2){c=vec3(.040,.028,.072)+vec3(.05,.042,.085)*ss(-.02,.03,p.y)*(.6+.9*mond);
          vec2 d=vec2(X2/9.,p.y/.0085),di=floor(d);float an=step(.955,H(di+2.))*step(.34,N(vec2(di.x*.07,3.)))*(1.-leer);vec2 dz=(fract(d)-.5)*vec2(1.,.36);c+=vec3(1.,.62,.34)*an*ss(.20,.04,length(dz))*step(0.,p.y)*1.5+vec3(1.,.55,.3)*an*exp(-length(dz)*5.)*.10;}
        // Schneefeld in echter Perspektive
        if(p.y<0.004){float yy=max(.004,.004-p.y),d=6.2/yy,x=X*d/1.93+s;float w=1./(1.+v*26./(d*.35+2.));float fz=ss(240.,30.,d);float n=.575+(N(vec2(x*.42,d*.30))-.5)*.34*w*fz+(N(vec2(x*1.5,d*.9))-.5)*.16*w*w*fz+(N(vec2(x*.030,d*.040))-.5)*.62*ss(420.,50.,d);vec3 sc=mix(vec3(.050,.040,.090),vec3(.150,.130,.235),n)*(.50+.55*mond+.12*(1.-leer));sc=mix(sc,vec3(.085,.062,.135)*(1.+.5*mond),ss(30.,700.,d));c=sc;}
        // der andere Zug, ganz weit weg
        if(fern>-1.5){vec2 z=p-vec2(fern,.0125);float L=.185;if(abs(z.x)<L&&abs(z.y)<.0068){c=vec3(.03,.022,.05);float n=floor((z.x+L)/.0148),w=abs(fract((z.x+L)/.0148)-.5);float mi=step(abs(n-12.),.1);c+=mix(vec3(1.,.62,.33)*.85,vec3(1.,.78,.95)*(1.5+.5*sin(zeit*3.)),mi)*ss(.38,.28,w)*ss(.0046,.0032,abs(z.y));}c+=vec3(1.,.55,.32)*exp(-pow(max(0.,abs(z.x)-L*.9)*16.,2.)-abs(z.y)*58.)*.16;}
        // Wald, zwei Reihen
        for(int i=0;i<2;i++){float d=i==0?84.:40.;vec2 w=vec2(X*d/1.93+s+float(i)*300.,p.y*d/1.93+3.4);vec2 bm=baum(w,i==0?3.4:5.2,float(i)*11.,i==0?6.:8.,i==0?13.:17.);float a=bm.x*ss(0.,.02,wald);vec3 bc=i==0?vec3(.030,.021,.056):vec3(.013,.009,.028);bc+=vec3(.115,.098,.185)*(i==0?.75:.62)*bm.y*(.5+.8*mond);c=mix(c,bc,a);}
        gl_FragColor=vec4(c,1.);}` })); m.position.set(0, FY - .5, WAND + 1.93 - D); m.frustumCulled = false; this.g.add(m); this.land = m;
  }
  // ---- Abfahrt: Bahnhofswand mit 23 offenen Türchen, die immer schneller vorbeiziehen ----
  tueren(fotos) {
    const A = 2.04, X0 = .1, n = 23; this.TA = A; const g = this.tg = new T.Group(); this.g.add(g); const L = X0 + A * 22 + 2.2; g.position.set(0, FY, WAND - 3.3);
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#fff"; x.font = "600 96px Tafel, 'Arial Narrow', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; for (let i = 0; i < 23; i++) x.fillText(String(i + 1), (i % 8 + .5) * 128, (Math.floor(i / 8) + .52) * 128); const zt = new T.CanvasTexture(c); zt.generateMipmaps = false; zt.minFilter = T.LinearFilter;
    const w = new T.Mesh(new T.PlaneGeometry(L + 7, 5.4), this.mat({ uniforms: { ...this.gz, v: this.L.v }, vertexShader: `varying vec2 p;void main(){p=vec2(position.x+${((L - 7) / 2).toFixed(3)},position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 p;uniform float v;void main(){float k=(fract((p.x-${X0.toFixed(2)})/${A.toFixed(2)}+.5)-.5)*${A.toFixed(2)},b=1.+v*3.;float s1=ss(-2.2,-.7,p.x)*ss(${(X0 + A * 22 + 1.4).toFixed(2)},${(X0 + A * 22 + .7).toFixed(2)},p.x);
      vec2 z=vec2(p.y*7.5,p.x*3.);float r=floor(z.x);vec2 q=vec2(fract(z.y+.5*mod(r,2.)),fract(z.x));float fu=ss(.0,.08*b,q.x)*ss(.0,.16,q.y);vec3 c=mix(vec3(.030,.020,.036),vec3(.062,.036,.056)*(.75+.5*H(vec2(floor(z.y+.5*mod(r,2.)),r))),fu*(1.-.4*v));
      vec2 l=vec2(k,p.y-1.02);c+=(c*6.+vec3(.030,.017,.010))*vec3(1.,.62,.36)*exp(-length(l*vec2(1.,.62))*1.7)*1.5*s1;c+=vec3(1.,.70,.44)*ss(.075*b,.03,length(l*vec2(1./b,1.)))*1.7*s1/b;c+=vec3(1.,.60,.34)*exp(-dot(l,l)*26.)*.38*s1;
      if(p.y<-1.02){float t=p.y+1.02;c=mix(vec3(.16,.135,.225),vec3(.085,.068,.115),ss(-.05,-.9,t+.16*N(vec2(p.x*1.3/b,t*3.))))*(.55+.75*exp(-abs(k)*.9)*s1);c+=vec3(1.,.58,.34)*exp(-abs(k)*1.1)*exp(t*1.5)*.10*s1;}
      float sn=ss(.02,.0,abs(p.y-1.52-.03*N(vec2(p.x*3.,1.)))-.05);c=mix(c,vec3(.22,.20,.32),sn);if(p.y>1.60)c=mix(vec3(.10,.09,.16),vec3(.17,.155,.26),N(p*vec2(1.2/b,4.)));gl_FragColor=vec4(c,1.);}` })); w.position.set((L - 7) / 2, 0, 0); w.frustumCulled = false; g.add(w);
    const D = this.D = this.quads(n, `uniform sampler2D t,z;void main(){vec2 p=(u-.5)*vec2(1.30,1.92);float d=rr(p-vec2(0.,-.03),vec2(.52,.80),.10);if(d>.11)discard;vec3 c;
      if(d>0.){c=mix(vec3(.20,.12,.30),vec3(.10,.06,.17),ss(0.,.09,d))*(.7+.9*exp(-length(p-vec2(0.,1.05))*1.2));if(p.y>.76)c=mix(c,vec3(.50,.46,.66),ss(.02,.05,d+.02*N(vec2(p.x*9.,3.))));}
      else{vec2 q=(p-vec2(0.,-.03))/vec2(1.04,1.60)+.5;c=pow(texture2D(t,vr.xy+q*vr.zw).rgb,vec3(1.25));c=c*.86/(1.+dot(c,vec3(.3,.59,.11))*.35);c*=.30+.70*ss(0.,-.07,d);c+=vec3(1.,.62,.36)*exp(d*14.)*.05;}
      vec2 m=p-vec2(.0,-.79);float r=length(m)-.135;c=mix(c,vec3(.24,.13,.38),ss(.008,-.008,r));c=mix(c,vec3(.62,.48,.86),ss(.012,.004,abs(r+.012)));vec2 zq=m/.24+.5;if(max(abs(m.x),abs(m.y))<.118){float zz=texture2D(z,(va.xy+zq)*vec2(.125,.25)).r;c=mix(c,vec3(.95,.92,1.),zz);}gl_FragColor=vec4(c*vg.w,1.);}`, { t: { value: fotos }, z: { value: zt } });
    const P = [...Array.from({ length: 8 }, (_, i) => [960 + i * 96, 508]), ...Array.from({ length: 15 }, (_, i) => [1762 + (i % 3) * 95, Math.floor(i / 3) * 128])]; P.forEach(([px, py], i) => { D.a.uvr.setXYZW(i, px / 2048, 1 - (py + 127) / 1024, 94 / 2048, 127 / 1024); D.a.art.setXYZW(i, i % 8, 3 - Math.floor(i / 8), 0, 0); }); D.m.position.set(0, FY, WAND - 3.27); this.TX = X0;
  }
  tuerenBild(t) { const an = t < 6.4; this.tg.visible = this.D.m.visible = an; if (!an) return; const s = this.L.s.value; this.tg.position.x = -s; for (let i = 0; i < 23; i++) { this.D.a.pos.setXYZW(i, this.TX + i * this.TA - s, 0, 0, 0); this.D.a.gr.setXYZW(i, 1.30, 1.92, 0, 1.05); } this.D.neu(); }
  haus(video) {
    const g = this.h = new T.Group(); this.g.add(g); g.position.set(0, FY - 7.35, WAND - 20); this.hell = new Float32Array(42);
    const w = 1.12, h = 1.26, PX = 1.5, PY = 1.55, y0 = .98; this.feldOrt = (f) => [(f % 6 - 2.5) * PX, y0 + (6 - Math.floor(f / 6)) * PY];
    const u = { ...this.gz, hell: { value: this.hell } }, B = 9.75, HO = 11.35;
    const f = new T.Mesh(new T.PlaneGeometry(B + 1.6, HO + 3), this.mat({ uniforms: u, vertexShader: `varying vec2 p;void main(){p=vec2(position.x,position.y+${((HO + 3) / 2).toFixed(3)});gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 p;uniform float hell[42];void main(){float hb=${(B / 2).toFixed(3)},H0=${HO.toFixed(2)};vec3 c;float aw=fwidth(p.y);
      float dach=H0+2.0*(1.-pow(abs(p.x)/(hb+.45),1.35))-.12*N(vec2(p.x*2.,1.));float trauf=H0-.10;
      if(p.y>dach)discard;if(p.y>trauf){if(abs(p.x)>hb+.45)discard;c=mix(vec3(.165,.145,.250),vec3(.235,.215,.335),N(p*vec2(2.,5.)))*(.75+.35*ss(trauf,dach,p.y));c*=1.-.6*ss(trauf+.16,trauf,p.y);}
      else{if(abs(p.x)>hb)discard;vec2 z=vec2(p.y*7.,p.x*2.6);float r=floor(z.x);vec2 k=vec2(fract(z.y+.5*mod(r,2.)),fract(z.x));float fu=ss(.0,.07,k.x)*ss(.0,.14,k.y);c=mix(vec3(.034,.022,.040),vec3(.066,.038,.060)*(.75+.5*H(vec2(floor(z.y+.5*mod(r,2.)),r))),fu)*(.85+.3*N(p*.7));
        float gx=(p.x+${(3 * PX).toFixed(2)})/${PX},gy=(p.y-${(y0 - PY / 2).toFixed(3)})/${PY};vec2 ce=vec2(floor(gx),floor(gy));float ges=ss(.05,.03,abs(fract(gy)-.0))+ss(.05,.03,abs(fract(gy)-1.));c=mix(c,vec3(.115,.085,.135),ges*.55*step(.4,gy)*step(gy,7.2));c+=vec3(.20,.18,.28)*ss(.985,1.,fract(gy))*.5;
        vec3 li=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=ce+vec2(i,j);if(n.x<0.||n.x>5.||n.y<0.||n.y>6.)continue;float he=hell[int(n.x+(6.-n.y)*6.)];vec2 d=(vec2(gx,gy)-n-.5)*vec2(${PX},${PY});float q=rr(d,vec2(.56,.63),.02);li+=vec3(1.,.60,.32)*he*exp(-max(q,0.)*3.6);}c+=c*li*vec3(2.3,2.0,2.2)+li*vec3(.030,.018,.012);
        vec2 e=(vec2(fract(gx),fract(gy))-.5)*vec2(${PX},${PY});if(ce.x>=0.&&ce.x<6.&&ce.y>=0.&&ce.y<7.){float q=rr(e,vec2(.62,.69),.03);c=mix(c,vec3(.10,.08,.12)+li*.05,ss(.02,.0,q));vec2 gl=e/vec2(.56,.63);if(max(abs(gl.x),abs(gl.y))<1.){c=vec3(.020,.018,.045)+vec3(.05,.045,.09)*ss(.9,-.6,gl.x+gl.y*.6)*.8;c=mix(c,vec3(.14,.115,.165),ss(.05,.03,abs(gl.x))+ss(.045,.025,abs(gl.y-.25)));}float sn=ss(.0,.03,.69+.04*N(vec2(p.x*7.,ce.y))+.02-abs(e.y+.0)-step(0.,e.y)*9.)*ss(-.66,-.70,e.y)*ss(.70,.66,abs(e.x));c=mix(c,vec3(.36,.33,.50)+li*.25,sn);}
        c*=ss(-.2,1.2,p.y)*.35+.65;float bo=.16+.10*N(vec2(p.x*1.4,3.));c=mix(c,vec3(.25,.22,.36),ss(bo+.02,bo-.02,p.y));}
      gl_FragColor=vec4(c,1.);}` })); f.position.set(0, (HO + 3) / 2, 0); f.frustumCulled = false; g.add(f);
    const bo = new T.Mesh(new T.PlaneGeometry(90, 3), this.mat({ uniforms: this.gz, vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 p;void main(){float r=1.28+.10*N(vec2(p.x*.6,1.));if(p.y>r)discard;gl_FragColor=vec4(mix(vec3(.10,.085,.165),vec3(.19,.165,.285),N(p*vec2(.8,3.)))*(.75+.25*ss(-1.,1.4,p.y))+vec3(1.,.6,.35)*exp(-abs(p.x)*.22)*.05,1.);}` })); bo.position.set(0, -1.2, .4); bo.frustumCulled = false; g.add(bo);
    // 38 Fenster mit Clem
    this.felder = Array.from({ length: 42 }, (_, i) => i).filter((i) => !this.p.dunkel.includes(i)); this.F = this.quads(38, `uniform sampler2D t;void main(){vec2 p=(u-.5)*vec2(1.24,1.42);vec2 i=p/vec2(1.16,1.32)+.5;float he=vg.w;float ra=rr(p,vec2(.58,.66),.02);
      if(ra>0.){float sn=ss(-.655,-.675,p.y)*0.;vec3 c=mix(vec3(.13,.10,.14),vec3(.40,.30,.27),min(he,1.2))*(.35+.65*min(he,1.2));if(p.y<-.66)c=vec3(.34,.31,.47)*(.6+.5*he);gl_FragColor=vec4(c,1.);return;}
      vec2 q=vec2((va.x+i.x)/6.,1.-(va.y+1.-(.055+i.y*.89))/7.);vec3 c=texture2D(t,q).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l)*vec3(1.16,.92,.72),c,.52+.40*ss(.7,1.1,he));c=pow(c,vec3(1.26));c=c*1.12/(1.+dot(c,vec3(.3,.59,.11))*.55);c*=mix(vec3(1.10,.86,.66),vec3(1.04,.96,.90),ss(.7,1.1,he));
      float v=ss(0.,.13,i.x)*ss(1.,.87,i.x)*ss(0.,.10,i.y)*ss(1.,.88,i.y);c*=.42+.58*v;c+=vec3(1.,.62,.36)*.055;gl_FragColor=vec4(c*he,1.);}`, { t: video }); this.F.m.position.copy(g.position); this.F.m.renderOrder = 1;
    this.aus = this.felder.map((_, i) => zufall(i * 77 + 5)()); this.lebhaft = this.felder.map((_, i) => zufall(i * 31 + 9)() * 6);
  }
  hausBild(t) {
    const P = this.p, h = t - P.haus0, x = t < 10.2 ? 42 * (1 - klemm((t - 5) / 5.2)) ** 2.4 : t > takt(13, 1) ? -9.5 * (t - takt(13, 1)) ** 2.1 : 0, da = t > 5 && x > -13; this.h.visible = this.F.m.visible = da; if (!da) return;
    this.h.position.x = this.F.m.position.x = x; const gm = t >= takt(6) - .25 && t < takt(10) - .12, vs = t >= takt(10) - .12 && t < takt(13), chor = h >= P.chor - .06 && t < takt(13), a = this.F.a, L = gm ? P.gm : P.vs;
    this.felder.forEach((f, i) => {
      let he = .78 + .10 * Math.sin(t * 2.1 + this.lebhaft[i]), gr = 1;
      if (gm || vs) { let ruhe = .30, jetzt = 0; for (const [ff, t0, d] of L) if (ff === f) { const e = h - t0; if (e > d) ruhe = .55; if (e > -.10) jetzt = Math.max(jetzt, glatt(-.10, .05, e) * (1 - glatt(d + .02, d + .30, e))); } if (chor && P.vs.some((q) => q[0] === f)) jetzt = Math.max(jetzt, .50 * glatt(P.chor - .06, P.chor + .06, h) * (1 - glatt(P.chor + 1.0, P.chor + 1.35, h))); he = misch(ruhe, 1.18, jetzt); gr = 1 + 1.25 * jetzt * (1 + .07 * Math.sin(klemm(jetzt) * 3.14)); }
      if (t >= takt(13) - .1) he *= 1 - glatt(0, .16, t - (takt(13) - .1 + this.aus[i] * 1.5)); const [X, Y] = this.feldOrt(f), [cx, cy] = [klemm(X, -4.75 + .62 * gr, 4.75 - .62 * gr), klemm(Y, .3 + .7 * gr, 10.95 - .66 * (gr - 1) - .7)];
      a.pos.setXYZW(i, misch(X, cx, gr - 1), misch(Y, cy, gr - 1), .05 + (gr - 1) * .9, 0); a.gr.setXYZW(i, 1.24 * gr, 1.42 * gr, 0, he); a.art.setXYZW(i, f % 6, Math.floor(f / 6), 0, 0); this.hell[f] = he * (1 + (gr - 1) * .6);
    }); this.F.neu();
  }
  teile(fotos) {
    const r = zufall(4), T1 = this.T1 = []; this.fotoTex = fotos;
    // ---- 88 Puzzleteile ----
    const FO = [[0, 0, 480, 640, 5, 6, 1.60, 2.133, 0], [480, 0, 480, 640, 5, 6, 1.60, 2.133, 0], [960, 0, 800, 450, 7, 4, 1.78, 1.00, .06]];
    FO.forEach(([fx, fy, fb, fh, sp, ze, b, h, oy], n) => { const L = []; for (let j = 0; j < ze; j++) for (let i = 0; i < sp; i++) L.push([i, j]); for (let i = L.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [L[i], L[k]] = [L[k], L[i]]; } const vz = (a, b, k) => (zufall(a * 131 + b * 17 + k * 7 + n * 977)() > .5 ? 1 : -1);
      L.forEach(([i, j], k) => T1.push({ n, x: ((i + .5) / sp - .5) * b, y: (.5 - (j + .5) / ze) * h + oy, b: b / sp, h: h / ze, uv: [(fx + i / sp * fb) / 2048, 1 - (fy + (j + 1) / ze * fh) / 1024, fb / sp / 2048, fh / ze / 1024], art: [i ? -vz(i - 1, j, 0) : 0, i < sp - 1 ? vz(i, j, 0) : 0, j < ze - 1 ? vz(i, j, 1) : 0, j ? -vz(i, j - 1, 1) : 0], land: takt(14 + n) + 1.62 * ((k + .5) / L.length) ** .82, r: [r(), r(), r(), r()] })); });
    this.P = this.quads(88, `uniform sampler2D t;float nase(vec2 p,float s,bool w){return s==0.?9.:length(p-(w?vec2(s*.085,0.):vec2(0.,s*.085)))-.105;}void main(){vec2 p=(u-.5)*1.5+.5;float d=max(max(-p.x,p.x-1.),max(-p.y,p.y-1.));
      vec4 s=va;float n1=nase(p-vec2(0.,.5),-s.x,true),n2=nase(p-vec2(1.,.5),s.y,true),n3=nase(p-vec2(.5,0.),-s.z,false),n4=nase(p-vec2(.5,1.),s.w,false);
      if(s.x>0.)d=min(d,n1);else if(s.x<0.)d=max(d,-length(p-vec2(.085,.5))+.105);if(s.y>0.)d=min(d,n2);else if(s.y<0.)d=max(d,-length(p-vec2(.915,.5))+.105);if(s.z>0.)d=min(d,n3);else if(s.z<0.)d=max(d,-length(p-vec2(.5,.085))+.105);if(s.w>0.)d=min(d,n4);else if(s.w<0.)d=max(d,-length(p-vec2(.5,.915))+.105);
      if(d>.0)discard;vec3 c=vorn>0.?texture2D(t,vr.xy+p*vr.zw).rgb:vec3(.34,.24,.52);c=pow(c,vec3(1.30));c=c*.74/(1.+dot(c,vec3(.3,.59,.11))*.42);c*=mix(.55,1.,ss(.0,-.030,d));c+=vec3(1.,.95,1.)*ss(-.035,-.012,d)*ss(.0,-.012,d)*step(.5,p.y)*.10;gl_FragColor=vec4(c*vg.w+vec3(.60,.42,.85)*max(0.,vg.w-1.)*.30,1.);}`, { t: { value: fotos } });
    this.P.m.position.set(0, FY - .05, WAND - 2.2); T1.forEach((q, i) => { this.P.a.uvr.setXYZW(i, ...q.uv); this.P.a.art.setXYZW(i, ...q.art); });
    // ---- 26 Paare als Herz aus 52 Karten ----
    const reihen = [[1, 2, 7, 8], [0, 1, 2, 3, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8], [2, 3, 4, 5, 6, 7], [3, 4, 5, 6], [4, 5]], K = []; reihen.forEach((z, j) => z.forEach((i) => K.push([i, j])));
    let best = null; for (let v = 0; v < 60; v++) { const M = K.map((k) => k); for (let i = 51; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [M[i], M[k]] = [M[k], M[i]]; } let s = 9; for (let i = 0; i < 52; i += 2) s = Math.min(s, Math.hypot(M[i][0] - M[i + 1][0], M[i][1] - M[i + 1][1])); if (!best || s > best[0]) best = [s, M]; }
    this.K = best[1].map(([i, j], n) => ({ n: n >> 1, x: (i - 4.5) * .180, y: (3.5 - j) * .190 + .02, r: [r(), r(), r()] }));
    this.M = this.quads(52, `uniform sampler2D t;void main(){vec2 p=u-.5;float d=rr(p,vec2(.5),.10);if(d>0.)discard;vec3 c;if(vorn>0.){c=pow(texture2D(t,vr.xy+u*vr.zw).rgb,vec3(1.28));c=c*.80/(1.+dot(c,vec3(.3,.59,.11))*.35);c=mix(c,vec3(.62,.52,.74),ss(-.045,-.030,d));}else{c=mix(vec3(.20,.10,.36),vec3(.31,.17,.52),u.y);c=mix(c,vec3(.80,.62,1.),ss(.02,-.02,herz(vec2(-p.x,p.y)*2.6+vec2(0.,.10)))*.9);c=mix(c,vec3(.56,.42,.80),ss(-.060,-.045,d));}gl_FragColor=vec4(c*vg.w+vec3(.62,.36,.95)*max(0.,vg.w-1.)*.42,1.);}`, { t: { value: fotos } });
    this.M.m.position.set(0, FY - .04, WAND - 2.2); this.K.forEach((q, i) => { const k = q.n; this.M.a.uvr.setXYZW(i, (k % 13) * 156 / 2048, 1 - (644 + Math.floor(k / 13) * 156 + 154) / 1024, 154 / 2048, 154 / 1024); });
  }
  puzzleBild(t) {
    const an = t > takt(14) - 1.0 && t < takt(17) + .6; this.P.m.visible = an; if (!an) return; const a = this.P.a;
    this.T1.forEach((q, i) => { const e = klemm((t - (q.land - .95)) / .95), k = raus(e), ende = takt(15 + q.n) - .34 + (q.x + 1) * .10, w = Math.max(0, t - ende), fort = w * w * 26, fertig = takt(14 + q.n, 2.75), puls = Math.exp(-(((t - fertig - .07) / .09) ** 2)) * .30 + (e >= 1 ? Math.exp(-(t - q.land) * 9) * .55 : 0);
      const x = q.x + (1 - k) * (2.6 + 2.2 * q.r[0]) - fort * (.8 + .5 * q.r[1]), y = q.y + (1 - k) * (q.r[1] - .5) * 3.2 + Math.sin(e * 3.14) * (q.r[2] - .5) * .9 + Math.sin(w * 9 + q.r[2] * 6) * w * .8, z = (1 - k) * (.9 - 2.4 * q.r[3]) + .10 * Math.exp(-(((t - fertig - .07) / .12) ** 2));
      a.pos.setXYZW(i, x, y, z, (1 - k) * (q.r[2] - .5) * 9 + w * (q.r[3] - .5) * 14); a.gr.setXYZW(i, q.b * 1.5, q.h * 1.5, e > 0 && x > -4 ? (1 - k) * 1.5 * (q.r[0] > .5 ? 1 : 0) + w * 1.2 * q.r[0] : 0, e <= 0 || x < -4 ? 0 : 1 + puls); if (e <= 0 || x < -4) a.gr.setX(i, 0); }); this.P.neu();
  }
  memoryBild(t) {
    const an = t > takt(17) - .7 && t < takt(20) + .7; this.M.m.visible = an; if (!an) return; const a = this.M.a, ME = this.p.memory, schlag = takt(19, 2);
    this.K.forEach((q, i) => { const s = takt(17) - .45 + (q.x + 1) * .42 + q.r[0] * .14, e = raus(klemm((t - s) / .75)), d = takt(17, ME[q.n]), f = klemm((t - d) / .20), auf = f * f * (3 - 2 * f), pop = Math.exp(-(((t - d - .20) / .15) ** 2)), herzschlag = Math.exp(-(((t - schlag - .06) / .10) ** 2)) + .6 * Math.exp(-(((t - schlag - .36) / .10) ** 2)), w = Math.max(0, t - takt(19, 3.45) - (q.x + 1) * .10);
      const g = .160 * (1 + .85 * pop), m = 1 + .085 * herzschlag; a.pos.setXYZW(i, (q.x + (1 - e) * (2.8 + q.r[1])) * m - w * w * 24, (q.y + (1 - e) * (q.r[2] - .5) * 2) * m + w * (q.r[1] - .5) * 2, .16 * pop + .02 * (i % 2) * pop, (1 - e) * (q.r[0] - .5) * 5 + w * (q.r[2] - .5) * 12); a.gr.setXYZW(i, g * m, g * m, 1 - auf, 1 + .16 * pop + .30 * herzschlag); }); this.M.neu();
  }
  noten() {
    const LA = .205, Y0 = FY + .02; this.LA = LA;
    const u = this.N = { ...this.gz, s: this.L.s, an: { value: 0 }, letzte: { value: 9 }, hoch: { value: 0 } };
    this.dr = new T.Mesh(new T.PlaneGeometry(12, 7), this.mat({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 p;uniform float s,an,letzte,hoch;void main(){float P=9.,x=p.x+s*.42,k=fract(x/P)-.5,sag=.16*(1.-4.*k*k)-.05;vec4 c=vec4(0.);float aa=fwidth(p.y);float m=(.5-abs(k))*P;
      float ma=ss(.075,.058,m)*step(p.y,.74);c=mix(c,vec4(.020,.014,.036,1.),ma);c=mix(c,vec4(.40,.37,.55,1.),ss(.085,.070,m)*ss(.030,.015,abs(p.y-.755)));
      for(int i=0;i<5;i++){float y0=(float(i)-2.)*${LA}+.05;c=mix(c,vec4(.020,.014,.036,1.),ss(.17,.155,m)*ss(.020,.012,abs(p.y-y0+.035)));c=mix(c,vec4(.46,.42,.60,1.),ss(.030,.020,length(vec2(m-.13,p.y-y0))));}
      for(int i=0;i<5;i++){float y=(float(i)-2.)*${LA}-sag;float w=exp(-p.x*p.x*7.)*sin(letzte*46.)*exp(-letzte*7.)*.030*exp(-pow((float(i)-hoch)*.8,2.));float d=abs(p.y-y-w),a=ss(.010+aa,.004,d);vec3 f=vec3(.30,.25,.42)+vec3(.75,.55,1.)*exp(-p.x*p.x*3.)*(.25+.45*exp(-letzte*5.));c=mix(c,vec4(f,1.),a*.95);}
      gl_FragColor=vec4(c.rgb,c.a*an);}` })); this.dr.position.set(0, Y0, WAND - 5); this.dr.renderOrder = 3; this.dr.frustumCulled = false; this.g.add(this.dr);
    this.no = this.quads(35, `void main(){vec2 p=(u-vec2(.5,.27))*vec2(.62,1.10);vec2 q=mat2(.90,.42,-.42,.90)*p;float d=length(q*vec2(1.,1.42))-.118;float hal=min(abs(p.x-.100)-.013,9.);d=min(d,max(hal,max(-p.y,p.y-.66)));vec2 f=p-vec2(.100,.66);float fa=max(abs(f.x-(.03+.17*ss(0.,-.36,f.y)-.05*ss(-.22,-.42,f.y)))-.028*(1.-ss(-.20,-.44,f.y)*.7),max(f.y,-.42-f.y));d=min(d,fa);float a=ss(.012,-.012,d);float he=vg.w;vec3 c=mix(vec3(.80,.74,.95)*.62,vec3(1.,.86,1.),min(1.,he))*(1.+he*1.2);float sch=exp(-max(d,0.)*13.)*he*.34*ss(.0,.12,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));gl_FragColor=vec4(c*a+vec3(.72,.46,1.)*sch,max(a,sch)*vr.x);}`, {}, { transparent: true, depthWrite: false }); this.no.m.position.set(0, Y0, WAND - 4.95); this.no.m.renderOrder = 4;
  }
  notenBild(t) {
    const an = t > takt(20) - 2.4 && t < takt(24) + 2.4; this.dr.visible = this.no.m.visible = an; if (!an) return; const M = this.p.mel; let l = 9, ho = 0; this.N.an.value = glatt(takt(20) - 2.2, takt(20) - 1.0, t) * (1 - glatt(takt(24) + .6, takt(24) + 1.9, t));
    M.forEach(([s, n], i) => { const e = t - takt(20, s), x = -e * 1.62 - (e > .0 ? e * e * .25 : 0), k = ((x + this.L.s.value * .42) / 9 % 1 + 1) % 1 - .5, sag = .16 * (1 - 4 * k * k) - .05; if (e >= 0 && e < l) { l = e; ho = n / 2; } const he = e < 0 ? .10 + .4 * Math.exp(e * 9) : Math.exp(-e * 3.2) * 1.15, y = (n / 2 - 2) * this.LA - sag + (e >= 0 ? .10 * Math.exp(-e * 6) * Math.sin(Math.min(3.14, e * 15)) : 0); this.no.a.pos.setXYZW(i, x, y + .215, .001 * i, -.0); const g = 1 + .22 * (e >= 0 ? Math.exp(-e * 8) : 0); this.no.a.gr.setXYZW(i, .62 * g, 1.10 * g, 0, he); this.no.a.uvr.setX(i, this.N.an.value * (Math.abs(x) < 3 ? 1 : 0)); }); this.N.letzte.value = l; this.N.hoch.value = ho; this.no.neu();
  }
  schneefall() {
    const u = this.sf = { ...this.gz, s: this.L.s, v: this.L.v, an: { value: 1 } }, m = new T.Mesh(new T.PlaneGeometry(1.7, 2.0), this.mat({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: KOPF + `varying vec2 p;uniform float s,v,an,zeit;void main(){float a=0.;for(int i=0;i<4;i++){float f=float(i),d=2.6+f*2.6;vec2 w=vec2(p.x*d*.55+s*.62+f*13.,p.y*d*.55+zeit*(.42+.05*f)+.10*sin(zeit*.8+f*2.+p.x*d));float str=1.+v*13.;vec2 z=vec2(w.x/str,w.y)*2.4,id=floor(z);vec2 q=fract(z)-.5-.7*(vec2(H(id+f*3.),H(id+f*7.+4.))-.5);q.x*=1.;float r=.030+.040*H(id+11.);a+=ss(r,r*.2,length(q*vec2(1.+v*.35,1.)))*step(.52,H(id+f))*(1.-.12*f)/(1.+v*.9);}gl_FragColor=vec4(vec3(.80,.76,.96)*a*.42*an,1.);}` })); m.position.set(0, FY, WAND - .45); m.renderOrder = 9; m.frustumCulled = false; this.g.add(m); this.sm = m;
  }
  // ---- ein Bild ----
  bild(t) {
    const L = this.L, v = tempo(t); L.s.value = weg(t); L.v.value = v; L.lampen.value = 1 - glatt(4.6, 5.6, t); L.wald.value = t < 5.4 ? .0 : t < takt(13) ? misch(.35, 0, glatt(5.4, 6.4, t)) : misch(.86, .0, glatt(takt(24), takt(29), t)) * glatt(takt(13), takt(14), t); L.mond.value = glatt(takt(23, 2), takt(26), t); L.leer.value = glatt(takt(26), takt(29), t);
    L.fern.value = t < takt(29, 2) ? -2 : .72 - .74 * (1 - (1 - klemm((t - takt(29, 2)) / 9.5)) ** 2.2); this.tuerenBild(t); this.hausBild(t); this.puzzleBild(t); this.memoryBild(t); this.notenBild(t); this.sf.an.value = 1 - .55 * L.leer.value;
    // Licht, das ins Abteil fällt
    const l = this.licht ||= new T.Color(), k = ((L.s.value / this.TA + .5) % 1 + 1) % 1 - .5; if (t < 5.6) l.setRGB(1, .62, .36).multiplyScalar((.12 + .30 * Math.exp(-((k * this.TA / .7) ** 2))) * L.lampen.value + .04); else if (this.h.visible) { let s = 0; for (const x of this.hell) s += x; l.setRGB(1, .62, .38).multiplyScalar(.02 + s * .013 * glatt(14, 3, Math.abs(this.h.position.x))); } else if (t < takt(17)) l.setRGB(.92, .80, 1).multiplyScalar(.24); else if (t < takt(20)) l.setRGB(.70, .48, 1).multiplyScalar(.30); else if (t < takt(24)) l.setRGB(.70, .52, 1).multiplyScalar(.10 + .22 * Math.exp(-this.N.letzte.value * 5)); else l.setRGB(.60, .56, .95).multiplyScalar(.13);
    return l;
  }
  // ---- Anzeige: [Zeilen, wild?] ----
  tafel(t, w) {
    const P = this.p, h = t - P.haus0, zahl = (L) => L.filter((q) => h >= q[1] - .02).length;
    if (t < takt(2) - .2) return [["NACHTZUG", "24", ""], true]; if (t < takt(4) - .3) return [["23", "TÜRCHEN", "SPÄTER"], true]; if (t < takt(5)) return [["38", "VIDEOS", ""], true]; if (t < takt(6) - .5) return [["KNAPP", "15 MINUTEN", "NUR ICH"], true];
    if (t < takt(10) - .45) { const n = zahl(P.gm); return [["GUTEN", "MORGEN", `${n} MAL`], n < 1]; } if (t < takt(13, 2)) { const n = zahl(P.vs); return [["VIEL", "SPASS", `${n} MAL`], n < 1]; }
    if (t < takt(16, 3.9)) { const n = this.T1.filter((q) => t >= q.land).length, k = n >= 88 ? 88 : n >= 30 && n < 33 ? 30 : n >= 60 && n < 63 ? 60 : Math.floor(n / 3) * 3; return [[`${k}`, "PUZZLE-", "TEILE"], n < 1]; }
    if (t < takt(19, 3.8)) { const n = P.memory.filter((s) => t >= takt(17, s)).length; return [[`${n}`, "MEMORY-", "PAARE"], n < 1]; } if (t < takt(24) - .1) { const n = P.mel.filter(([s]) => t >= takt(20, s) - .01).length; return [[`${n}`, "SONGS", ""], n < 1]; }
    if (t < takt(26) - .2) return [w.hitster ? ["HITSTER", `${w.hitster[0]} VON ${w.hitster[1]}`, "RICHTIG"] : ["13", "SPIELE", "GESCHAFFT"], true]; if (t < takt(28) - .2) return [["3", "GUTSCHEINE", "0 BENUTZT"], true];
    if (w.daneben) { if (t < takt(28, 1.8)) return [["", "FOTOQUIZ", ""], true]; if (t < takt(30) - .1) return [["DU LAGST", `${w.daneben} KM`, "DANEBEN"], true]; return [["ICH LIEG", `${w.fern} KM`, "DANEBEN"], true]; }
    return t < takt(30) - .1 ? [["EINE ZAHL", "GEFÄLLT", "MIR NICHT"], true] : [["DU LIEGST", `${w.fern} KM`, "NEBEN MIR"], true];
  }
}
