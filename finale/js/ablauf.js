// ablauf.js: der Gänsehaut-Moment. Alles hängt an (Phase, Zeit), damit es überall gleich aussieht.
import * as T from "./drei.js";
import { bauWelt, R, DECK, DREH } from "./welt.js";
import { bauBuehne } from "./buehne.js";
import { bauZug, FENSTER, WAND, SCHIENE } from "./zug.js";
import { Rueckblick, REISE_ENDE, tempo } from "./rueck.js";
import { Handy, Regie, Anhaenger, Tasche, Gepaeck } from "./anruf.js";
import { Pult, Raetsel, BUCHSTABEN } from "./pult.js";
import { Clip } from "./clip.js";

const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
const weich = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const FY = FENSTER.y;
// Kamerafahrt nach der Berührung: [Zeit, Ort, Blick, Bildwinkel]. „l“ = Koordinaten der Brücke, „w“ = Welt.
// Blick: Punkt [x, y, z] oder Richtung [Grad, Neigung] (0 = zu seinem Fenster, 90 = die Brücke entlang)
const FAHRT = [
  [0.0, "l", [0, FY + .01, WAND + 1.0], [0, -.7], 46],
  [1.0, "l", [0, FY + .01, WAND + .86], [0, -.7], 47],
  [2.2, "l", [.01, FY + .12, .22], [9, 5], 55],
  [3.35, "l", [.05, SCHIENE + 4.62, .03], [56, 4], 62],
  [4.7, "l", [-4, SCHIENE + 7.8, .0], [88.6, 2.4], 62],
  [6.6, "l", [-17, SCHIENE + 17, 1.5], [78, -4.5], 62],
  [8.6, "w", [-62, 84, 78], [215, 6, -290], 62],
  [10.9, "w", [-88, 146, 224], [112, 2, -560], 64],
  [13.4, "w", [-58, 198, 340], [-22, 0, -760], 66],
  [15.4, "w", [-62, 200, 326], [-18, 0, -770], 66],
  [19.6, "w", [-150, 76, -190], [70, 18, -800], 64],
  [23.6, "w", [-268, 17, -700], [118, 21, -874], 70],
  [28.0, "w", [-286, 14, -768], [128, 21, -878], 71],
];
export const DAUER_STADT = 28;
const u0 = (x) => x || .001;

// Zeiten in fenster-b.mp4 und der Bildausschnitt dazu (Mitte x, Mitte y von unten, Größe)
const FB = { patsch: 7.15, da: 7.6, haelt: 9.1, raus: 28.3, weg: 3.0 }, AUSSCHNITT = { profil: [.60, .55, .80], freude: [.54, .57, 1.06], hand: [.53, .50, 1.08], raus: [.635, .58, .86] };
export class Finale {
  static async laden(canvas, opt = {}) {
    const b = opt.basis || "", nimm = async (f, art) => { const r = await fetch(b + f); if (!r.ok) throw new Error(f + " " + r.status); if (art === "j") return r.json(); if (art === "b") { const t = atob((await r.json()).b64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; } return r.arrayBuffer(); };
    const schriften = [["Tafel", "daten/tafel.woff2"], ["Schmal", "daten/schmal.woff2"], ["Lauftext", "daten/text.woff2"], ["Titel", "daten/titel.woff2"]].map(async ([n, f]) => { try { const x = new FontFace(n, await nimm(f)); await x.load(); document.fonts.add(x); } catch (e) { console.warn("Schrift", n, e); } });
    const foto = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("fotos")); i.src = b + "clips/fotos.jpg"; });
    const [stadt, haeuser, fluss, reise, fotos] = await Promise.all([nimm("daten/stadt.json", "b"), nimm("daten/haeuser.json", "b"), nimm("daten/fluss.json", "j"), nimm("daten/reise.json", "j"), foto, ...schriften]);
    return new Finale(canvas, { stadt, haeuser, fluss, reise, fotos }, opt);
  }
  constructor(canvas, daten, opt) {
    this.o = opt; this.c = canvas; this.W = bauWelt(daten); this.B = bauBuehne(canvas); this.k = this.B.kamera;
    const C = (n, l) => new Clip(opt.basis || "", n, l); this.C = { a: C("fenster-a"), b: C("fenster-b", false), haus: C("haus", false), warte: C("anruf-warte"), rede: C("anruf", false) }; this.va = this.C.a.e; this.vb = this.C.b.e; this.vh = this.C.haus.e; this.vw = this.C.warte.e; this.vr = this.C.rede.e;
    this.Z = bauZug(this.W, this.B, { a: this.C.a.u, b: this.C.b.u }, "Tafel, 'Arial Narrow', sans-serif");
    const ft = new T.CanvasTexture(daten.fotos); ft.generateMipmaps = true; ft.minFilter = T.LinearMipmapLinearFilter; ft.anisotropy = 4; this.RB = new Rueckblick(this.Z, { haus: this.C.haus.u, fotos: ft }, daten.reise); this.plan = daten.reise; this.werte = opt.werte || { fern: "15.433" }; this.weltSichtbar = true; this.H = new Handy(this.Z, { warte: this.C.warte.u, rede: this.C.rede.u }); this.RG = new Regie(this, daten.reise.anruf, opt.ton); this.AH = new Anhaenger(this.Z); this.TA = new Tasche(this.Z); this.PU = new Pult(this.Z, this.TA); this.RS = new Raetsel(this.Z.anz, (was, n) => this.raetsel(was, n), this.PU); this.GP = new Gepaeck(this.Z); this.tz = -1; this.tief = 0; this.blickRunter = false;
    this.phase = "aus"; this.t = 0; this.uhr = 0; this.halten = 0; this.finger = null; this.schrittX = 0; this.ereignis = opt.ereignis || (() => {}); this.fuell = 0; this.M = new T.Matrix4(); this.tafelStand = "";
    this.eingaben(); this.W.szene.updateMatrixWorld(true);
  }
  zu(phase) { this.phase = phase; this.t = 0; this.clips(phase); this.ereignis(phase, this); }
  // nur die Clips laufen lassen, die man gerade sieht
  clips(p) { const an = p === "tunnel" || p === "bruecke" ? [this.va] : p === "wischen" ? [this.va] : p === "sehen" ? [this.va, this.vb] : p === "hand" || p === "raus" || p === "stadt" ? [this.vb] : p === "anruf" || p === "geloest" ? [this.vw] : []; this.aktiv = an; if ((p === "tunnel" || p === "bruecke") && this.C.b.echt && this.vb.currentTime > .1) this.C.b.springe(0); if (p === "tunnel") this.C.b.direkt(); if (p === "sehen") this.patsch = false; if (p === "raus") { this.gesagt = false; this.C.b.direkt(); this.C.b.springe(FB.raus); } if (p !== "reise" && !this.vh.paused) this.vh.pause(); for (const c of [this.C.a, this.C.b, this.C.warte]) { const e = c.e; if (an.includes(e)) { c.direkt(); if (e.paused && !(e.ended && p === "stadt")) e.play().catch(() => {}); } else if (!e.paused) e.pause(); } if (p === "tunnel") this.vr.pause(); }
  amFenster() { this.start(); this.zu("bruecke"); this.t = 8.6; }
  start(p = "tunnel") { // aus einem Fingertipp heraus aufrufen
    this.Z.leeren(); this.fuell = 0; this.Z.vid.misch.value = 0; if (p) { this.uhr = 0; this.tafelStand = ""; this.zu(p); } if (!this.laeuft) { this.laeuft = true; this.vor = performance.now(); requestAnimationFrame((n) => this.schleife(n)); }
  }
  weiter() { if (this.laeuft) return; this.laeuft = true; this.clips(this.phase); this.vor = performance.now(); requestAnimationFrame((n) => this.schleife(n)); }
  // Zug steht am Bahnsteig, bis sie einsteigt
  bahnhof() { this.halt(); this.neuAnfangen(); this.start("bahnhof"); }
  neuAnfangen() { this.PU.neu(); this.RS.neu(); this.pl = 0; this.pultDa = false; this.AH.neu(); this.tz = -1; this.tief = 0; this.blickRunter = false; this.kaputt = false; this.gelandet = 0; this.GP.neu(); this.irrtum = 0; this.Z.anz.farbe.fill(0); this.RG.neu(); this.spiel = false; this.salat = 0; this.kl = -1; this.sek = -1; this.rt = 0; this.zieh = null; this.mitHandy = false; this.abriss = 0; this.H.u.misch.value = this.H.u.vid.value = this.H.u.grau.value = this.H.u.an.value = this.H.u.stoer.value = 0; this.H.zustand("aus"); this.H.g.visible = true; this.TA.bild(-1, 0, false); }
  // fenster-b ist eine Zeitleiste: er freut sich, Hand da (da), Hand hält (haelt..raus), „Guck mal raus“ (raus), dann Stadt (weg)
  // Alles von vorn, ab dem Rückblick
  abfahrt() { const vb = this.phase === "bahnhof"; this.neuAnfangen(); this.vh.currentTime = 0; if (vb) { this.fuell = 0; this.Z.leeren(); this.zu("reise"); } else this.start("reise"); this.vomBahnhof = vb; }
  alleVideos() { return [this.va, this.vb, this.vh, this.vw, this.vr]; }
  // erst das Haus (vor dem Einsteigen), den Rest während der Fahrt
  hausLaden(melde) { return this.C.haus.laden(melde); }
  async restLaden() { for (const n of ["warte", "rede", "a", "b"]) if (!this.C[n].voll) await this.C[n].laden(); }
  entsperren() { for (const e of this.alleVideos()) { const q = e.play(); if (q) q.then(() => { if (!(this.aktiv || []).includes(e) && !(e === this.vr && this.RG.jetzt)) e.pause(); }).catch(() => {}); } }
  annehmen() { if (this.phase !== "klingeln" || this.t < .9) return; this.kk = this.kamNah || 0; this.zu("anruf"); this.H.zustand("spricht", "0:00"); this.vw.currentTime = 0; this.vw.play().catch(() => {}); this.RG.sag("abheben"); }
  raetsel(was, n) {
    this.ereignis(was, this, n); this.tafelStand = ""; this.tafel(this.RS.zeilen(), false);
    // Clem kommentiert nur echten Quatsch, nicht den Anfang eines richtigen Wortes
    if (was === "liegt" && n >= 0) { this.RG.ruhe = 0; const z = this.RS.zuege, f = this.RS.fertig, w = this.RS.text(), quatsch = w.length >= 4 && !"DATENIGHTINBUDAPEST".includes(w); if (!f[0] && !f[2] && quatsch) { if (z >= 5 && !this.RG.gesagt.schwedisch) { this.RG.sag("schwedisch"); this.zq = z; } else if (this.RG.gesagt.schwedisch && z >= this.zq + 6 && !this.RG.gesagt.keinzug) this.RG.sag("keinzug"); } }
    if (was === "wort" && n === 0 && !this.RS.fertig[2]) this.RG.sag("datenight", true); if (was === "wort" && n === 2 && !this.RS.fertig[0]) this.RG.sag("budapest", true);
    if (was === "wort" && n === 2) this.AH.haken(1); if (was === "geloest") { this.AH.haken(0); this.AH.haken(1); setTimeout(() => { this.AH.raus = true; }, 2600); } if (was === "geloest") { this.spiel = false; this.RG.warten = []; setTimeout(() => { if (this.phase === "anruf") { this.zu("geloest"); this.RG.sag("geloest", true); } }, 900); }
  }
  hinweis(i) { this.AH.drehe(i); this.ereignis("hinweis", this, i); this.RG.ruhe = 0; }
  // erst ihre eigenen Hinweise, dann hilft Clem (beides auch von allein), dann nur auf Knopfdruck: Lücken, dann einzelne Buchstaben
  tipp(vonHand = true) { if (!this.spiel) return; const h = this.AH.naechster(); if (h >= 0) { this.hinweis(h); return; } if (!vonHand && this.RG.tipps >= 2) { this.RG.ruhe = 0; return; } const n = ++this.RG.tipps; this.RG.ruhe = 0; if (n === 1) this.RG.sag("tipp1", true); else if (n === 2) this.RG.sag("tipp2", true); else if (!this.RS.zeigeLuecken()) this.RS.helfen(); }
  luecken() { if (this.spiel) { this.RG.ruhe = 0; this.RS.zeigeLuecken(); } }
  // alle Shader einmal vorab bauen, damit später nichts ruckelt
  vorwaermen() { const a = [this.phase, this.t]; for (const [p, t] of [["reise", 12], ["reise", 33], ["reise", 42], ["reise", 50], ["klingeln", 3], ["anruf", 3.01], ["anruf", 3], ["tunnel", 1], ["wischen", 1], ["stadt", 9], ["stadt", 20]]) { this.phase = p; this.t = t; if (t === 3.01) this.PU.probe(); this.zeichne(); if (t === 3.01) this.PU.neu(); } [this.phase, this.t] = a; this.schwarz(); }
  schwarz() { const a = [this.phase, this.t, this.uhr]; this.vomBahnhof = false; this.phase = "reise"; this.t = 0; this.zeichne(); [this.phase, this.t, this.uhr] = a; this.tafelStand = ""; this.uhrEnde = null; }
  // Budapest gibt es erst ab dem Tunnel. Vorher ist draußen nur die Nacht des Rückblicks.
  welt(an) { if (an === this.weltSichtbar) return; this.weltSichtbar = an; const L = [...this.W.szene.children.filter((c) => c !== this.W.bruecke), ...this.W.bruecke.children.filter((c) => c !== this.Z.ihr)]; if (!an) { this.war = L.map((c) => c.visible); L.forEach((c) => { c.visible = false; }); } else L.forEach((c, i) => { c.visible = this.war[i]; }); this.RB.g.visible = !an; }
  // Hausvideo an der Musikuhr festhalten
  hausVideo(t) { const h = t - this.plan.haus0; if (h < 0) return; this.C.haus.folge(h, this.plan.dauer - .15); }
  halt() { this.laeuft = false; for (const e of this.alleVideos()) e.pause(); }
  schleife(n) { if (!this.laeuft) return; const ms = n - this.vor; this.vor = n; this.B.messen(ms); this.schritt(Math.min(.05, ms / 1000)); this.zeichne(); requestAnimationFrame((m) => this.schleife(m)); }

  // ---- Finger ----
  aufScheibe(ev) {
    const r = this.c.getBoundingClientRect(), v = new T.Vector3((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2, .5).unproject(this.k), I = this.M.copy(this.Z.ihr.matrixWorld).invert(), o = this.k.position.clone().applyMatrix4(I); v.applyMatrix4(I).sub(o); const q = (WAND + .012 - o.z) / v.z; return [o.x + v.x * q, o.y + v.y * q - FY];
  }
  eingaben() {
    const auf = (e) => { const [x, y] = this.aufScheibe(e); return { x, y, u: x / (2 * FENSTER.b) + .5, v: y / (2 * FENSTER.h) + .5 }; };
    this.c.addEventListener("pointerdown", (e) => { if (!this.laeuft) return; if (this.phase === "klingeln") { e.preventDefault(); this.annehmen(); return; } if (this.phase === "anruf") { e.preventDefault(); try { this.c.setPointerCapture(e.pointerId); } catch {} this.legeAn(e); return; } e.preventDefault(); try { this.c.setPointerCapture(e.pointerId); } catch {} this.finger = auf(e); if (this.phase === "wischen") { const f = this.finger; this.Z.wische(f.u, f.v, f.u, f.v); this.ereignis("wisch", this); } });
    this.c.addEventListener("pointermove", (e) => { if (this.phase === "anruf") { this.legeZieh(e); return; } if (!this.finger) return; const f = auf(e); if (this.phase === "wischen") { this.Z.wische(this.finger.u, this.finger.v, f.u, f.v); this.ereignis("wisch", this); } this.finger = f; });
    const los = (e) => { if (this.zieh) this.legeAb(e); this.finger = null; }; this.c.addEventListener("pointerup", los); this.c.addEventListener("pointercancel", los); this.c.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // Buchstaben: antippen + antippen oder ziehen
  feld(ev) { const r = this.c.getBoundingClientRect(), v = new T.Vector3((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2, .5).unproject(this.k), I = this.M.copy(this.Z.ihr.matrixWorld).invert(), o = this.k.position.clone().applyMatrix4(I), M = this.Z.tafelMass; v.applyMatrix4(I).sub(o); const q = (M.z - o.z) / v.z, x = (o.x + v.x * q) / M.b + .5, y = .5 - (o.y + v.y * q - M.y) / M.h; if (x < -.04 || x > 1.04 || y < -.12 || y > 1.05) return -1; return klemm(Math.floor(x * 10), 0, 9) + 10 * klemm(Math.floor(y * 3), 0, 2); }
  anhaenger(ev) { const r = this.c.getBoundingClientRect(), v = new T.Vector3((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2, .5).unproject(this.k), I = this.M.copy(this.Z.ihr.matrixWorld).invert(), o = this.k.position.clone().applyMatrix4(I); v.applyMatrix4(I).sub(o); const q = (this.Z.tafelMass.z + .018 - o.z) / v.z; return this.AH.trifft(o.x + v.x * q, o.y + v.y * q); }
  // Koffer, Tasche oder Geschenk? Es zählt, was am nächsten am Finger liegt.
  oeffne(e) {
    if (!this.blickRunter || this.tz >= 0 || this.tief < .55) return; const r = this.c.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null; for (const n in this.GP.ort) { const v = new T.Vector3(...this.GP.ort[n]).applyMatrix4(this.Z.ihr.matrixWorld).project(this.k), d = Math.hypot((v.x + 1) / 2 * r.width - mx, ((1 - v.y) / 2 * r.height - my) * .75); if (!best || d < best[0]) best = [d, n]; }
    if (best[0] > r.width * .30) return; if (best[1] === "tasche") { this.tz = 0; this.ereignis("tasche", this); this.RG.sag("koffer", true); return; } if (this.GP.t[best[1]] >= 0) return; this.GP.auf(best[1]); this.irrtum++; this.ereignis("falsch", this, best[1]);
  }
  legeAn(e) {
    if (this.tz < 0) { this.oeffne(e); return; } const h = this.anhaenger(e); if (h >= 0) { this.hinweis(h); return; } if (!this.spiel) return; const S = this.RS, f = this.feld(e), r = this.c.getBoundingClientRect();
    if (f >= 0) { if (S.fest[f]) { this.ereignis("fest", this); return; } if (S.wer[f] >= 0) { if (S.da[f]) { this.zieh = { k: S.wer[f], von: f, x: e.clientX, y: e.clientY, weit: false }; this.ereignis("nimm", this); } } else if (S.darf(f)) { S.cursor = f; S.farben(); this.ereignis("fest", this); } return; }
    const k = this.PU.trifft(e.clientX - r.left, e.clientY - r.top, r.width, r.height, this.k, this.Z.ihr.matrixWorld); if (k < 0) return; this.zieh = { k, von: -1, x: e.clientX, y: e.clientY, weit: false }; this.PU.heben = k; this.ereignis("nimm", this);
  }
  legeZieh(e) { const z = this.zieh; if (!z) return; const S = this.RS; if (!z.weit && Math.hypot(e.clientX - z.x, e.clientY - z.y) > 10) { z.weit = true; if (z.von < 0) this.PU.hand(z.k); else S.weg = z.von; } if (z.weit) { let f = this.feld(e); if (!S.darf(f) || f === z.von) f = -1; if (f !== S.ziel) { S.ziel = f; S.farben(); } this.ereignis("zieh", this, [e.clientX, e.clientY, BUCHSTABEN[z.k]]); } }
  legeAb(e) {
    const z = this.zieh, S = this.RS; this.zieh = null; this.PU.heben = -1; S.ziel = S.weg = -1; this.ereignis("zieh", this, null); if (!z || !this.spiel) { S.farben(); return; } const da = z.von >= 0 && S.wer[z.von] === z.k; if (z.von >= 0 && !da) { S.farben(); return; }
    if (!z.weit) { if (da) S.zurueck(z.von); else if (S.ort[z.k] < 0) S.tippe(z.k); return; } let f = e && e.type !== "pointercancel" ? this.feld(e) : -1; if (!S.darf(f)) f = -1;
    if (da) { if (f === z.von) S.farben(); else if (f >= 0) S.bewege(z.von, f); else S.zurueck(z.von); } else if (S.ort[z.k] < 0) { if (f >= 0) S.lege(z.k, f, true); else { this.PU.ablegen(z.k); S.farben(); } }
  }

  // ---- Zeit weiterdrehen ----
  schritt(dt) {
    const vor = this.t; this.t += dt; const a = this.o.takt && this.o.takt(this.phase); if (a !== null && a !== undefined && a >= 0) { const d = a - this.t; this.t += Math.abs(d) > .3 ? d : d * .12; } this.uhr += Math.max(dt * .5, this.t - vor); const t = this.t;
    if (this.phase === "reise") { this.hausVideo(t); if (t > REISE_ENDE) this.zu("klingeln"); }
    else if (this.phase === "klingeln") { const n = Math.floor((t - .7) / 3.2); if (t > .7 && n !== this.kl) { this.kl = n; this.ereignis("klingel", this); } }
    else if (this.phase === "anruf") {
      this.RG.schritt(dt); const s = Math.floor(t), c = this.plan.anruf.clips.abheben; if (s !== this.sek) { this.sek = s; this.H.zustand("spricht", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`); }
      if (this.RG.gesagt.abheben && !this.kaputt && (this.RG.jetzt !== "abheben" || (this.RG.dauer && this.RG.t > c.kaputt))) { this.kaputt = true; this.ereignis("kaputt", this); }
      if (this.kaputt && !this.blickRunter && (this.RG.jetzt !== "abheben" || (this.RG.dauer && this.RG.t > c.gepaeck))) { this.blickRunter = true; this.ereignis("gepaeck", this); }
      if (this.tz >= 0) { this.tz += dt; if (!this.salat && this.tz > this.PU.dauer + .15) this.salat = u0(this.uhr); if (this.salat && !this.spiel && !this.RS.geloest && this.uhr - this.salat > .5) { this.spiel = this.RS.an = true; this.RS.farben(); this.RG.ruhe = 0; this.ereignis("spiel", this); } }
      this.GP.schritt(dt); const tz = this.blickRunter && !(this.tz > 1.0) ? 1 : 0; this.tief += (tz - this.tief) * (1 - Math.exp(-dt * (tz ? 3.0 : 2.7)));
      this.RS.schritt(dt); if (this.tz > 1.05 && !this.pultDa) { this.pultDa = true; this.ereignis("pult", this); } if (this.spiel && this.RG.ruhe > (this.AH.naechster() >= 0 ? 30 : 40)) this.tipp(false);
    }
    else if (this.phase === "geloest") { this.RG.schritt(dt); if (this.abriss) { this.abriss += dt; this.H.u.stoer.value = Math.max(0, 1 - this.abriss * 1.1); if (this.abriss > .62 && this.H.z !== "weg") { this.H.zustand("weg"); this.H.u.grau.value = 1; } if (this.abriss > 1.5) { this.mitHandy = true; this.zu("tunnel"); } } }
    else if (this.phase === "tunnel" && t > 6.6) this.zu("bruecke");
    else if (this.phase === "bruecke" && t > 12.4) this.zu("wischen");
    else if (this.phase === "wischen" && t > .8 && this.Z.frei() > .5) this.zu("sehen");
    else if (this.phase === "sehen") { const b = this.vb.currentTime; if (b > FB.patsch && !this.patsch) { this.patsch = true; this.ereignis("patsch", this); } if (b > FB.da || t > FB.da + 5) this.zu("hand"); }
    else if (this.phase === "hand") { if ((this.vb.currentTime > FB.raus - .14 || this.vb.ended) && !this.vb.seeking) { const e = this.vb, zu = e.ended || e.paused; this.C.b.springe(FB.haelt); if (zu) e.addEventListener("seeked", () => e.play().catch(() => {}), { once: true }); } const f = this.finger, o = this.Z.gu.ort.value, nah = f && Math.hypot(f.x - o.x, f.y - o.y) < .20; if (nah && !this.fasst) { this.fasst = true; this.ereignis("fassen", this); } if (!nah && this.fasst) { this.fasst = false; this.ereignis("loslassen", this); } this.fuell = klemm(this.fuell + (nah ? dt / 1.15 : -dt / .5)); if (this.fuell >= 1) this.zu("raus"); }
    else if (this.phase === "raus") { const b = this.vb.currentTime - FB.raus, da = b > .02 && b < 5 && !this.vb.seeking; if (!this.gesagt && (da || t > 1.1)) { this.gesagt = true; this.ereignis("stimme", this, da ? b : 0); } if ((da && b > FB.weg && t > 1.2) || t > FB.weg + 1.8) this.zu("stadt"); }
    else if (this.phase === "stadt" && t > 3.4 && t < 4 && !this.vb.paused) this.vb.pause();
    else if (this.phase === "stadt" && t > DAUER_STADT) this.zu("ende");
  }
  // kaputte Anzeige: rattert und findet kein Ziel
  kaputtZeilen(u) { const n = Math.floor(u / .13); if (n !== this.kn) { this.kn = n; const Z = "ABCDEFGHIKLMNOPRSTUVWZ0123456789", r = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233 + n * 37.719) * 43758.5453; return x - Math.floor(x); }; this.kz ||= Array(20).fill(" "); for (let i = 0; i < 20; i++) if (r(i, 1) < .22) this.kz[i] = r(i, 2) < .55 ? " " : Z[Math.floor(r(i, 3) * Z.length)]; } return ["ZIEL", this.kz.slice(0, 10).join(""), `${this.werte.fern} KM`.padStart(10)]; }
  farbig() { const f = this.Z.anz.farbe; if (f.some(Boolean)) { f.fill(0); this.Z.anz.malen = true; } return true; }
  tafel(zeilen, wild = true) { const s = zeilen.join("|"); if (s === this.tafelStand) return; this.tafelStand = s; this.Z.anz.setze(zeilen, this.uhr, wild); }

  // ---- ein Bild ----
  zeichne() {
    const { Z, W, k } = this, p = this.phase, t = this.t, u = this.uhr, gu = Z.gu; R.zeit.value = u; const drin = p === "bahnhof" || p === "reise" || p === "klingeln" || p === "anruf" || p === "geloest"; this.welt(!drin); if (drin) return this.zeichneReise(p, t, u);
    const nachTunnel = p !== "tunnel", stadt = p === "stadt" ? t : p === "ende" ? DAUER_STADT + t : -1;
    // Züge
    const T1 = 11, T2 = 11.9, tb = p === "bruecke" ? t : 99, x1 = tb < T1 ? -176 * (1 - tb / T1) ** 2 : 0, v1 = tb < T1 ? 352 / T1 * (1 - tb / T1) : 0, x2 = tb < T2 ? 330 * (1 - tb / T2) ** 2.15 : 0;
    Z.ihr.position.x = p === "tunnel" ? -176 : x1; Z.sein.position.x = p === "tunnel" ? 900 : x2; const v = p === "tunnel" ? 32 : v1;
    W.schnee.fahrt.value.set(-v, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), DREH); W.schnee.menge.value = p === "tunnel" ? 0 : stadt > 3 ? 1 : .9;
    // Tunnel
    Z.tunnel.visible = p === "tunnel" || (p === "bruecke" && t < .8); const tx = p === "tunnel" ? t * 32 : 6.6 * 32 + (x1 + 176); Z.tu.x.value = tx; Z.tu.v.value = v; Z.tu.ende.value = 6.6 * 32 + 8;
    const q = ((tx % 15) + 15) % 15 - 7.5, lampe = Math.exp(-((q / 2.6) ** 2));
    // Licht von draußen im Abteil
    const a = Z.L.aussen.value, naehe = p === "bruecke" ? glatt(150, 12, x2) : p === "tunnel" ? 0 : 1, flack = p === "bruecke" ? .62 + .38 * Math.sin((x2 - x1) * 3.59) : 1;
    if (p === "tunnel") a.setRGB(1, .60, .34).multiplyScalar(.05 + .95 * lampe); else a.setRGB(1, .60, .36).multiplyScalar(.62 * naehe * flack);
    Z.L.ax.value = p === "tunnel" ? -q * .4 : 0; const hand = p === "hand" ? glatt(0, 1.4, t) : 0;
    const dimm = p === "wischen" || p === "sehen" ? .62 : p === "hand" || p === "raus" ? .5 : stadt >= 0 ? .5 : 1; this.lk = misch(this.lk ?? 1, dimm, window.TEST ? 1 : .03); Z.L.lk.value = this.lk * (p === "tunnel" && t > .2 && t < .55 ? .35 : 1); gu.lampe.value = this.lk;
    // Scheibe
    gu.nebel.value = p === "tunnel" ? 0 : p === "bruecke" ? glatt(2.0, 8.2, t) : 1; if (p === "sehen" || p === "hand" || p === "raus") gu.schmelz.value = p === "sehen" ? glatt(0, 1.8, t) : 1; else gu.schmelz.value = stadt >= 0 ? 1 : 0;
    gu.ring.value = hand; gu.fuell.value = stadt >= 0 || p === "raus" ? 0 : weich(this.fuell); gu.stoss.value = p === "raus" && t < 1.2 ? t / 1.2 : -1;
    if (p === "hand") gu.ring.value = hand; Z.vid.misch.value = p === "sehen" ? glatt(.25, .8, t) : p === "hand" || p === "raus" || stadt >= 0 ? 1 : 0; Z.vid.an.value = 1;
    // Bildausschnitt: beim Ausflippen und bei der Hand weiter weg, beim Sprechen näher
    { const A = AUSSCHNITT, q = this.vb.currentTime, m = (a, b, k) => a.map((x, i) => misch(x, b[i], k)), z = p === "sehen" ? m(m(A.profil, A.freude, weich(klemm(t / 2.2))), A.hand, weich(klemm((q - 6.6) / 1.1))) : p === "hand" ? A.hand : p === "raus" ? m(A.hand, A.raus, weich(klemm((t - .25) / 1.5))) : stadt >= 0 ? A.raus : A.profil; Z.vid.schnitt.value.set(z[0], z[1], z[2], 1); }
    // Tafel
    if (p === "tunnel") { if (t < .5 && !this.mitHandy) this.tafel(this.RS.zeilen()); else if (t < 3.4) this.tafel(["DATE-NIGHT", "    IN    ", " BUDAPEST "]); else if (this.farbig()) this.tafel(["BIS ZUM", "ZIEL", t < 4.7 ? `${this.werte.fern} KM`.padStart(10) : t < 5.2 ? "  9.106 KM" : t < 5.7 ? "  4.380 KM" : "  1.212 KM"], t < 4.7); }
    else if (p === "bruecke") this.tafel(["BIS ZUM", "ZIEL", t < 1 ? "    318 KM" : t < 2.2 ? "    104 KM" : t < 3.6 ? "     27 KM" : t < 5.2 ? "      6 KM" : t < 6.8 ? "      1 KM" : t < 8 ? "    400 M " : t < 9.4 ? "    120 M " : t < 11.4 ? "     15 M " : "      2 M "], false);
    else if (stadt >= 0 || p === "raus") this.tafel(["BIS ZUM", "ZIEL", "      0 KM"], false); else this.tafel(["BIS ZUM", "ZIEL", "      2 M "], false);
    const kl = Z.anz.tick(u); if (kl) this.ereignis("klack", this, kl);
    // Stadt
    const w = stadt < 6.1 ? 0 : 180 * Math.exp((stadt - 6.1) * .52), br = stadt < 3.4 ? 0 : 250 * klemm((stadt - 3.4) / 3.0) ** 1.25; R.welle.value = Math.min(w, 24000); R.bruecke.value = br; R.parl.value = glatt(9.0, 12.4, stadt) * .999 + (stadt > 12.4 ? .001 : 0); W.wahrzeichenAn(w);
    const g = glatt(400, 7000, w); R.dunst.value.setRGB(.030 + .150 * g, .018 + .050 * g, .052 + .080 * g);
    // Kamera
    const pos = new T.Vector3(), ziel = new T.Vector3(); let fov = 60, nah = .12; const ruckel = Math.min(1, v / 20);
    if (stadt < 0) {
      const l = p === "wischen" ? weich(klemm(t / 2.6)) : p === "sehen" || p === "hand" || p === "raus" ? 1 : 0, m = p === "sehen" ? weich(klemm(t / 2.4)) : p === "hand" || p === "raus" ? 1 : 0;
      const d = misch(misch(1.93, 1.37, l), 1.0, m), atem = Math.sin(u * .8) * .0035; fov = misch(misch(60, 58, l), 46, m);
      pos.set(Z.ihr.position.x + atem, FY + misch(misch(.13, -.02, l), .01, m) + atem * .6 + ruckel * (Math.sin(u * 23) * .0012 + Math.sin(u * 37.3) * .0010 + (Math.sin(u * 5.1) > .93 ? .0016 : 0)), WAND + d); ziel.set(Z.ihr.position.x, FY + misch(misch(.165, -.04, l), -.01, m), WAND);
      this.lokal(pos); this.lokal(ziel);
    } else [fov, nah] = this.fahrt(stadt, pos, ziel);
    if (p === "tunnel" && this.mitHandy) ziel.y += .150 * (1 - weich(klemm(t / 1.8)));
    k.position.copy(pos); k.up.set(0, 1, 0); k.lookAt(ziel); if (stadt < 0) k.rotateZ(ruckel * Math.sin(u * 3.1) * .0016); k.fov = fov; k.near = nah; k.far = 15000; k.updateProjectionMatrix(); k.updateMatrixWorld();
    Z.ab.visible = stadt < 0 || stadt < 2.9; Z.ihr.userData.innen.visible = !Z.ab.visible; Z.ihr.userData.dach.visible = stadt >= 2; Z.scheibe.visible = stadt < 0 || stadt < 2.3; if (p === "tunnel" && this.mitHandy && t < 3) this.H.lage(k, 1, glatt(1.3, 2.7, t), 0, u); else this.H.g.visible = false; this.AH.g.visible = false; W.szene.updateMatrixWorld();
    const f = this.B.film; f.zeit.value = u; f.weiss.value = p === "raus" ? Math.exp(-((t - .12) ** 2) / .012) * .10 : 0; f.dunkel.value = p === "tunnel" ? 1 - glatt(0, .9, t) : 0; f.vig.value = stadt > 4 ? .8 : 1;
    if (Z.scheibe.visible && gu.nebel.value > .01 && gu.schmelz.value < .999) Z.unscharf(W.szene, k);
    this.B.zeichne(W.szene);
  }
  // ---- Rückblick und Anruf: Kamera bleibt im Abteil ----
  zeichneReise(p, t, u) {
    const bhf = p === "bahnhof", { Z, k, RB } = this; if (bhf) p = "reise"; const rt = bhf ? 0 : p === "reise" ? t : REISE_ENDE + t; if (bhf) t = 0; const v = tempo(rt), gu = Z.gu; Z.ihr.position.x = 0; Z.tunnel.visible = false; Z.ab.visible = Z.scheibe.visible = true; Z.ihr.userData.innen.visible = Z.ihr.userData.dach.visible = false;
    if (p !== "reise") this.draussen ??= 0; const l = RB.bild(p === "reise" ? rt : REISE_ENDE + (this.uhr - (this.uhrEnde ??= this.uhr))); if (p === "reise") this.uhrEnde = null; Z.L.aussen.value.copy(l); Z.L.ax.value = 0; const dimm = p === "reise" ? misch(1, .60, glatt(.5, 4, t)) : .60; this.lk = dimm; Z.L.lk.value = dimm; gu.lampe.value = dimm * .8; gu.nebel.value = 0; gu.schmelz.value = 0; gu.ring.value = 0; gu.fuell.value = 0; gu.stoss.value = -1;
    if (p === "reise") { const [z, w] = RB.tafel(t, this.werte); this.tafel(z, w); } else if (p === "klingeln") { if (t > .8) this.tafel(["CLEM", "RUFT AN", ""]); } else if (this.salat) this.tafel(this.RS.zeilen(), false); else if (p === "anruf") { if (this.tz >= .3) this.tafel(["", "", ""], false); else if (this.kaputt) this.tafel(this.kaputtZeilen(u), false); else this.tafel(["CLEM", "", ""]); } const kl = Z.anz.tick(u); if (kl) this.ereignis("klack", this, kl);
    const atem = Math.sin(u * .8) * .0035, ru = Math.min(1, v * 1.3), wack = ru * (Math.sin(u * 23) * .0010 + Math.sin(u * 37.3) * .0009 + (Math.sin(u * 5.1) > .93 ? .0014 : 0)), pos = new T.Vector3(atem, FY + .13 + atem * .6 + wack, WAND + 1.93), ziel = new T.Vector3(0, FY + .165, WAND); let fov = 60;
    const nah = p === "klingeln" ? weich(klemm((t - .55) / 1.7)) : p === "anruf" ? (this.kk || 0) * (1 - weich(klemm(t / 1.5))) : 0, auf = p === "anruf" ? klemm((t - .05) / 1.35) : p === "geloest" ? 1 : 0, neig = p === "anruf" ? weich(klemm(t / 1.6)) : p === "geloest" ? 1 : 0; this.kamNah = nah; ziel.y += .150 * neig;
    const tf = p === "anruf" ? this.tief : 0; if (tf > .001) { const na = this.tz < 0 ? 0 : glatt(0, .62, this.tz); pos.lerp(new T.Vector3(misch(.012, .060, na), FY - misch(.14, .27, na) + wack, WAND + misch(1.98, 1.10, na)), tf); ziel.lerp(new T.Vector3(misch(.012, .055, na), FY - misch(.455, .520, na), WAND + .24), tf); fov = misch(fov, 46, tf); }
    if (nah > 0) { pos.lerp(new T.Vector3(.402, FY - .495 + wack, WAND + .72), nah); ziel.lerp(new T.Vector3(.352, FY - .580, WAND + .158), nah); fov = misch(60, 40, nah); } this.lokal(pos); this.lokal(ziel);
    k.position.copy(pos); k.up.set(0, 1, 0); k.lookAt(ziel); k.rotateZ(ru * Math.sin(u * 3.1) * .0014); k.fov = fov; k.near = .06; k.far = 400; k.updateProjectionMatrix(); k.updateMatrixWorld(); this.W.szene.updateMatrixWorld();
    this.TA.bild(p === "anruf" || p === "geloest" ? this.tz : -1, u, this.blickRunter && this.tief > .6); const H = this.H, kt = p === "klingeln" && t > .7 ? (t - .7) % 3.2 : 9, rap = kt < 1.05 ? 1 : 0; const du = Math.min(.05, Math.max(0, u - (this.ahu ?? u))); this.ahu = u; const pan = p === "anruf" && this.tz > 1.05; this.PU.schritt(du, p === "anruf" ? this.tz : -1, pan, k.aspect, (a, n) => this.ereignis("landet", this, n)); this.pl = klemm((this.pl || 0) + (pan ? du / 1.0 : -du / 1.1)); H.lage(k, auf, 0, rap, u, p === "anruf" ? this.tief : 0, weich(this.pl)); this.AH.schritt(du, u, !!this.salat && p === "anruf"); H.u.puls.value = Math.sin(u * 5) * .5 + .5; H.u.lampe.value = Math.exp(-(((((u * .31) % 1) - .5) * 7) ** 2)); if (p === "klingeln") { if (t > .7) H.zustand("klingelt"); H.u.an.value = glatt(.7, .9, t); H.u.vid.value = 0; H.schein.value = H.u.an.value; } else if (p !== "reise") { H.u.an.value = 1; H.u.vid.value = p === "anruf" ? glatt(.25, .8, t) : 1; if (!this.abriss) H.u.stoer.value = Math.max(this.RG.stoer, p === "anruf" && t < 1.4 ? 1 - glatt(.5, 1.4, t) : 0); } else { H.u.an.value = 0; H.schein.value = 0; }
    this.W.szene.updateMatrixWorld();
    const f = this.B.film; f.zeit.value = u; f.weiss.value = 0; f.dunkel.value = p === "reise" && !bhf && !this.vomBahnhof ? 1 - glatt(0, 1.2, t) : 0; f.vig.value = 1; this.B.zeichne(this.W.szene);
  }
  lokal(v) { return v.applyAxisAngle(new T.Vector3(0, 1, 0), DREH); }
  fahrt(t, pos, ziel) {
    const F = FAHRT, n = F.length, G = Math.PI / 180;
    if (!this.bahn) this.bahn = F.map(([, a, b, c]) => { const p = new T.Vector3(...b); if (a === "l") this.lokal(p); let g, h; if (c.length === 2) { g = c[0] * G - (a === "l" ? DREH : 0); h = c[1] * G; } else { const z = new T.Vector3(...c); if (a === "l") this.lokal(z); z.sub(p); g = Math.atan2(z.x, -z.z); h = Math.asin(z.y / z.length()); } return [p.x, p.y, p.z, g, h]; });
    // weiche Kurve durch alle Punkte, ohne Überschwingen
    const A = this.bahn; let i = 0; while (i < n - 2 && t >= F[i + 1][0]) i++; const h = F[i + 1][0] - F[i][0], s = klemm((t - F[i][0]) / h), s2 = s * s, s3 = s2 * s;
    const st = (j, e) => { if (j <= 0 || j >= n - 1) return 0; const h0 = F[j][0] - F[j - 1][0], h1 = F[j + 1][0] - F[j][0], a = (A[j][e] - A[j - 1][e]) / h0, b = (A[j + 1][e] - A[j][e]) / h1; return a * b <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b); };
    const w = [0, 1, 2, 3, 4].map((e) => (2 * s3 - 3 * s2 + 1) * A[i][e] + (s3 - 2 * s2 + s) * h * st(i, e) + (3 * s2 - 2 * s3) * A[i + 1][e] + (s3 - s2) * h * st(i + 1, e));
    pos.set(w[0], w[1], w[2]); if (t > 16) { const r = glatt(16, 27, t); pos.x += Math.sin(t * .11) * 7 * r; pos.y += Math.sin(t * .17) * 1.6 * r; }
    ziel.set(Math.sin(w[3]) * Math.cos(w[4]), Math.sin(w[4]), -Math.cos(w[3]) * Math.cos(w[4])).multiplyScalar(50).add(pos);
    return [misch(F[i][4], F[i + 1][4], glatt(0, 1, s)), t < 3.2 ? .12 : misch(.12, 3, glatt(3.2, 9, t))];
  }
}
