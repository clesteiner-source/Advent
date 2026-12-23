// clip.js: Videos als Textur, die nie schwarz sind. Bis ein Video wirklich läuft, steht dort ein Standbild.
import * as T from "./drei.js";

// ganze Datei laden und dabei melden, wie weit es ist
export async function hole(url, melde) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + " " + r.status); if (!melde || !r.body || !r.body.getReader) { const b = await r.blob(); melde?.(b.size); return b; }
  const l = r.body.getReader(), teile = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); n += value.length; melde(n); } return new Blob(teile, { type: r.headers.get("content-type") || "" });
}
export class Clip {
  constructor(basis, name, loop = true) {
    this.url = basis + "clips/" + name + ".mp4"; this.name = name; const e = this.e = document.createElement("video"); e.muted = true; e.defaultMuted = true; e.loop = loop; e.playsInline = true; e.setAttribute("muted", ""); e.setAttribute("playsinline", ""); e.setAttribute("webkit-playsinline", ""); e.preload = "auto"; e.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1"; document.body.append(e);
    const L = (t) => { t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return t; }, c = document.createElement("canvas"); c.width = c.height = 4; const st = L(new T.CanvasTexture(c)); this.v = L(new T.VideoTexture(e)); this.u = { value: st }; this.da = false; this.gesprungen = -1e9; this.verzug = .15;
    const i = new Image(); i.onload = () => { const f = L(new T.CanvasTexture(i)); if (!this.da) this.u.value = f; }; i.src = basis + "clips/" + name + ".jpg";
    // leere Mini-Datei: damit darf der Player nach dem ersten Fingertipp später alleine starten
    this.echt = false; e.src = basis + "clips/leer.mp4";
    // erst umschalten, wenn wirklich ein Bild da ist
    const fertig = () => { if (this.da || !this.echt || e.readyState < 2 || e.videoWidth === 0) return; this.da = true; this.v.needsUpdate = true; this.u.value = this.v; }; const warte = () => { if (this.da) return; if (e.requestVideoFrameCallback) e.requestVideoFrameCallback(() => fertig()); }; e.addEventListener("playing", warte); e.addEventListener("timeupdate", () => { if (e.currentTime > .02 && !e.seeking) fertig(); });
    e.addEventListener("error", () => { if (this.blob && e.src === this.blob) { this.blob = null; e.src = this.url; e.load(); } }); e.addEventListener("seeked", () => { if (this.start) this.verzug = Math.min(1, (performance.now() - this.start) / 1000); this.start = 0; });
  }
  direkt() { if (!this.echt) { this.echt = true; this.e.src = this.url; this.e.load(); } }
  // komplett in den Speicher, dann gibt es unterwegs kein Nachladen mehr
  async laden(melde) { try { const b = await hole(this.url, melde), u = URL.createObjectURL(b.type.startsWith("video") ? b : new Blob([b], { type: "video/mp4" })); if (!this.echt || this.e.paused) { this.blob = u; this.echt = true; this.e.src = u; this.e.load(); } this.voll = true; } catch (x) { console.warn("Clip", this.name, x); this.direkt(); } }
  springe(z) { this.gesprungen = this.start = performance.now(); try { this.e.currentTime = Math.max(0, z); } catch {} }
  // Bild an einer Uhr festhalten: sanft über das Tempo, nur im Notfall springen (und dann dem Video Zeit lassen)
  folge(z, ende) {
    this.direkt();
    const e = this.e, j = performance.now(); if (z >= ende) { if (!e.paused) e.pause(); return; } if (e.paused) { if (j - (this.versuch || -1e9) > 800) { this.versuch = j; if (Math.abs(e.currentTime - z) > .3) this.springe(z); e.play().catch(() => {}); } return; }
    if (e.seeking || e.readyState < 3) return; const d = z - e.currentTime; if (Math.abs(d) > 1 && j - this.gesprungen > 2600) { this.springe(z + this.verzug); return; } const r = Math.abs(d) < .06 ? 1 : Math.min(1.5, Math.max(.7, 1 + d * .7)); if (Math.abs(r - e.playbackRate) > .045) e.playbackRate = r;
  }
}
