// ton.js: Geräusche und Musik (selbst erzeugt; Instrumente: VSCO 2 CE, CC0)
import { hole } from "./clip.js";
const ZUERST = ["reise", "klack", "klingel", "annehmen", "rollen"], DANACH = ["tasche", "falsch", "anruf", "warte", "rastet", "abriss", "fahrt", "stille", "wisch", "herz", "halten", "fenster", "musik", "loch", "ticket"];
export class Ton {
  constructor(basis = "") { this.b = basis; this.roh = {}; this.puffer = {}; this.laufend = new Set(); this.schl = {}; }
  hole(L, melde) { return Promise.all(L.map(async (n) => { try { this.roh[n] = await (await hole(this.b + "ton/" + n + ".mp3", melde && ((b) => melde(n, b)))).arrayBuffer(); if (this.c) await this.lies(n); } catch {} })); }
  vorladen(melde) { return this.hole(ZUERST, melde); }
  nachladen() { return this.hole(DANACH); }
  lies(n) { if (this.puffer[n]) return null; if (this.wird?.[n]) return this.wird[n]; if (!this.roh[n]) return null; const r = this.roh[n]; delete this.roh[n]; return (this.wird ||= {})[n] = new Promise((ok) => { this.c.decodeAudioData(r, (p) => { this.puffer[n] = p; ok(); }, () => ok()); }); }
  // aus einem Fingertipp heraus; „zuerst“ wird sofort entpackt, der Rest nebenbei
  async an(zuerst = ["reise", "klack"]) {
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {} this.c = new A(); this.aus = this.c.createGain(); this.aus.connect(this.c.destination); }
    this.c.resume?.().catch?.(() => {}); await Promise.all(zuerst.map((n) => this.lies(n))); (async () => { for (const n of Object.keys(this.roh)) await this.lies(n); })();
  }
  spiel(n, { laut = 1, rate = 1, ab = 0, in_ = 0, pan = 0, ein = 0, lang = 0 } = {}) {
    if (!this.c || !this.puffer[n]) return null; const s = this.c.createBufferSource(), g = this.c.createGain(), t = this.c.currentTime + in_; s.buffer = this.puffer[n]; s.playbackRate.value = rate; let z = g; if (pan && this.c.createStereoPanner) { const p = this.c.createStereoPanner(); p.pan.value = pan; g.connect(p); z = p; } s.connect(g); z.connect(this.aus);
    if (ein) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + ein); } else g.gain.value = laut; if (lang) s.start(t, Math.max(0, ab), lang); else s.start(t, Math.max(0, ab)); const h = { t0: t - ab, g, s, laut, stop: (f = .3) => { const j = this.c.currentTime; try { g.gain.cancelScheduledValues(j); g.gain.setValueAtTime(g.gain.value, j); g.gain.linearRampToValueAtTime(.0001, j + f); s.stop(j + f + .05); } catch {} this.laufend.delete(h); }, leiser: (l, f = .3) => { const j = this.c.currentTime; try { g.gain.cancelScheduledValues(j); g.gain.setValueAtTime(g.gain.value, j); g.gain.linearRampToValueAtTime(Math.max(.0001, l), j + f); } catch {} } }; this.laufend.add(h); s.onended = () => this.laufend.delete(h); return h;
  }
  zeit(h) { return h && this.c && this.c.state === "running" ? this.c.currentTime - h.t0 - Math.min(.08, this.c.outputLatency || this.c.baseLatency || 0) : null; }
  allesAus(f = .15) { clearTimeout(this.hz); clearTimeout(this.sl); this.hz = this.sl = 0; for (const k in this.schl) this.schleifeAus(k, f); for (const h of [...this.laufend]) h.stop(f); this.haupt = null; this.ruhe = null; }
  // nahtlose Schleife: jede Runde wird genau auf die Länge gesetzt
  schleife(n, laut, L = 9.6, ein = 1.5) { if (!this.c) return; this.schleifeAus(n, .3); const S = this.schl[n] = { laut, t: this.c.currentTime + .05, H: [], erst: true }; const weiter = () => { if (this.schl[n] !== S) return; while (S.t < this.c.currentTime + 2.5) { const h = this.spiel(n, { laut: S.laut, in_: Math.max(0, S.t - this.c.currentTime), ein: S.erst ? ein : 0 }); S.erst = false; if (h) S.H.push(h); if (S.H.length > 3) S.H.shift(); S.t += L; } S.u = setTimeout(weiter, 700); }; weiter(); }
  schleifeLaut(n, laut, f = .4) { const S = this.schl[n]; if (!S || S.laut === laut) return; S.laut = laut; S.H.forEach((h) => h.leiser(laut, f)); }
  schleifeAus(n, f = .6) { const S = this.schl[n]; if (!S) return; clearTimeout(S.u); delete this.schl[n]; S.H.forEach((h) => h.stop(f)); }
  schleifeStille(l = .9) { clearTimeout(this.sl); const n = () => { this.ruhe = this.spiel("stille", { laut: l, ein: 1.6, ab: .1 }); const h = this.ruhe; this.sl = setTimeout(() => { n(); h?.stop(1.6); }, 9800); }; n(); }
  herzschlag(tempo) { clearTimeout(this.hz); const n = () => { const f = tempo(); this.spiel("herz", { laut: .42 + .5 * f, rate: 1 + .08 * f }); this.hz = setTimeout(n, 1080 - 480 * f); }; this.hz = setTimeout(n, 500); }
  // Ereignisse aus dem Ablauf
  ereignis(was, F, n) {
    if (was === "reise") { this.allesAus(); this.haupt = this.spiel("reise", { laut: .95 }); }
    else if (was === "klingeln") this.schleife("rollen", .55, 9.6, 2.5);
    else if (was === "klingel") this.kg = this.spiel("klingel", { laut: .75, pan: .15 });
    else if (was === "anruf") { this.kg?.stop(.05); this.spiel("annehmen", { laut: .6 }); }
    else if (was === "spiel") this.schleife("warte", .30, 9.6, 2);
    else if (was === "sagt") { this.schleifeLaut("warte", n ? .10 : .30, .35); this.schleifeLaut("rollen", n ? .32 : .55, .35); }
    else if (was === "nimm") this.spiel("klack", { laut: .22, rate: 1.35 });
    else if (was === "kaputt") { this.kap = 1; }
    else if (was === "tasche") { this.kap = 0; this.spiel("tasche", { laut: .9 }); }
    else if (was === "falsch") this.spiel("falsch", { laut: .8 });
    else if (was === "landet") this.spiel("klack", { laut: .34, rate: .9 + Math.random() * .4, pan: (Math.random() - .5) * .6 });
    else if (was === "hinweis") this.spiel("ticket", { laut: .45, rate: 1.25 });
    else if (was === "fest") this.spiel("klack", { laut: .16, rate: .7 });
    else if (was === "rastet") { this.stufe = Math.min(12, (this.stufe || 0) + n); const T_ = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][this.stufe] - 12; this.spiel("rastet", { laut: .55, rate: 2 ** (T_ / 12), in_: .07 }); }
    else if (was === "geloest") this.schleifeAus("warte", 1.2);
    else if (was === "abriss") { this.schleifeLaut("rollen", .5, .2); this.spiel("abriss", { laut: .6 }); }
    else if (was === "tunnel") { this.allesAus(.5); this.stufe = 0; this.haupt = this.spiel("fahrt", { laut: .95 }); }
    else if (was === "wischen") { this.schleifeStille(); }
    else if (was === "wisch") { const j = performance.now(); if (j - (this.lw || 0) > 260) { this.lw = j; this.spiel("wisch", { laut: .55, rate: .82 + Math.random() * .4, pan: (Math.random() - .5) * .5 }); } }
    else if (was === "hand") this.herzschlag(() => F.fuell || 0);
    else if (was === "fassen") this.hh = this.spiel("halten", { laut: .8, ab: (F.fuell || 0) * 1.15 });
    else if (was === "loslassen") { this.hh?.stop(.22); this.hh = null; }
    else if (was === "raus") { clearTimeout(this.hz); clearTimeout(this.sl); this.hz = this.sl = 0; this.hh?.stop(.5); this.hh = null; this.spiel("herz", { laut: 1 }); this.haupt?.leiser(.35, .5); }
    else if (was === "patsch") this.spiel("herz", { laut: .8, rate: 1.7 });
    else if (was === "stimme") this.spiel("fenster", { laut: 1.7, ab: n || 0 });
    else if (was === "stadt") { clearTimeout(this.hz); clearTimeout(this.sl); this.ruhe?.stop(1.2); this.hh?.stop(.35); this.haupt?.stop(.2); this.haupt = this.spiel("musik", { laut: .95 }); }
    else if (was === "klack") { for (let i = 0; i < Math.min(3, n); i++) this.spiel("klack", { laut: .10 + Math.random() * .13, rate: .8 + Math.random() * .5, in_: Math.random() * .04, pan: (Math.random() - .5) * .7 }); }
  }
  takt(phase) { const a = this.zeit(this.haupt); if (a === null) return null; if (phase === "reise" || phase === "tunnel" || phase === "stadt") return a; if (phase === "bruecke") return a - 6.6; return null; }
}
