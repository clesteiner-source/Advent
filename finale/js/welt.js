// welt.js: Budapest bei Nacht, aus echten Straßen (© OpenStreetMap) und selbst gebauten Wahrzeichen.
// Einheiten: Meter. x = Osten, z = Süden, y = Höhe über der Donau. Mitte = Mitte der Kettenbrücke.
import * as T from "./drei.js";

export const BODEN = 6;                              // Straßenhöhe am Ufer
export const DECK = 13.8;                            // Fahrbahn der Brücke
export const DREH = 15.7 * Math.PI / 180;            // Richtung der Brücke (Buda → Pest)
const zufall = (i, k = 12.9898) => { const s = Math.sin(i * k + 4.137) * 43758.5453; return s - Math.floor(s); };
const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- Gelände: die Hügel von Buda, grob nachgebaut ----------
function abstandStrecke(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
}
const HUEGEL = [[100, -1325, 132, 560], [-1180, 2214, 92, 950], [-953, -717, 38, 330], [-1894, -1933, 155, 560], [-5166, -661, 330, 2700], [-6340, 2125, 430, 2000], [-3400, 6227, 390, 1900], [-3300, 3300, 170, 1500], [-3100, 600, 120, 1100]];
export function hoehe(x, n) {
  let h = 56 * (1 - glatt(55, 215, abstandStrecke(x, n, -300, -470, -960, 740)));
  for (const [a, b, H, r] of HUEGEL) { const d = Math.hypot(x - a, n - b) / r; if (d < 1.6) h = Math.max(h, H * Math.exp(-d * d * 2.6) * (1 - glatt(1.2, 1.6, d))); }
  if (x < -1300) h += (-1300 - x) * .03;
  return h;
}

// ---------- gemeinsame Regler ----------
export const R = {
  zeit: { value: 0 }, welle: { value: 0 }, parl: { value: 0 }, bruecke: { value: 0 }, glanz: { value: 1 },
  px: { value: new T.Vector2(780, 1688) }, dpr: { value: 2 }, dunst: { value: new T.Color(.052, .030, .088) },
};
const KOPF = `precision highp float;float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}`;
const ADD = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
const WELLE = `uniform float welle;float an(float d){return ss(welle,welle-170.,d);}float front(float d){float q=(d-welle+70.)/95.;return exp(-q*q)*ss(0.,60.,welle);}`;

// ---------- Baukasten für Gebäude ----------
class Bau {
  constructor() { this.p = []; this.n = []; this.u = []; this.s = []; this.i = []; }
  // Viereck a,b (unten) c,d (oben), gegen den Uhrzeigersinn von außen gesehen
  viereck(a, b, c, d, stil, u0, v0, u1, v1, hell = 1, hoch = 30) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1; n = n.map((x) => x / l);
    const k = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { this.n.push(...n); this.s.push(stil, hell, hoch, 0); }
    this.u.push(u0, v0, u1, v0, u1, v1, u0, v1); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  dreieck(a, b, c, stil, hell = 1, hoch = 5) { this.viereck(a, b, c, c, stil, -1, 0, 1, 1, hell, hoch); }
  // Wand von (x0,z0) nach (x1,z1); achsen = Zahl der Fensterachsen (je 5 Einheiten im Muster)
  wand(x0, z0, x1, z1, y0, y1, stil, achsen, hell = 1, v0 = y0, hoch = 30) {
    this.viereck([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], stil, 0, v0, achsen * 5, v0 + (y1 - y0), hell, hoch);
  }
  kasten(x0, x1, z0, z1, y0, y1, stil, ax, az, hell = 1, dach = 4) {
    this.wand(x0, z1, x1, z1, y0, y1, stil, ax, hell); this.wand(x1, z0, x0, z0, y0, y1, stil, ax, hell);
    this.wand(x1, z1, x1, z0, y0, y1, stil, az, hell); this.wand(x0, z0, x0, z1, y0, y1, stil, az, hell);
    if (dach >= 0) this.viereck([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], dach, 0, 0, 5, 5, hell * .5);
  }
  // Walmdach
  walm(x0, x1, z0, z1, y0, y1, ex, ez, hell = 1) {
    const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y0, z0], d = [x0, y0, z0], A = [x0 + ex, y1, z1 - ez], B = [x1 - ex, y1, z1 - ez], C = [x1 - ex, y1, z0 + ez], D = [x0 + ex, y1, z0 + ez], h = y1 - y0;
    this.viereck(a, b, B, A, 4, 0, 0, x1 - x0, h, hell, h); this.viereck(b, c, C, B, 4, 0, 0, z1 - z0, h, hell, h); this.viereck(c, d, D, C, 4, 0, 0, x1 - x0, h, hell, h); this.viereck(d, a, A, D, 4, 0, 0, z1 - z0, h, hell, h); this.viereck(A, B, C, D, 4, 0, h, 5, h, hell * .6, h);
  }
  // Prisma bzw. Kegelstumpf mit m Seiten
  prisma(cx, cz, r0, r1, m, y0, y1, stil, hell = 1, dreh = 0, v0 = y0, hoch = 30, jeAchse = 1) {
    for (let k = 0; k < m; k++) {
      const a = dreh + k / m * 2 * Math.PI, b = dreh + (k + 1) / m * 2 * Math.PI, P = (w, r, y) => [cx + Math.sin(w) * r, y, cz + Math.cos(w) * r];
      this.viereck(P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1), stil, k * 5 * jeAchse, v0, (k + 1) * 5 * jeAchse, v0 + y1 - y0, hell, hoch);
    }
  }
  // gotische Fiale: schlanker Schaft mit Spitze
  fiale(x, z, r, y0, ym, y1, hell = 1) { this.prisma(x, z, r, r, 4, y0, ym, 10, hell, Math.PI / 4, 0, ym - y0); this.prisma(x, z, r * 1.25, .03, 4, ym, y1, 11, hell, Math.PI / 4, 0, y1 - ym); }
  geometrie(M) {
    const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    g.setAttribute("position", f(this.p, 3)); g.setAttribute("normal", f(this.n, 3)); g.setAttribute("uv", f(this.u, 2)); g.setAttribute("s", f(this.s, 4)); g.setIndex(this.i); if (M) g.applyMatrix4(M); return g;
  }
}

// ---------- das Parlament (Maße nach dem Original: 268 m lang, Kuppel 96 m) ----------
function parlament() {
  const b = new Bau();
  // Terrasse mit kleinen Bögen
  b.wand(-134, -9, 134, -9, 0, 5.2, 12, 78, 1.1); b.viereck([-134, 5.2, -9], [134, 5.2, -9], [134, 5.2, 0], [-134, 5.2, 0], 0, 0, 0, 5, 5, .8);
  b.wand(-134, 0, -134, -9, 0, 5.2, 12, 3, 1); b.wand(134, -9, 134, 0, 0, 5.2, 12, 3, 1);
  const giebel = (x, z, w, y, h, hell) => { b.dreieck([x - w / 2, y, z], [x + w / 2, y, z], [x, y + h, z], 13, hell); };
  for (const s of [-1, 1]) {
    // lange Flügel
    const x0 = s < 0 ? -103 : 27.9, x1 = s < 0 ? -27.9 : 103;
    b.wand(x0, 0, x1, 0, 5, 27.6, 1, 15, 1); b.viereck([x0, 27.6, 0], [x1, 27.6, 0], [x1, 33, 9], [x0, 33, 9], 4, 0, 0, 75, 10, .55, 10); b.viereck([x0, 33, 9], [x1, 33, 9], [x1, 27, 22], [x0, 27, 22], 4, 0, 0, 75, 10, .2, 10);
    for (let k = 0; k < 15; k++) { const x = x0 + (k + .5) * (x1 - x0) / 15; giebel(x, -.05, 4, 27.6, k % 4 === 2 ? 5.6 : 4.1, 1.15); b.fiale(x0 + k * (x1 - x0) / 15, -.3, .22, 26, 29, 32.4, 1.2); }
    // Zwillingstürme neben der Kuppel
    const tx = s * 22.6;
    b.kasten(tx - 5.3, tx + 5.3, -3, 7.6, 0, 43.4, 3, 1, 1, 1.12, 0);
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.fiale(tx + a * 4.9, 2.3 + c * 4.9, .55, 40, 46.5, 53.5, 1.15);
    b.prisma(tx, 2.3, 4.1, 3.9, 8, 43.4, 58.5, 3, 1.15, Math.PI / 8, 32, 40); for (let k = 0; k < 8; k++) { const w = k / 8 * 6.283 + .39; b.fiale(tx + Math.sin(w) * 3.9, 2.3 + Math.cos(w) * 3.9, .22, 55, 59, 63.5, 1.15); }
    b.prisma(tx, 2.3, 3, .05, 8, 58.5, 76, 11, 1.05, Math.PI / 8, 0, 17.5);
    // Sitzungssäle mit steilem Dach und vier Türmen
    const sx = s * 58.7;
    b.kasten(sx - 12.5, sx + 12.5, 24, 60, 24, 42, 14, 5, 7, .95, 0); b.walm(sx - 11, sx + 11, 26, 58, 42, 50.5, 5.5, 5.5, .9);
    for (const [a, c] of [[-1, 24], [1, 24], [1, 60], [-1, 60]]) { b.kasten(sx + a * 12.4 - 2.4, sx + a * 12.4 + 2.4, c - 2.4, c + 2.4, 24, 46.8, 3, 1, 1, 1.02, 0); b.prisma(sx + a * 12.4, c, 1.9, 1.7, 8, 46.8, 52, 10, 1, .39, 0, 5); b.prisma(sx + a * 12.4, c, 2, .05, 8, 52, 64.3, 11, .95, .39, 0, 12.3); for (let k = 0; k < 4; k++) { const w = k / 4 * 6.283 + .785; b.fiale(sx + a * 12.4 + Math.sin(w) * 3, c + Math.cos(w) * 3, .3, 44, 48, 52, 1); } }
    for (let k = 0; k < 5; k++) giebel(sx - 10 + k * 5, 23.9, 3.4, 42, 3, 1);
    // Eckpavillons
    const p0 = s < 0 ? -134 : 103, p1 = s < 0 ? -103 : 134;
    b.kasten(p0, p1, -2, 28, 5, 30.4, 2, 6, 6, 1.02, 0); b.walm(p0 + .8, p1 - .8, -1.2, 27, 30.4, 40, 4.6, 4.6, .8);
    for (const x of [p0 + 2.2, p1 - 2.2]) for (const z of [-1.6, 26.6]) { b.prisma(x, z, 1.9, 1.7, 8, 24, 38.6, 10, 1.05, .39, 0, 14); b.prisma(x, z, 2.1, .05, 8, 38.6, 47, 11, 1, .39, 0, 8); }
    for (const x of [p0 + 5.2, p1 - 5.2]) giebel(x, -2.1, 5.6, 30.4, 5.6, 1.15); for (let k = 0; k < 4; k++) giebel(p0 + 10.5 + k * 3.4, -2.1, 2.8, 30.4, 2.7, 1);
    b.fiale(s * 86, 13, .8, 27, 33, 41, .9);
    // Seitenwände
    if (s < 0) b.wand(-131, 28, -131, 112, 5, 27.6, 2, 16, .82); else b.wand(131, 112, 131, 28, 5, 27.6, 2, 16, .82);
  }
  // Mittelbau
  b.wand(-17.4, -1.6, 17.4, -1.6, 5, 31, 2, 7, 1.12); b.viereck([-17.4, 31, -1.6], [17.4, 31, -1.6], [17.4, 34, 14], [-17.4, 34, 14], 4, 0, 0, 35, 15, .6, 15);
  for (let k = 0; k < 7; k++) { giebel(-14.9 + k * 4.97, -1.7, 4, 31, 5.6, 1.2); b.fiale(-17.4 + k * 4.97, -1.7, .3, 30, 33.5, 38, 1.2); }
  // Tambour, Strebepfeiler, Kuppel, Laterne
  const Z = 40;
  b.prisma(0, Z, 17.6, 17, 16, 24, 40.5, 8, 1, Math.PI / 16, 24, 40); b.prisma(0, Z, 17, 13.4, 16, 40.5, 42, 4, .8, Math.PI / 16, 0, 3);
  b.prisma(0, Z, 13.3, 13, 16, 42, 56, 8, 1.2, Math.PI / 16, 40, 40);
  for (let k = 0; k < 16; k++) { const w = (k + .5) / 16 * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w); b.fiale(s * 17.2, Z + c * 17.2, .75, 36, 46, 55, 1.1); b.fiale(s * 13.3, Z + c * 13.3, .5, 50, 57.5, 62.5, 1.15); }
  const prof = []; for (let k = 0; k <= 8; k++) { const t = k / 8; prof.push([12.2 * Math.cos(t * 1.36) ** .82 * (1 - .02 * t), 56.4 + 15.6 * Math.sin(t * Math.PI / 2)]); }
  for (let k = 0; k < 8; k++) b.prisma(0, Z, prof[k][0], prof[k + 1][0], 32, prof[k][1], prof[k + 1][1], 6, 1, 0, prof[k][1] - 56.4, 16, .5);
  b.prisma(0, Z, 3.7, 3.4, 16, 71.4, 73.6, 10, 1.2, 0, 0, 3); for (let k = 0; k < 16; k++) { const w = k / 16 * 6.283; b.fiale(Math.sin(w) * 5.2, Z + Math.cos(w) * 5.2, .16, 69, 71.5, 74.4, 1.2); }
  b.prisma(0, Z, 2.5, 2.1, 8, 73.6, 81.5, 3, 1.2, .39, 33, 20); b.prisma(0, Z, 2.4, .05, 8, 81.5, 95.8, 11, 1.1, .39, 0, 14);
  // Baumasse dahinter
  b.kasten(-103, 103, 22, 100, 5, 27, 0, 1, 1, .12, 4);
  const w = 83 * Math.PI / 180, n = [Math.cos(w), 0, -Math.sin(w)], q = [Math.sin(w), 0, Math.cos(w)];   // Längsachse nach Norden, Tiefe nach Osten
  const M = new T.Matrix4().set(n[0], 0, q[0], 128, 0, 1, 0, BODEN, n[2], 0, q[2], -899, 0, 0, 0, 1);
  return b.geometrie(M);
}

// ---------- weitere Wahrzeichen ----------
function wahrzeichen() {
  const teile = [];
  const setz = (b, x, n, y, dreh) => teile.push(b.geometrie(new T.Matrix4().makeRotationY(dreh).setPosition(x, y, -n)));
  { // Matthiaskirche + Fischerbastei
    const b = new Bau(); b.kasten(-8, 8, -26, 26, 0, 17, 2, 3, 10, .9, 0); b.walm(-8.6, 8.6, -26, 26, 17, 32, 8.4, 3, .8);
    b.kasten(-13, -5, 20, 28, 0, 40, 3, 1, 1, 1, 0); b.prisma(-9, 24, 4.2, 3.8, 8, 40, 53, 3, 1.05, .39, 30, 40); b.prisma(-9, 24, 4.2, .05, 8, 53, 79, 11, 1.05, .39, 0, 26); for (const [a, c] of [[-13, 20], [-5, 20], [-13, 28], [-5, 28]]) b.fiale(a, c, .7, 36, 43, 52, 1.1);
    setz(b, -698, 323, BODEN + 55, .55);
    const f = new Bau(); f.wand(-62, 0, 62, 0, 0, 12, 12, 26, 1.05); f.viereck([-62, 12, 0], [62, 12, 0], [62, 12, -7], [-62, 12, -7], 0, 0, 0, 5, 5, .5);
    for (const [x, r, h] of [[-62, 5, 17], [-40, 4, 15], [-18, 4, 15], [0, 7.5, 25], [18, 4, 15], [40, 4, 15], [62, 5, 17]]) { f.prisma(x, 0, r, r, 12, 0, h, 3, 1.12, 0, 0, 25, .5); f.prisma(x, 0, r * 1.18, .1, 12, h, h + r * 2.5, 11, 1.1, 0, 0, r * 2.5); }
    setz(f, -652, 352, BODEN + 47, 1.02);
  }
  { // Burgpalast
    const b = new Bau(); b.kasten(-150, 150, -11, 11, 0, 27, 2, 56, 4, .62, 0); b.walm(-150, 150, -11, 11, 27, 34, 6, 6, .4);
    b.kasten(-24, 24, -15, 17, 0, 34, 2, 9, 6, .8, 0); b.walm(-24, 24, -15, 17, 34, 40, 5, 5, .5); b.kasten(-118, -92, -13, 15, 0, 31, 2, 5, 5, .7, 4); b.kasten(92, 118, -13, 15, 0, 31, 2, 5, 5, .7, 4);
    b.prisma(0, 1, 10.5, 10, 16, 36, 47, 8, 1, 0, 40, 40); for (let k = 0; k < 6; k++) { const t = k / 6, u = (k + 1) / 6; b.prisma(0, 1, 10.4 * Math.cos(t * 1.38), 10.4 * Math.cos(u * 1.38), 24, 47 + 11 * Math.sin(t * 1.5), 47 + 11 * Math.sin(u * 1.5), 6, .8, 0, 0, 16, .5); } b.prisma(0, 1, 1.8, 1.6, 8, 57, 62, 10, 1); b.prisma(0, 1, 1.9, .05, 8, 62, 67, 11, 1, 0, 0, 5);
    b.wand(-160, 34, 160, 34, -22, -2, 0, 30, .3);
    setz(b, -262, -318, BODEN + 50, 1.42);
  }
  { // St.-Stephans-Basilika
    const b = new Bau(); b.kasten(-27, 27, -40, 40, 0, 27, 2, 9, 14, .8, 0); b.walm(-27, 27, -40, 40, 27, 33, 9, 6, .4);
    for (const x of [-20, 20]) { b.kasten(x - 6, x + 6, 32, 44, 0, 52, 3, 1, 1, .95, 0); b.prisma(x, 38, 5, 4.6, 8, 52, 64, 3, 1, .39, 30, 40); b.prisma(x, 38, 5, .4, 12, 64, 74, 11, .9, 0, 0, 10); }
    b.prisma(0, 0, 12.5, 12, 16, 33, 58, 8, 1, 0, 36, 40); for (let k = 0; k < 7; k++) { const t = k / 7, u = (k + 1) / 7; b.prisma(0, 0, 12 * Math.cos(t * 1.38), 12 * Math.cos(u * 1.38), 24, 58 + 16 * Math.sin(t * 1.5), 58 + 16 * Math.sin(u * 1.5), 6, .85, 0, 0, 16, .5); } b.prisma(0, 0, 2.6, 2.3, 8, 73, 84, 3, 1.1); b.prisma(0, 0, 2.6, .05, 8, 84, 96, 11, 1.1, 0, 0, 12);
    setz(b, 776, 201, BODEN, -1.3);
  }
  { // St. Anna (zwei Türme) und die Kirche am Szilágyi-Platz, beide am Budaer Ufer
    const b = new Bau(); b.kasten(-10, 10, -26, 14, 0, 18, 2, 4, 8, .8, 0); b.walm(-10, 10, -26, 14, 18, 26, 9, 5, .5); for (const x of [-7.5, 7.5]) { b.kasten(x - 3.2, x + 3.2, 13, 19.5, 0, 33, 3, 1, 1, 1, 0); b.prisma(x, 16.2, 3.6, 1.4, 8, 33, 39, 6, 1, .39, 0, 8); b.prisma(x, 16.2, 1.5, .05, 8, 39, 51, 11, 1, .39, 0, 12); } setz(b, -367, 798, BODEN, 1.35);
    const c = new Bau(); c.kasten(-9, 9, -14, 14, 0, 14, 2, 4, 6, .85, 0); c.walm(-9.5, 9.5, -14, 14, 14, 30, 9, 9, .7); c.kasten(6, 12, 8, 14, 0, 36, 3, 1, 1, 1, 0); c.prisma(9, 11, 3.6, .05, 8, 36, 62, 11, 1, .39, 0, 26); for (const [a, d] of [[6, 8], [12, 8], [6, 14], [12, 14]]) c.fiale(a, d, .5, 33, 38, 44, 1); setz(c, -300, 505, BODEN, 1.4);
  }
  return teile;
}

const STEIN_V = `attribute vec4 s;varying vec2 u;varying vec4 q;varying vec3 n,w;varying float z;uniform float spiegel;
void main(){u=uv;q=s;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);if(spiegel>.5)p.y=-p.y;w=p.xyz;vec4 m=viewMatrix*p;z=-m.z;gl_Position=projectionMatrix*m;}`;
const STEIN_F = KOPF + `varying vec2 u;varying vec4 q;varying vec3 n,w;varying float z;uniform float zeit,an_,spiegel,glanz;uniform vec3 dunst;uniform vec2 hoehen;
float H(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float bogen(vec2 p,float b,float h,float sp){float R=b*(1.+sp),y=h-sqrt(max(R*R-(R-b)*(R-b),.001));float d=p.y<y?b-abs(p.x):R-length(vec2(abs(p.x)+R-b,p.y-y));return min(d,p.y);}
void main(){
 vec3 gold=vec3(1.,.60,.27),licht=vec3(1.,.84,.58),dach=vec3(.36,.11,.075);
 float st=floor(q.x+.5),v=u.y,aa=max(fwidth(u.x),fwidth(u.y))*.8+.0001;
 float kx=mod(u.x,5.)-2.5;
 #define L(d,b) (ss((b)+aa,(b)-aa,abs(d))*min(1.,(b)*2.2/aa))
 #define M(d) ss(-aa,aa,d)
 float flut=mix(1.18,.62,clamp(v/max(q.z,1.),0.,1.));
 float seite=.60+.40*max(dot(n,normalize(vec3(-.72,.1,.55))),0.)+.12*n.x*n.x;
 vec3 c=gold*flut*seite*.60;float dunkel=0.,hell=0.;
 if(st==1.){ // lange Flügel
  float b=bogen(vec2(kx,v-6.),2.02,11.,.12);float g=exp(-pow(length(vec2(kx,(v-7.4)*.75))/2.7,2.));c=mix(c,gold*(.36+.80*g)+licht*g*.18,M(b));hell+=L(b,.16)*.7;
  float k3=mod(u.x,5./3.)-5./6.;dunkel+=M(bogen(vec2(k3,v-19.3),.50,4.3,.7))*.9;
  hell+=L(v-18.3,.2)+L(v-24.8,.22)*.8+L(v-27.2,.32)+L(v-5.4,.25);hell+=L(abs(kx)-2.5,.24)*.65*step(5.5,v);
 }else if(st==2.||st==14.){ // Fensterreihen
  float o=0.;o+=M(bogen(vec2(kx,v-21.8),.92,5.2,.35));vec2 p=vec2(abs(kx)-.78,0.);
  o+=M(min(.52-abs(p.x),min(v-15.9,18.3-v)));o+=M(min(.52-abs(p.x),min(v-9.9,13.1-v)));o+=M(bogen(vec2(kx,v-34.),.85,4.6,.5))*step(31.,v);
  dunkel+=o*.86;hell+=L(bogen(vec2(kx,v-21.4),1.25,6.1,.35),.13)*.8;
  float g=exp(-pow(length(vec2(kx,(v-7.)*.8))/2.3,2.));hell+=g*.34;
  hell+=L(v-8.2,.2)+L(v-14.4,.18)*.7+L(v-20.,.22)+L(v-29.,.24)*.8+L(v-30.7,.3)+L(v-41.6,.3);hell+=L(abs(kx)-2.5,.2)*.5;
 }else if(st==3.){ // Türme
  float o=0.;float y=mod(v-1.,11.);o+=M(bogen(vec2(abs(kx)-.72,y-2.),.46,7.4,.7))*.9;dunkel+=o*.8;hell+=L(bogen(vec2(kx,y-1.4),1.7,8.8,.6),.14)*.7;hell+=L(y-.4,.26)+L(y-10.7,.2)*.8;hell+=ss(1.6,2.45,abs(kx))*.55;
 }else if(st==4.){ // Dach
  c=dach*(.30+1.05*exp(-v/max(q.z,1.)*2.4))*seite;hell+=L(v-q.z,.22)*.5+L(v-.15,.25)*.7;c*=.9+.1*sin(u.x*4.);
 }else if(st==6.){ // Kuppelschale mit Rippen
  float r=abs(mod(u.x,5.)-2.5);c=dach*(.38+1.3*exp(-v/6.))*(.55+.6*seite);hell+=L(r-2.5,.34)*.75;hell+=L(v-.4,.3)*.8;
 }else if(st==8.){ // Tambour
  float a=bogen(vec2(kx,v-(v>40.?42.6:27.)),1.25,v>40.?10.6:11.5,.5);c=mix(c,licht*.95,M(a)*.55);dunkel+=M(bogen(vec2(abs(kx)-.55,v-(v>40.?43.4:28.)),.36,v>40.?8.4:9.,.6))*.5;hell+=L(a,.16)*.8+ss(1.9,2.5,abs(kx))*.7+L(v-54.6,.4)*.9+L(v-39.6,.4);
 }else if(st==10.){hell+=.42+.4*ss(1.4,2.4,abs(kx));}
 else if(st==11.){ // Turmspitzen: Krabben an den Kanten
  c*=.85;float f=clamp(v/max(q.z,.1),0.,1.);hell+=ss(1.5,2.4,abs(kx))*.5+.35*step(.55,fract(v*.9))*(1.-f)+ss(.86,1.,f)*.9;
 }else if(st==12.){ // kleine Arkaden mit Lampen
  float b=bogen(vec2(kx,(v-.3)*1.28),1.75,5.2,.0);float g=exp(-pow(length(vec2(kx*.8,(4.6-v)*.9))/1.7,2.));c=mix(c*.8,gold*(.16+.66*g)+licht*g*.18,M(b));hell+=L(v-5.,.25)*.7;
 }else if(st==13.){float r=1.-abs(u.x)-v;c*=1.1;hell+=ss(.22,.0,r)*.8;dunkel+=ss(.16,.10,length(vec2(u.x,(v-.34)*.9)))*.7;}
 c=mix(c,vec3(.10,.038,.02),clamp(dunkel,0.,1.));c+=licht*clamp(hell,0.,1.4)*.50*seite;
 c*=q.y;
 float hoch=clamp((w.y*(spiegel>.5?-1.:1.)-hoehen.x)/hoehen.y,0.,1.),anm=ss(0.,.18,an_*1.22-hoch*.98);
 float kante=exp(-pow((an_*1.22-hoch*.98-.09)*15.,2.))*step(.002,an_)*step(an_,.995);
 if(spiegel>.5){ // im Wasser: verwischte Lichtsäulen
  float t=-w.y;float s1=N(vec2(w.z*.085+w.x*.085,t*.012-zeit*.05)),s2=N(vec2(w.x*.03+w.z*.03,t*.42+zeit*.9)),s3=N(vec2(w.z*.22,t*1.15-zeit*1.4));
  c=gold*(.42+.75*s1)*mix(.55,1.25,s2*s3*1.6)*exp(-t*.020)*q.y*.62;
 }
 vec3 nacht=vec3(.020,.013,.040)*(.5+.6*seite);
 vec3 o=nacht+c*anm*1.02*glanz+vec3(1.,.72,.95)*kante*(.10+.34*clamp(hell,0.,1.));
 o=mix(o,dunst,1.-exp(-z*z*.000000012-z*.00002));gl_FragColor=vec4(o,1.);}`;

export function bauWelt(daten) {
  const { stadt, haeuser, fluss } = daten;
  const S = new T.Scene(); S.background = null;
  const U = (x) => ({ zeit: R.zeit, welle: R.welle, dunst: R.dunst, px: R.px, dpr: R.dpr, glanz: R.glanz, ...x });

  // ---- Himmel ----
  const himmel = new T.Mesh(new T.SphereGeometry(11000, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U(), vertexShader: `varying vec3 r;void main(){r=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: KOPF + `varying vec3 r;uniform float zeit,welle;uniform vec3 dunst;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(r);float h=max(d.y,0.),g=ss(300.,6500.,welle);vec3 c=mix(dunst,vec3(.010,.007,.026),pow(ss(0.,.40,h),.55));if(d.y<0.){gl_FragColor=vec4(mix(dunst*.95,vec3(.016,.009,.030),pow(ss(0.,.62,-d.y),.7)),1.);return;}
    vec2 p=d.xz/(h+.10)*1.15+zeit*.006;float w=N(p)*.55+N(p*2.1+7.)*.3+N(p*4.3+3.)*.15;w=ss(.42,.85,w)*ss(.0,.10,h);
    c+=mix(vec3(.024,.016,.052),vec3(.150,.066,.130),g*exp(-h*2.6))*w;
    vec2 s=vec2(atan(d.x,d.z)*150.,d.y*230.),i=floor(s);float k=H(i);vec2 o=vec2(H(i+3.),H(i+9.));float t=ss(.13,.0,length(fract(s)-.2-.6*o))*step(.955,k)*(.45+.55*sin(zeit*1.3+k*90.));c+=vec3(.85,.82,1.)*t*(1.-w)*ss(.07,.3,h)*(1.-.55*g);
    gl_FragColor=vec4(c,1.);}` }));
  himmel.frustumCulled = false; himmel.renderOrder = -10; S.add(himmel);

  // ---- Land (mit Aussparung für die Donau), Glühen der Straßen als weiche Karte ----
  const G = 256, GR = 4200, gl = new Float32Array(G * G);
  const n = stadt.byteLength / 9 | 0, sp = new Int16Array(stadt, 0, n * 4), sw = new Uint8Array(stadt, n * 8, n);
  for (let i = 0; i < n; i++) {
    const x1 = sp[i * 4] / 3, y1 = sp[i * 4 + 1] / 3, x2 = sp[i * 4 + 2] / 3, y2 = sp[i * 4 + 3] / 3, l = Math.hypot(x2 - x1, y2 - y1), w = .25 + (sw[i] & 127) / 127, m = Math.max(1, Math.ceil(l / 16)); if (sw[i] & 128) continue;
    for (let k = 0; k < m; k++) { const f = (k + .5) / m, a = Math.round((x1 + (x2 - x1) * f + GR) / (2 * GR) * G - .5), b = Math.round((y1 + (y2 - y1) * f + GR) / (2 * GR) * G - .5); if (a > 1 && b > 1 && a < G - 2 && b < G - 2) gl[b * G + a] += w * l / m / 16; }
  }
  for (let d = 0; d < 3; d++) { const t = new Float32Array(gl); for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const i = y * G + x; gl[i] = (t[i] * 2 + t[i - 1] + t[i + 1] + t[i - G] + t[i + G]) / 6; } }
  const gd = new Uint8Array(G * G); for (let i = 0; i < G * G; i++) gd[i] = Math.min(255, gl[i] * 46);
  const gtex = new T.DataTexture(gd, G, G, T.RedFormat, T.UnsignedByteType); gtex.minFilter = gtex.magFilter = T.LinearFilter; gtex.needsUpdate = true;
  const landMat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U({ karte: { value: gtex } }), vertexShader: `varying vec3 w;varying float z;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 m=viewMatrix*vec4(w,1.);z=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: KOPF + `varying vec3 w;varying float z;uniform sampler2D karte;uniform vec3 dunst;` + WELLE + `void main(){float d=length(w.xz);vec2 k=vec2(w.x,-w.z)/${(2 * GR).toFixed(1)}+.5;float g=texture2D(karte,k).r*step(abs(k.x-.5),.49)*step(abs(k.y-.5),.49);vec3 c=vec3(.013,.009,.027)+vec3(.95,.45,.26)*g*.30*an(d)+vec3(.75,.42,1.)*front(d)*.05;gl_FragColor=vec4(mix(c,dunst,1.-exp(-z*z*.0000000245-z*.00003)),1.);}` });
  const form = (p) => p.map(([x, y]) => new T.Vector2(x, y));
  const Q = 11500, aussen = new T.Shape([new T.Vector2(-Q, -Q), new T.Vector2(Q, -Q), new T.Vector2(Q, Q), new T.Vector2(-Q, Q)]), umriss = fluss.find((f) => !f.loch).p, insel = fluss.find((f) => f.loch).p;
  // Donau an beiden Enden bis zum Horizont verlängern
  aussen.holes.push(new T.Path(form(umriss)));
  const flach = (sh, y) => { const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
  for (const sh of [aussen, new T.Shape(form(insel))]) { const m = new T.Mesh(flach(sh, BODEN - .4), landMat); m.frustumCulled = false; S.add(m); }
  // Kaimauern
  { const b = new Bau(); for (const p of [umriss, insel]) for (let i = 0, u = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (Math.abs(a[1]) < 4700) b.viereck([a[0], -1, -a[1]], [c[0], -1, -c[1]], [c[0], BODEN - .4, -c[1]], [a[0], BODEN - .4, -a[1]], 0, u, -1, u + l, BODEN - .4, 1); u += l; }
    S.add(new T.Mesh(b.geometrie(), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U(), vertexShader: `varying vec2 u;varying vec3 w;varying float z;void main(){u=uv;w=position;vec4 m=viewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}`, fragmentShader: KOPF + `varying vec2 u;varying vec3 w;varying float z;uniform vec3 dunst;` + WELLE + `void main(){float x=mod(u.x,26.)-13.,g=exp(-pow(x/7.,2.))*(.25+.75*ss(-1.,5.5,u.y));float d=length(w.xz);vec3 c=vec3(.016,.011,.03)+vec3(1.,.55,.28)*(g*.42+ss(5.1,5.5,u.y)*.35)*an(d);gl_FragColor=vec4(mix(c,dunst,1.-exp(-z*.00012)),1.);}` }))); }
  // Hügel
  { const x0 = -8200, x1 = 760, y0 = -2700, y1 = 8200, nx = 128, ny = 150, p = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const fx = 1 - (1 - i / nx) ** 1.7, x = x0 + (x1 - x0) * fx, y = y0 + (y1 - y0) * (j / ny), h = hoehe(x, y); p.push(x, h > 1.5 ? BODEN - 1 + h : -3, -y); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; if (Math.max(p[a * 3 + 1], p[(a + 1) * 3 + 1], p[(a + nx + 1) * 3 + 1], p[(a + nx + 2) * 3 + 1]) < 0) continue; ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); const m = new T.Mesh(g, landMat); m.frustumCulled = false; S.add(m); }

  // ---- Wasser ----
  const wasser = new T.Mesh(new T.PlaneGeometry(24000, 24000), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U(), vertexShader: `varying vec3 w;varying float z;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 m=viewMatrix*vec4(w,1.);z=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: KOPF + `varying vec3 w;varying float z;uniform float zeit;uniform vec3 dunst;` + WELLE + `float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 v=normalize(cameraPosition-w);vec2 q=w.xz;float na=exp(-z*.0042),a=N(vec2(q.x*.11,q.y*.40)+vec2(zeit*.12,zeit*.65)),b=N(vec2(q.x*.35,q.y*1.25)+vec2(-zeit*.3,zeit*1.4));
    vec3 nn=normalize(vec3((a-.5)*.10*na+(N(q*.021+zeit*.03)-.5)*.035,1.,(b-.5)*.22*na+(a-.5)*.13*na));vec3 d=reflect(-v,nn);float h=max(d.y,.004),fr=.04+.96*pow(1.-max(dot(v,nn),0.),4.2),e=an(length(q)*.8),g=ss(300.,6500.,welle);
    vec2 p=d.xz/(h+.10)*1.15+zeit*.006;float wo=N(p)*.55+N(p*2.1+7.)*.3+N(p*4.3+3.)*.15;wo=ss(.42,.85,wo)*ss(.0,.10,h);
    vec3 hi=mix(dunst,vec3(.010,.007,.026),pow(ss(0.,.40,h),.55))+mix(vec3(.024,.016,.052),vec3(.150,.066,.130),g*exp(-h*2.6))*wo;
    vec3 c=vec3(.006,.004,.015)+hi*(fr*.9+.16)+vec3(.55,.30,.36)*ss(.72,1.,a*.5+b*.62)*na*(.03+.10*e);float al=mix(.40,.82,ss(150.,3200.,z));gl_FragColor=vec4(mix(c,dunst,1.-exp(-z*z*.000000030-z*.00003)),al);}` }));
  wasser.rotation.x = -Math.PI / 2; wasser.position.y = 0; wasser.renderOrder = 2; S.add(wasser);

  // ---- Häuser ----
  const hn = haeuser.byteLength / 10 | 0, hp = new Int16Array(haeuser, 0, hn * 3), hg = new Uint8Array(haeuser, hn * 6, hn * 3), hs = new Uint8Array(haeuser, hn * 9, hn);
  { const a = new Float32Array(hn * 4), b = new Float32Array(hn * 4); for (let i = 0; i < hn; i++) { const x = hp[i * 3] / 3, y = hp[i * 3 + 1] / 3; a.set([x, BODEN - 1 + hoehe(x, y), -y, hp[i * 3 + 2] / 10000], i * 4); b.set([hg[i * 3] / 4, hg[i * 3 + 2] / 8 + 1, hg[i * 3 + 1] / 4, hs[i] / 255], i * 4); }
    const box = new T.BoxGeometry(1, 1, 1); box.translate(0, .5, 0); const g = new T.InstancedBufferGeometry(); g.setAttribute("position", box.attributes.position); g.setAttribute("normal", box.attributes.normal); g.setIndex(box.index); g.instanceCount = hn; g.setAttribute("a", new T.InstancedBufferAttribute(a, 4)); g.setAttribute("b", new T.InstancedBufferAttribute(b, 4));
    const vs = `attribute vec4 a,b;varying vec2 u;varying vec3 n,w;varying float z,sd,hh;uniform float spiegel;void main(){vec3 p=position*b.xyz;float c=cos(a.w),s=sin(a.w);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+a.xyz;n=vec3(c*normal.x+s*normal.z,normal.y,-s*normal.x+c*normal.z);u=vec2(abs(normal.x)>.5?p.z+b.z*.5:p.x+b.x*.5,p.y);if(abs(normal.x)>.5)u.x+=40.;sd=b.w;hh=b.y;if(spiegel>.5)q.y=-q.y;w=q;vec4 m=viewMatrix*vec4(q,1.);z=-m.z;gl_Position=projectionMatrix*m;}`;
    const fs = KOPF + `varying vec2 u;varying vec3 n,w;varying float z,sd,hh;uniform float zeit,spiegel;uniform vec3 dunst;` + WELLE + `float H(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
    void main(){float d=length(w.xz),e=an(d);vec3 c;if(abs(n.y)>.5){c=vec3(.017,.012,.031)+vec3(.30,.15,.13)*.045*e;}else{vec2 g=vec2(3.1,3.7),i=floor(u/g),f=fract(u/g);float aa=max(fwidth(u.x),fwidth(u.y))/3.;float m=ss(.0,aa+.02,min(min(f.x-.28,.72-f.x),min(f.y-.24,.80-f.y)*.8))*step(u.y,hh-1.4);float r=H(i+sd*97.);float an2=step(.60,r)*ss(0.,1.,(e-.1-.55*H(i*1.7+sd*31.))*5.);
      vec3 l=r>.965?vec3(.66,.72,1.):mix(vec3(1.,.55,.25),vec3(1.,.80,.52),H(i+5.));c=vec3(.021,.014,.036)*(.7+.3*n.z)+vec3(1.,.50,.25)*(.20*exp(-u.y*.16)+.035)*e*(.6+.4*sd);c=mix(c,c*.5,m*.8);c+=l*m*an2*(.60+.6*H(i+11.));if(u.y<4.4&&u.y>.7&&H(vec2(floor(u.x/5.),sd*50.))>.55)c+=vec3(1.,.70,.42)*.42*e;}
      if(spiegel>.5){float t=-w.y;c*=exp(-t*.045)*(.5+.5*sin(t*1.7+zeit*2.+w.z*.2))*.9;c=mix(c,dunst*.8,ss(1.,20.,t));}
      c+=vec3(.8,.5,1.)*front(d)*.035;gl_FragColor=vec4(mix(c,dunst,1.-exp(-z*z*.0000000245-z*.00003)),1.);}`;
    for (const sp of [0, 1]) { const m = new T.Mesh(g, new T.ShaderMaterial({ side: sp ? T.BackSide : T.FrontSide, uniforms: U({ spiegel: { value: sp } }), vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; S.add(m); } }

  // ---- Straßen als Lichtbänder ----
  { const a = new Float32Array(n * 3), b = new Float32Array(n * 3), k = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x1 = sp[i * 4] / 3, y1 = sp[i * 4 + 1] / 3, x2 = sp[i * 4 + 2] / 3, y2 = sp[i * 4 + 3] / 3, br = sw[i] & 128; a.set([x1, br ? 13.5 : BODEN + hoehe(x1, y1), -y1], i * 3); b.set([x2, br ? 13.5 : BODEN + hoehe(x2, y2), -y2], i * 3); k[i * 2] = br ? .95 : (sw[i] & 127) / 127; k[i * 2 + 1] = zufall(i); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    g.setAttribute("a", new T.InstancedBufferAttribute(a, 3)); g.setAttribute("b", new T.InstancedBufferAttribute(b, 3)); g.setAttribute("k", new T.InstancedBufferAttribute(k, 2));
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...ADD, side: T.DoubleSide, uniforms: U(), vertexShader: `attribute vec3 a,b;attribute vec2 k;uniform vec2 px;varying float d,h,z,w,s,e;void main(){vec3 r=b-a;vec2 t=normalize(r.xz+vec2(1e-4)),o=vec2(-t.y,t.x);w=k.x;h=k.y;vec3 p=mix(a,b,position.x);vec4 m=viewMatrix*vec4(p,1.);z=max(-m.z,1.);float pm=z*2./(projectionMatrix[1][1]*px.y),br=mix(1.7,4.6,w*w),hb=max(br,pm*mix(.7,1.25,w));e=min(1.,br/hb*1.5+.10);p.xz+=o*position.y*hb+t*(position.x*2.-1.)*hb*.4;p.y+=.25;d=length(p.xz);s=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: KOPF + `varying float d,h,z,w,s,e;` + WELLE + `void main(){float pr=pow(max(0.,1.-abs(s)),1.2),f=exp(-z*.00021);vec3 c=mix(vec3(1.,.42,.27),vec3(1.,.72,.46),w);c=mix(c,vec3(.70,.40,1.),ss(1500.,7000.,d)*.6*(1.-w*.6)+.10*h);float a=pr*e*((.20+.20*h)+w*w*1.05)*an(d)*f;float r=front(d);gl_FragColor=vec4(c*a+vec3(.86,.62,1.)*pr*e*r*.62*f,1.);}` })); m.frustumCulled = false; m.renderOrder = 3; S.add(m); }

  // ---- Laternen und Fenster in der Ferne ----
  { const P = [], K = []; for (let i = 0; i < n; i++) { const x1 = sp[i * 4] / 3, y1 = sp[i * 4 + 1] / 3, x2 = sp[i * 4 + 2] / 3, y2 = sp[i * 4 + 3] / 3, l = Math.hypot(x2 - x1, y2 - y1), w = (sw[i] & 127) / 127, br = sw[i] & 128, dd = Math.hypot(x1, y1), ab = br ? 24 : dd < 2600 ? (w > .45 ? 30 : 46) : dd < 5200 ? 85 : 190, m = Math.floor(l / ab + zufall(i, 78.233));
      for (let k = 0; k < m; k++) { const f = (k + .5) / m, x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f; P.push(x, (br ? 13.5 : BODEN + hoehe(x, y)) + 7.5, -y); K.push(zufall(P.length, 39.346), br ? 1 : w); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("k", new T.BufferAttribute(new Float32Array(K), 2)); bauWelt.lampen = K.length / 2;
    const m = new T.Points(g, new T.ShaderMaterial({ ...ADD, uniforms: U(), vertexShader: `attribute vec2 k;uniform float dpr;uniform vec2 px;varying float h,g,d,f;void main(){h=k.x;d=length(position.xz);vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=max(-m.z,1.);float q=(3.2+k.y*2.6+h*1.6)*projectionMatrix[1][1]*px.y*.5/z;g=min(1.,q/(1.5*dpr));f=exp(-z*.00019);gl_PointSize=clamp(q,1.5*dpr,17.*dpr);}`,
      fragmentShader: KOPF + `varying float h,g,d,f;` + WELLE + `void main(){float q=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-q),2.4)*1.2;vec3 c=h>.9?vec3(.80,.66,1.):mix(vec3(1.,.56,.32),vec3(1.,.84,.66),h);gl_FragColor=vec4(c*a*g*an(d)*f*(.62+.95*h)+vec3(.9,.7,1.)*a*front(d)*g*f*.8,1.);}` })); m.frustumCulled = false; m.renderOrder = 4; S.add(m);
    // Spiegelungen der Uferlaternen als lange Lichtstreifen
    const sx = [], sk = []; for (const p of [umriss, insel]) { let rest = 0; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (Math.abs(a[1]) > 4600) continue; for (let t = rest; t < l; t += 13) { sx.push(a[0] + (c[0] - a[0]) * t / l, 0, -(a[1] + (c[1] - a[1]) * t / l)); sk.push(zufall(sx.length, 17.17), 1); } rest = (13 - (l - rest) % 13) % 13; } }
    const g3 = new T.InstancedBufferGeometry(); g3.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g3.setIndex([0, 1, 2, 0, 2, 3]); g3.instanceCount = sx.length / 3; g3.setAttribute("a", new T.InstancedBufferAttribute(new Float32Array(sx), 3)); g3.setAttribute("k", new T.InstancedBufferAttribute(new Float32Array(sk), 2));
    const s3 = new T.Mesh(g3, new T.ShaderMaterial({ ...ADD, side: T.DoubleSide, uniforms: U(), vertexShader: `attribute vec3 a;attribute vec2 k;varying vec2 u;varying float h,d,z;void main(){u=position.xy;h=k.x;d=length(a.xz);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float ho=11.+h*8.;vec3 p=a+r*position.x*(.8+h*.7);p.y=-position.y*ho*2.6-.3;vec4 m=viewMatrix*vec4(p,1.);z=-m.z;gl_Position=projectionMatrix*m;}`, fragmentShader: KOPF + `varying vec2 u;varying float h,d,z;uniform float zeit;` + WELLE + `void main(){float a=pow(1.-abs(u.x),1.5)*pow(1.-u.y,1.4)*ss(0.,.06,u.y);a*=.45+.55*sin(u.y*(26.+h*20.)-zeit*(2.+h)+h*40.+u.x*1.5);vec3 c=mix(vec3(1.,.50,.26),vec3(1.,.80,.60),h);gl_FragColor=vec4(c*max(a,0.)*an(d)*.95*exp(-z*.00025),1.);}` })); s3.frustumCulled = false; s3.renderOrder = 1; S.add(s3); }

  // ---- Wahrzeichen ----
  const stein = (an, sp, ho) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U({ an_: an, spiegel: { value: sp }, hoehen: { value: new T.Vector2(...ho) } }), vertexShader: STEIN_V, fragmentShader: STEIN_F });
  { const m = new T.Mesh(parlament(), stein(R.parl, 0, [BODEN, 96])); m.frustumCulled = false; S.add(m); }
  { // Lichtsäulen im Wasser: Höhe der Silhouette entlang der Fassade
    const N = 256, H = new Uint8Array(N); for (let i = 0; i < N; i++) { const x = (i + .5) / N * 300 - 150, a = Math.abs(x); let h = 0; if (a < 134) h = 33; if (a > 103 && a < 134) h = 41; if (Math.abs(a - 58.7) < 15) h = 51; if (Math.abs(a - 58.7) > 10.5 && Math.abs(a - 58.7) < 14.5) h = 60; if (Math.abs(a - 22.6) < 5.2) h = 72; if (a < 13) h = 74; H[i] = h * 3; }
    const ht = new T.DataTexture(H, N, 1, T.RedFormat, T.UnsignedByteType); ht.minFilter = ht.magFilter = T.LinearFilter; ht.needsUpdate = true;
    const w = 83 * Math.PI / 180, g = new T.PlaneGeometry(320, 360, 1, 1); g.translate(0, -180, 0); const m = new T.Mesh(g, new T.ShaderMaterial({ ...ADD, side: T.DoubleSide, uniforms: U({ an_: R.parl, ht: { value: ht } }), vertexShader: `varying vec2 p;varying float z;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader: KOPF + `varying vec2 p;varying float z;uniform float zeit,an_;uniform sampler2D ht;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
      void main(){float t=-p.y/2.15,wz=(N(vec2(p.x*.05,t*.55-zeit*1.1))-.5)*(1.5+t*.085)+(N(vec2(p.x*.02,t*1.7+zeit*2.1))-.5)*(.6+t*.05);float x=p.x+wz,h=0.;for(int i=-2;i<=2;i++)h+=texture2D(ht,vec2((x+float(i)*(1.+t*.04))/300.+.5,.5)).r*85./5.;
      float s=ss(h*1.45,h*.30,t)*step(.5,h),nach=exp(-t*.0125),wl=.50+.50*N(vec2(p.x*.07,t*.75-zeit*1.7)),sa=.62+.55*N(vec2(x*.23,3.))+.4*exp(-pow(p.x/24.,2.));float a=s*nach*wl*sa*ss(-.02,.45,an_)*exp(-z*.0004);gl_FragColor=vec4(vec3(1.,.58,.27)*a*.80+vec3(1.,.80,.55)*a*a*.28,1.);}` }));
    m.matrixAutoUpdate = false; m.matrix.set(Math.cos(w), 0, Math.sin(w), 128 - 11, 0, 1, 0, 1.5, -Math.sin(w), 0, Math.cos(w), -899, 0, 0, 0, 1); m.frustumCulled = false; m.renderOrder = 1; S.add(m); }
  const wAn = []; const mitten = [[-698, 323], [-652, 352], [-262, -318], [776, 201], [-367, 798], [-300, 505]], basis = [[BODEN + 55, 80], [BODEN + 47, 45], [BODEN + 45, 75], [BODEN, 96], [BODEN, 52], [BODEN, 62]];
  wahrzeichen().forEach((g, i) => { const an = { value: 0 }; wAn.push([an, Math.hypot(...mitten[i])]); for (const sp of i >= 4 ? [0, 1] : [0]) { const m = new T.Mesh(g, stein(an, sp, basis[i])); m.frustumCulled = false; S.add(m); } });

  // ---- Kettenbrücke ----
  const br = new T.Group(); br.rotation.y = DREH; S.add(br);
  { const mat = (sp) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U({ an_: R.bruecke, spiegel: { value: sp } }), vertexShader: `attribute vec4 s;varying vec2 u;varying vec4 q;varying vec3 n,w,o;varying float z;uniform float spiegel;void main(){u=uv;q=s;o=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);if(spiegel>.5)p.y=-p.y;w=p.xyz;vec4 m=viewMatrix*p;z=-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader: KOPF + `varying vec2 u;varying vec4 q;varying vec3 n,w,o;varying float z;uniform float an_,spiegel,zeit;uniform vec3 dunst;
      float bogen(vec2 p,float b,float h){float y=h-b;float d=p.y<y?b-abs(p.x):b-length(vec2(p.x,p.y-y));return min(d,p.y);}
      void main(){float st=floor(q.x+.5),aa=max(fwidth(u.x),fwidth(u.y))*.8+.0001;vec3 gold=vec3(1.,.63,.33),licht=vec3(1.,.86,.66);float e=ss(0.,40.,an_-abs(o.x)),kante=exp(-pow((an_-abs(o.x)-14.)/16.,2.));
      float seite=.55+.45*max(dot(n,normalize(vec3(-.35,.1,.85))),0.);vec3 c=vec3(.5);
      if(st==1.){float b=bogen(vec2(u.x,u.y-13.8),4.7,11.4);if(b>0.&&u.y>13.8)discard;float g=mix(1.15,.50,clamp((u.y-13.)/30.,0.,1.));c=gold*g*.50;float fu=ss(.10+aa,.02,abs(mod(u.y,1.7)-.85)-.72);c*=.90+.10*fu;c+=licht*(.46*ss(.75+aa,.45,abs(b+.55))+.36*ss(.5+aa,.2,abs(u.y-38.6))+.36*ss(.6+aa,.3,abs(u.y-41.4)));c+=licht*.28*ss(5.2,6.4,abs(u.x))*step(abs(u.x),7.4);float pi=abs(abs(u.x)-8.9);c+=licht*.22*ss(.9,.6,abs(pi-.85));c*=1.-.35*ss(.35,.1,abs(u.y-28.4))*step(5.,abs(u.x));c+=gold*.16*exp(-max(-b,0.)*.55);}
      else if(st==2.){c=gold*mix(.9,.28,clamp((u.y+2.)/14.,0.,1.));c*=.9;}
      else if(st==3.){c=gold*.20+licht*ss(.42+aa,.1,abs(u.y-.95))*.62;}   // Kante der Fahrbahn
      else if(st==4.){float g=mod(u.x+1.5,3.)-1.5,k=length(vec2(g,u.y));if(k>.235&&(abs(u.y)<.055||abs(u.y)>.205))discard;c=mix(vec3(.30,.36,.36)*.62,licht*.50,ss(.20,.10,abs(k-.15))*.6);c*=.75+.5*ss(-.2,.2,u.y);float la=mod(o.x+188.+1.15,2.3)-1.15;c+=licht*exp(-la*la*2.6)*.42;}   // Ketten
      else if(st==6.){c=vec3(.40,.40,.40)*.34+licht*.10;}                      // Hänger
      else if(st==5.){c=gold*.17;}
      c*=q.y*seite*1.02;if(spiegel>.5){float t=-w.y;c=gold*dot(c,vec3(.4))*(.7+.5*sin(t*1.9+zeit*2.4+w.x*.3))*exp(-t*.030);}
      vec3 a=vec3(.020,.014,.038)*(.6+.5*seite)+c*e+vec3(.9,.66,1.)*kante*.35*step(.5,an_);gl_FragColor=vec4(mix(a,dunst,1.-exp(-z*.00012)),1.);}` });
    const b = new Bau();
    // Fahrbahn
    for (const s of [-1, 1]) { const v = (x0, x1) => b.viereck(s > 0 ? [x0, 12.2, 7.8] : [x1, 12.2, -7.8], s > 0 ? [x1, 12.2, 7.8] : [x0, 12.2, -7.8], s > 0 ? [x1, 14.1, 7.8] : [x0, 14.1, -7.8], s > 0 ? [x0, 14.1, 7.8] : [x1, 14.1, -7.8], 3, x0, 0, x1, 1.9, 1); v(-192, 192); }
    b.viereck([-215, DECK, 7.8], [215, DECK, 7.8], [215, DECK, -7.8], [-215, DECK, -7.8], 5, 0, 0, 5, 5, 1); b.viereck([-192, 12.2, -7.8], [192, 12.2, -7.8], [192, 12.2, 7.8], [-192, 12.2, 7.8], 5, 0, 0, 5, 5, .5);
    for (const s of [-1, 1]) { const X = s * 101;
      b.kasten(X - 6.4, X + 6.4, -13.5, 13.5, -4, 11.2, 2, 1, 1, 1, 2);
      for (const f of [-1, 1]) b.viereck(f > 0 ? [X + 4.1, 11.2, 10.8] : [X - 4.1, 11.2, -10.8], f > 0 ? [X + 4.1, 11.2, -10.8] : [X - 4.1, 11.2, 10.8], f > 0 ? [X + 4.1, 42, -10.8] : [X - 4.1, 42, 10.8], f > 0 ? [X + 4.1, 42, 10.8] : [X - 4.1, 42, -10.8], 1, f > 0 ? -10.8 : 10.8, 11.2, f > 0 ? 10.8 : -10.8, 42, 1.05);
      for (const f of [-1, 1]) { b.viereck(f > 0 ? [X - 4.1, 11.2, 10.8] : [X + 4.1, 11.2, -10.8], f > 0 ? [X + 4.1, 11.2, 10.8] : [X - 4.1, 11.2, -10.8], f > 0 ? [X + 4.1, 42, 10.8] : [X - 4.1, 42, -10.8], f > 0 ? [X - 4.1, 42, 10.8] : [X + 4.1, 42, -10.8], 2, 0, 0, 5, 14, .95); b.viereck([X - 4.1, 13.8, f * 4.7], [X + 4.1, 13.8, f * 4.7], [X + 4.1, 21, f * 4.7], [X - 4.1, 21, f * 4.7], 2, 0, 0, 5, 10, 1); }
      b.kasten(X - 5, X + 5, -11.8, 11.8, 42, 43.6, 2, 1, 1, 1.5, 2); b.kasten(X - 4, X + 4, -9.8, 9.8, 43.6, 46.6, 2, 1, 1, 1.15, 2);
      for (const z of [-1, 1]) b.kasten(s * 196 - 7, s * 196 + 7, z * 9.6 - 2.2, z * 9.6 + 2.2, 0, 17.5, 2, 1, 1, .95, 2); }
    // Ketten
    const kette = (x) => { const a = Math.abs(x); return a <= 101 ? 15.9 + 20.2 * (a / 101) ** 2 : 36.1 - (a - 101) / 88 * 21 - 3.4 * Math.sin((a - 101) / 88 * Math.PI); }; br.userData.kette = kette;
    for (const z of [-8.2, 8.2]) for (const dy of [0, 1.15]) for (let x = -189; x < 189; x += 3) { const y0 = kette(x) + dy, y1 = kette(x + 3) + dy; b.viereck([x, y0 - .24, z], [x + 3, y1 - .24, z], [x + 3, y1 + .24, z], [x, y0 + .24, z], 4, 0, -.24, 3, .24, 1); }
    for (const z of [-8.2, 8.2]) for (let x = -186; x <= 186; x += 3.6) if (Math.abs(Math.abs(x) - 101) > 5) b.viereck([x - .07, DECK, z], [x + .07, DECK, z], [x + .07, kette(x), z], [x - .07, kette(x), z], 6, 0, 0, 1, 1, .8);
    const g = b.geometrie(); for (const sp of [0, 1]) { const m = new T.Mesh(g, mat(sp)); m.frustumCulled = false; br.add(m); }
    // Lichterkette auf den Ketten und Laternen auf der Fahrbahn
    const P = [], K = []; for (const z of [-8.35, 8.35]) { for (let x = -188; x <= 188; x += 2.3) { P.push(x, kette(x) + 1.55, z); K.push(1, Math.abs(x)); } for (let x = -180; x <= 180; x += 18) if (Math.abs(Math.abs(x) - 101) > 7) { P.push(x, DECK + 5.4, z * .93); K.push(1.7, Math.abs(x)); } }
    const m0 = P.length / 3; for (let i = 0; i < m0; i++) { P.push(P[i * 3], -P[i * 3 + 1], P[i * 3 + 2]); K.push(-K[i * 2], K[i * 2 + 1]); }
    const pg2 = new T.BufferGeometry(); pg2.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); pg2.setAttribute("k", new T.BufferAttribute(new Float32Array(K), 2));
    const lm = new T.Points(pg2, new T.ShaderMaterial({ ...ADD, uniforms: U({ an_: R.bruecke }), vertexShader: KOPF + `attribute vec2 k;uniform vec2 px;uniform float dpr,an_,zeit;varying float a,g,sp;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=max(-m.z,.5);sp=step(k.x,0.);float q=1.75*abs(k.x)*projectionMatrix[1][1]*px.y*.5/z;g=min(1.,q/(1.9*dpr));a=ss(0.,9.,an_-k.y)*(1.+2.2*exp(-pow((an_-k.y-6.)/9.,2.)));a*=mix(1.,.40+.25*sin(zeit*3.+position.x*.8),sp);gl_PointSize=clamp(q,1.9*dpr,26.*dpr);}`, fragmentShader: KOPF + `varying float a,g,sp;void main(){vec2 p=gl_PointCoord-.5;p.y*=mix(1.,.45,sp);float q=length(p)*2.;float b=pow(max(0.,1.-q),2.6)*1.5;gl_FragColor=vec4(vec3(1.,.80,.60)*b*a*g,1.);}` })); lm.frustumCulled = false; lm.renderOrder = 5; br.add(lm); }

  // ---- Schnee: Flocken wandern in einem Kasten um die Kamera mit ----
  const schnee = { fahrt: { value: new T.Vector3() }, menge: { value: 1 }, weg: { value: new T.Vector3() } };
  { const N = 2600, a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N; g.setAttribute("a", new T.InstancedBufferAttribute(a, 4));
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...ADD, uniforms: U(schnee), vertexShader: KOPF + `attribute vec4 a;uniform float zeit,menge;uniform vec3 fahrt,weg;uniform vec2 px;varying vec2 u;varying float al;const vec3 B=vec3(34.,22.,34.);const float CO=${Math.cos(DREH).toFixed(5)},SI=${Math.sin(DREH).toFixed(5)};void main(){vec3 p=a.xyz*B;p+=vec3(sin(zeit*.7+a.w*40.)*.6,-zeit*(1.0+a.w*.9),cos(zeit*.6+a.w*70.)*.6)-weg;vec3 c=cameraPosition;p=mod(p-c+B*.5,B)-B*.5+c;vec4 m=viewMatrix*vec4(p,1.);vec3 v=mat3(viewMatrix)*fahrt*.030;float z=max(-m.z,.05);float gr=.013+.021*a.w;vec2 r=v.xy;float l=length(r);vec2 t=l>.001?r/l:vec2(1.,0.),o=vec2(-t.y,t.x);u=position.xy;m.xy+=t*position.x*(gr+l*.5)+o*position.y*gr;al=ss(.35,1.4,z)*ss(17.,9.,length(p-c))*step(a.w*.98,menge)/(1.+l*7.);vec2 q=vec2(p.x*CO-p.z*SI,p.x*SI+p.z*CO);if(abs(q.y)>.58&&abs(q.y)<3.6&&p.y<18.2&&p.y>13.9&&abs(q.x)<96.)al=0.;gl_Position=projectionMatrix*m;}`, fragmentShader: KOPF + `varying vec2 u;varying float al;void main(){float d=length(u);gl_FragColor=vec4(vec3(.80,.76,.95)*ss(1.,.25,d)*al*.62,1.);}` })); m.frustumCulled = false; m.renderOrder = 8; S.add(m); }

  return { szene: S, bruecke: br, schnee, wasser, wahrzeichenAn(r) { for (const [u, d] of wAn) u.value = Math.min(1, Math.max(0, (r - d - 30) / 420)); } };
}
