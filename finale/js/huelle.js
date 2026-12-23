// huelle.js: alles um die 3D-Szene herum (Start, Untertitel, Tipps, Ticket, Schlussvideo)
import { Finale } from "./ablauf.js";
import { Ton } from "./ton.js";
import { Anzeige } from "./zug.js";

// ---------- Alle Texte an einer Stelle ----------
const TEXTE = {
  start: "Einsteigen", ton: "Ton an, Handy hochkant.", laedt: "Dein Zug wird bereitgestellt …", laedtNoch: (p) => `Zug wird bereitgestellt … ${p} %`, keinNetz: "Kein Netz. Lad die Seite gleich nochmal.",
  hilfe: "Buchstaben antippen oder nach oben ziehen", tipp: "Tipp", luecken: "Lücken zeigen", wahl: "Was machst du auf?", falsch: "Denk an deine Hinweise.", wischen: "Wisch die Scheibe frei", hand: "Leg deine Hand auf meine",
  ticket: { kopf: "GUTSCHEIN", nr: "Nº 24", titel1: "Date-Night", titel2: "in Budapest", unter: "Wir zwei, mit dem Interrail hin.", jetzt: "jetzt", dann: "dann", kmDann: "0 km", plaetze: ["Plätze", "2, nebeneinander"], datum: ["Datum", "offen"], gepaeck: ["Gepäck", "1 Tasche"], lochen: "Tipp aufs Herz", gueltig: "GELOCHT · GILT" },
  wallet: "Liegt jetzt in deiner Wallet. 💜", weiter: "Eins noch", nochmal: "Nochmal fahren", zumTicket: "Zum Ticket", zumVideo: "Zum Video", weiterWo: "Weiter, wo du warst", zeigen: "Ticket ansehen", zurueck: "Zurück zum Kalender",
};
const KM = "15.433"; // Luftlinie Asunción – Rurka Kalan (Punjab)
const V = document.documentElement.dataset.vorschau === "1";
const $ = (s) => document.querySelector(s), ton = new Ton(""), PAR = new URLSearchParams(location.search), P = PAR.get("p") || "advent-";
// Vor dem 24. geht es zurück zum Kalender (außer im Testmodus)
const heute = PAR.get("datum") && /^\d{4}-\d{2}-\d{2}$/.test(PAR.get("datum")) ? new Date(PAR.get("datum") + "T12:00") : new Date(), ZU = !V && !PAR.has("test") && heute < new Date(2026, 11, 24); if (ZU) location.replace("../");
let F = null, PLAN = null, tippUhr = 0, sagtUhr = [], schlussDa = false, titelDa = false;
const lies = (k, s) => { try { return JSON.parse(localStorage.getItem(k)) ?? s; } catch { return s; } }, schreib = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch {} };

// ---------- Ihre echten Ergebnisse aus dem Kalender ----------
function ihreWerte() {
  const w = { fern: KM }; try {
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + "hitster-23")) { const h = lies(k, null); if (h && h.richtig !== undefined) { const r = Array.isArray(h.richtig) ? h.richtig.length : Number(h.richtig); if (r > 0 && r <= 19) w.hitster = [r, 19]; } } }
    const R = F.plan.fotoquiz || []; let s = 0, n = 0; for (const q of R) { const l = Object.keys(localStorage).find((k) => k.startsWith(P + "bildquiz-" + q.tag + "-")), t = l && lies(l, null); if (!t) continue; q.orte.forEach((o, i) => { const a = t[i] && t[i].ort; if (!a) return; s += km(a, o); n++; }); }
    if (n >= 3 && s >= 1 && s < 15000) w.daneben = s < 10 ? s.toFixed(1).replace(".", ",") : Math.round(s).toLocaleString("de-DE");
  } catch {} return w;
}
function km([a, b], [c, d]) { const G = Math.PI / 180, x = Math.sin((c - a) * G / 2) ** 2 + Math.cos(a * G) * Math.cos(c * G) * Math.sin((d - b) * G / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }

// Wie weit sie schon war (falls das Handy die Seite zwischendurch schließt)
const STAND = lies(P + "finale", {}) || {}, merke = (x) => { if (V) return; Object.assign(STAND, x); schreib(P + "finale", STAND); };

// ---------- kleine Helfer ----------
const an = (q, d) => $(q).classList.toggle("da", d);
const tipp = (t, nach = 0) => { clearTimeout(tippUhr); an("#tipp", false); $("#tipp").classList.remove("fehler"); if (t) tippUhr = setTimeout(() => { $("#tipp").textContent = t; an("#tipp", true); }, nach); };
// „Fehlermeldung“: springt auf und wackelt
function fehler(t) { clearTimeout(tippUhr); const q = $("#tipp"); q.textContent = t; q.classList.remove("fehler"); void q.offsetWidth; q.classList.add("da", "fehler"); }
const zahl = (z, e) => { $("#zahl").textContent = z; $("#einheit").textContent = e; };
const untertitel = (ziel, L, lang) => { sagtUhr.forEach(clearTimeout); sagtUhr = []; an(ziel, false); if (!L) return; L.forEach(([t, s], i) => { sagtUhr.push(setTimeout(() => { $(ziel).textContent = s; an(ziel, true); }, t * 1000)); }); if (lang) sagtUhr.push(setTimeout(() => an(ziel, false), lang * 1000)); };

function ereignis(was, f, n) {
  if (was === "zieh") { const s = $("#stein"); if (n) { const r = $("#ui").getBoundingClientRect(); s.textContent = n[2]; s.style.transform = `translate(${n[0] - r.left}px,${n[1] - r.top}px)`; } s.classList.toggle("da", !!n); return; }
  ton.ereignis(was, f, n);
  if (was === "klingeln") merke({ stand: "anruf" }); if (was === "wischen") merke({ stand: "fenster" });
  if (was === "sagt") $("#sagt").classList.remove("unten"), untertitel("#sagt", n && n.text, n && n.e - n.a);
  if (was === "gepaeck") tipp(TEXTE.wahl, 1500);
  if (was === "falsch") { fehler(TEXTE.falsch); clearTimeout(fehler.u); fehler.u = setTimeout(() => { if (f.tz < 0 && f.phase === "anruf") tipp(TEXTE.wahl); }, 3400); }
  if (was === "tasche") { clearTimeout(fehler.u); tipp(""); }
  if (was === "spiel") { $("#hilfe").textContent = TEXTE.hilfe; an("#hilfe", true); $("#lueckenknopf").hidden = false; setTimeout(() => { if (f.phase === "anruf") $("#tippknopf").hidden = false; }, 12000); }
  if (was === "pult") $("#sagt").classList.add("pult"); if (was === "luecken") $("#lueckenknopf").hidden = true;
  if (was === "geloest") { an("#hilfe", false); $("#tippknopf").hidden = $("#lueckenknopf").hidden = true; setTimeout(() => $("#sagt").classList.remove("pult"), 800); }
  if (was === "clipende" && n === "geloest") { f.abriss = .001; ton.ereignis("abriss", f); an("#sagt", false); }
  if (was === "tunnel") { tipp(""); $("#abstand").className = ""; an("#osm", false); f.H.u.stoer.value = 0; }
  if (was === "wischen") tipp(TEXTE.wischen, 1500);
  if (was === "sehen") tipp("");
  if (was === "hand") { tipp(TEXTE.hand, 900); zahl("2,0", "m"); $("#abstand").className = "da"; }
  if (was === "raus") { tipp(""); zahl("0", "km"); $("#abstand").className = "da null"; }
  if (was === "stimme") { $("#sagt").classList.add("unten"); untertitel("#sagt", PLAN.fenster.map(([t, s]) => [Math.max(0, t - n), s]), 3.5 - n); }
  if (was === "stadt") { tipp(""); zahl("0", "km"); $("#abstand").className = "da null"; titelDa = false; const v = $("#schlussclip"); v.preload = "auto"; if (!v.src) v.src = PLAN.schluss.datei; if (v.readyState < 2) v.load(); setTimeout(() => { if (f.phase === "stadt") an("#abstand", false); }, 3300); }
}
function bild() { // läuft neben der Szene her
  if (F && F.laeuft) {
    if (F.phase === "hand") zahl((2 * (1 - F.fuell)).toFixed(1).replace(".", ","), "m");
    if (F.phase === "stadt" || F.phase === "ende") { const t = F.phase === "ende" ? 28 + F.t : F.t; an("#osm", t > 9); an("#schluss", t > 21.2 && t < 27.4 && !titelDa); if (t > 28.2 && !titelDa) { titelDa = true; ticketKommt(); } }
  } requestAnimationFrame(bild);
}

// ---------- Ticket ----------
const HERZ = (x, y, g) => `M${x} ${y + g * .9}C${x - g * 1.35} ${y - g * .02} ${x - g * 1.12} ${y - g} ${x - g * .52} ${y - g}C${x - g * .18} ${y - g} ${x} ${y - g * .74} ${x} ${y - g * .48}C${x} ${y - g * .74} ${x + g * .18} ${y - g} ${x + g * .52} ${y - g}C${x + g * 1.12} ${y - g} ${x + g * 1.35} ${y - g * .02} ${x} ${y + g * .9}Z`;
const PAPIER = "M18 0H322A18 18 0 0 1 340 18V356A13 13 0 0 0 340 382V486A18 18 0 0 1 322 504H18A18 18 0 0 1 0 486V382A13 13 0 0 0 0 356V18A18 18 0 0 1 18 0Z";
function ticketBauen(gelocht) {
  const t = TEXTE.ticket, feld = (x, [a, b]) => `<text x="${x}" y="318" class="k">${a}</text><text x="${x}" y="341" class="w">${b}</text>`;
  $("#blatt").innerHTML = `<svg viewBox="0 0 340 504" role="img" aria-label="${t.kopf}: ${t.titel1} ${t.titel2}. ${t.unter}">
  <defs><linearGradient id="pap" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fbf7ff"/><stop offset=".55" stop-color="#ece2f8"/><stop offset="1" stop-color="#dccbf0"/></linearGradient></defs>
  <style>.k{font:500 13px Lauftext,sans-serif;fill:#6c5690}.w{font:600 21px Schmal,sans-serif;fill:#23113d}.h{font:600 17px Tafel,sans-serif;letter-spacing:.22em;fill:#f3eaff}.t{font:600 53px Titel,Georgia,serif;letter-spacing:-.02em;fill:#23113d}.u{font:500 16.5px Lauftext,sans-serif;fill:#4d3873}.z{font:600 27px Tafel,sans-serif;fill:#23113d}.g{font:600 15px Tafel,sans-serif;letter-spacing:.2em;fill:#7a49cf}</style>
  <path id="papier" d="${PAPIER}${gelocht ? HERZ(170, 432, 27) : ""}" fill="url(#pap)" fill-rule="evenodd"/>
  <path d="M18 0H322A18 18 0 0 1 340 18V56H0V18A18 18 0 0 1 18 0Z" fill="#341a5c"/><text x="24" y="35" class="h">${t.kopf}</text><text x="318" y="35" text-anchor="end" class="h">${t.nr}</text>
  <text x="22" y="112" class="t">${t.titel1}</text><text x="22" y="160" class="t">${t.titel2}</text><text x="24" y="193" class="u">${t.unter}</text>
  <text x="24" y="238" class="z">${KM} km</text><text x="316" y="238" text-anchor="end" class="z">${t.kmDann}</text><circle cx="31" cy="256" r="5" fill="none" stroke="#7a49cf" stroke-width="2.5"/><path d="M42 256H297" stroke="#7a49cf" stroke-width="2.5" stroke-dasharray="1 8" stroke-linecap="round"/><path d="${HERZ(309, 256, 7.5)}" fill="#7a49cf"/><text x="24" y="281" class="k">${t.jetzt}</text><text x="316" y="281" text-anchor="end" class="k">${t.dann}</text>
  ${feld(24, t.plaetze)}${feld(181, t.datum)}${feld(248, t.gepaeck)}
  <path d="M24 369H316" stroke="#a78bcf" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  ${gelocht ? `<path d="${HERZ(170, 432, 27)}" fill="none" stroke="#b79ada" stroke-width="1.2"/>` : `<path id="lochrand" d="${HERZ(170, 432, 27)}" fill="#7a49cf" fill-opacity=".12" stroke="#7a49cf" stroke-width="2.4" stroke-dasharray="5 6" stroke-linecap="round"/>`}
  <text x="170" y="488" text-anchor="middle" class="${gelocht ? "g" : "u"}">${gelocht ? t.gueltig : t.lochen}</text></svg>`;
}
let gelocht = false;
function ticketKommt() { merke({ stand: "ticket" }); $("#schluss").classList.remove("da"); gelocht = false; ticketBauen(false); const b = $("#blatt"); b.className = ""; $("#ticket").hidden = false; $("#weiter").hidden = true; an("#unterm", false); void b.offsetWidth; ton.spiel("ticket", { laut: .8 }); b.classList.add("da"); }
function lochen() {
  if (gelocht || !$("#blatt").classList.contains("da")) return; gelocht = true; const b = $("#blatt"), r = b.getBoundingClientRect(); ton.spiel("loch", { laut: 1 }); try { navigator.vibrate?.(30); } catch {} b.classList.add("klack");
  setTimeout(() => { ticketBauen(true); const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.id = "schnipsel"; s.setAttribute("viewBox", "0 0 60 60"); s.innerHTML = `<path d="${HERZ(30, 30, 26)}" fill="#e6d9f6"/>`; document.body.append(s); const x = r.left + r.width / 2 - 17, y = r.top + r.height * (432 / 504) - 17; s.animate([{ transform: `translate(${x}px,${y}px)`, offset: 0 }, { transform: `translate(${x + 26}px,${y - 34}px) rotate(70deg)`, offset: .2, easing: "ease-in" }, { transform: `translate(${x + 60}px,${innerHeight + 60}px) rotate(420deg)`, offset: 1 }], { duration: 1500, easing: "ease-out", fill: "both" }).onfinish = () => s.remove(); ton.spiel("rastet", { laut: .6, in_: .1 }); ton.spiel("rastet", { laut: .5, rate: 1.26, in_: .22 }); ton.spiel("rastet", { laut: .5, rate: 1.5, in_: .34 }); }, 90);
  merke({ gelocht: true }); setTimeout(() => { b.classList.remove("klack"); $("#unterm").textContent = TEXTE.wallet; an("#unterm", true); }, 1100); setTimeout(() => { $("#weiter").textContent = TEXTE.weiter; $("#weiter").hidden = false; }, 2100);
}
$("#blatt").addEventListener("click", lochen);

// ---------- Schlussvideo: danach springt „Viel Spaß“ von 15 auf 16 ----------
let zA = null;
async function schlussfilm() {
  const v = $("#schlussclip"), s = PLAN.schluss; if (!v.src) v.src = s.datei; $("#blatt").classList.add("weg"); $("#weiter").hidden = true; an("#unterm", false); $("#film").hidden = false; $("#zaehler").classList.remove("da"); v.style.opacity = 1; v.muted = !!s.stumm; v.currentTime = 0; const p = v.play(); ton.haupt?.leiser?.(.12, 1.2); void $("#film").offsetWidth; an("#film", true);
  try { await p; } catch { v.muted = true; await v.play().catch(() => {}); } ton.allesAus(1.2); untertitel("#filmtext", s.text); setTimeout(() => F?.halt(), 900); filmwache(v, s.dauer);
}
// Ende am Video selbst ablesen: ruckelt das Netz, redet er trotzdem zu Ende. Nur wenn 40 s gar nichts geht, geht es ohne weiter
function filmwache(v, dauer) {
  clearInterval(schlussfilm.u); let z = -1, j = performance.now(); schlussfilm.u = setInterval(() => {
    if (document.hidden) { j = performance.now(); return; } if (v.currentTime !== z) { z = v.currentTime; j = performance.now(); } else if (v.paused && !v.ended) v.play().catch(() => {});
    if (v.ended || z > dauer - .12 || performance.now() - j > 40000) { clearInterval(schlussfilm.u); filmende(); }
  }, 120);
}
$("#film").addEventListener("click", () => { const v = $("#schlussclip"); if (!schlussDa && v.paused && !v.ended) v.play().catch(() => {}); });
function filmende() { if ($("#film").hidden || schlussDa) return; schlussDa = true; sagtUhr.forEach(clearTimeout); an("#filmtext", false); const v = $("#schlussclip"); v.style.opacity = 0; setTimeout(() => v.pause(), 900); if (!zA) { zA = new Anzeige(3, 10, "Tafel, 'Arial Narrow', sans-serif"); $("#zaehler").append(zA.c); } zA.setze(["VIEL", "SPASS", "15 MAL"], -9, false); zA.tick(0); const t0 = performance.now(); let k = false; an("#zaehler", true); const lauf = () => { const t = (performance.now() - t0) / 1000; if (t > 2.0 && !k) { k = true; zA.setze(["VIEL", "SPASS", "16 MAL"], t, false); ton.spiel("klack", { laut: .5 }); } if (k) zA.tick(t); if (t < 4.6) requestAnimationFrame(lauf); else { if (F) { F.weiter(); F.t = Math.max(F.t, .5); } $("#film").classList.remove("da"); $("#ticket").hidden = true; setTimeout(() => { $("#film").hidden = true; $("#ende").hidden = false; ton.haupt = ton.spiel("musik", { laut: .55, ab: 23.4, ein: 1.5 }); }, 1000); } }; requestAnimationFrame(lauf); }
$("#weiter").addEventListener("click", () => { schlussDa = false; schlussfilm(); });

// ---------- Start, Sprünge, von vorn ----------
function aufraeumen() { sagtUhr.forEach(clearTimeout); clearInterval(schlussfilm.u); ton.allesAus(); tipp(""); for (const q of ["#sagt", "#hilfe", "#schluss", "#osm", "#filmtext", "#zaehler", "#film", "#stein"]) an(q, false); $("#abstand").className = ""; $("#sagt").classList.remove("pult"); for (const q of ["#tippknopf", "#lueckenknopf", "#ticket", "#film", "#ende"]) $(q).hidden = true; $("#schlussclip").pause(); schlussDa = false; titelDa = false; }
function zurueck() { if (!F) return; F.halt(); aufraeumen(); F.schwarz(); F.bahnhof(); $("#tor").classList.remove("weg"); $("#anfang").hidden = true; }
async function los(wohin = "reise") {
  const warte = ton.an({ reise: ["reise", "klack"], anruf: ["rollen", "klingel", "klack"], fenster: ["fahrt", "wisch"], ticket: ["musik", "ticket", "loch"], video: ["klack"] }[wohin]); F.entsperren(); const s = $("#schlussclip"); if (!s.src) { s.src = PLAN.schluss.datei; s.load(); } aufraeumen(); $("#tor").classList.add("weg"); $("#anfang").hidden = !V; await Promise.race([warte, new Promise((r) => setTimeout(r, 6000))]); F.werte = ihreWerte(); if (V && !F.werte.daneben) { F.werte.daneben = "812"; F.werte.hitster ||= [14, 19]; }
  if (wohin !== "reise") F.phase = "aus"; F.abfahrt(); if (wohin === "reise") return; ton.allesAus(.05);
  if (wohin === "anruf") F.zu("klingeln"); if (wohin === "fenster") { F.amFenster(); ton.haupt?.stop(.05); ton.haupt = ton.spiel("fahrt", { laut: .95, ab: 6.6 + 8.6, ein: .4 }); } if (wohin === "video") { F.zu("stadt"); F.t = 27; titelDa = true; F.zeichne(); schlussDa = false; schlussfilm(); } if (wohin === "ticket") { F.mitHandy = false; F.zu("stadt"); F.t = 20.5; ton.haupt?.stop(.05); ton.haupt = ton.spiel("musik", { laut: .95, ab: 20.5, ein: .4 }); }
}
$("#los").addEventListener("click", () => los()); $("#nochmal").addEventListener("click", () => los()); $("#anfang").addEventListener("click", zurueck); $("#tippknopf").addEventListener("click", () => F && F.tipp()); $("#lueckenknopf").addEventListener("click", () => F && F.luecken());
$("#zeigticket").addEventListener("click", () => { $("#ende").hidden = true; ticketBauen(true); gelocht = true; const b = $("#blatt"); b.className = ""; $("#ticket").hidden = false; $("#weiter").hidden = true; void b.offsetWidth; b.classList.add("da"); const zu = () => { b.removeEventListener("click", zu); b.classList.add("weg"); setTimeout(() => { $("#ticket").hidden = true; $("#ende").hidden = false; }, 900); }; setTimeout(() => b.addEventListener("click", zu), 600); });
// iPhones halten den Ton nach einem Anruf o. Ä. an: beim nächsten Antippen geht er weiter
addEventListener("pointerdown", () => { if (ton.c && ton.c.state !== "running" && !document.hidden) ton.c.resume?.().catch?.(() => {}); }, true);
document.addEventListener("visibilitychange", () => { if (!F) return; if (document.hidden) { if (F.laeuft) { F.schlief = true; F.halt(); } ton.c?.suspend?.(); } else { ton.c?.resume?.(); if (F.schlief) { F.schlief = false; F.weiter(); } } });
// Falls ein Handy die 3D-Fahrt gar nicht schafft: Ticket und Video gibt es trotzdem
function notfall() { document.body.classList.add("notfall"); $("#bild").hidden = true; if (!PLAN) { $("#lade").textContent = TEXTE.keinNetz; return; } $("#tor").classList.add("bereit"); $("#los").disabled = false; $("#nochmal").hidden = true; $("#los").replaceWith($("#los").cloneNode(true)); $("#los").addEventListener("click", () => { ton.an(["ticket", "loch", "rastet", "klack"]); const s = $("#schlussclip"); s.src = PLAN.schluss.datei; s.load(); $("#tor").classList.add("weg"); titelDa = true; ticketKommt(); }); }
$("#bild").addEventListener("webglcontextlost", () => { if (!document.hidden) location.reload(); });

(async () => {
  if (ZU) return;
  $("#lade").textContent = TEXTE.laedt; $("#los").textContent = TEXTE.start; $("#torklein").textContent = V ? "Ton an. Alles echt, keine Platzhalter mehr." : TEXTE.ton; $("#tippknopf").textContent = TEXTE.tipp; $("#lueckenknopf").textContent = TEXTE.luecken; $("#nochmal").textContent = TEXTE.nochmal; $("#zeigticket").textContent = TEXTE.zeigen; $("#zurueck").textContent = TEXTE.zurueck; $("#zurueck").hidden = V; $("#zurueck").href = "../" + (PAR.has("test") ? "?test" : "");
  try {
    PLAN = await (await fetch("daten/reise.json")).json(); F = await Finale.laden($("#bild"), { ereignis, takt: (p) => ton.takt(p), ton, werte: { fern: KM } }); window.F = F; window.TON = ton; F.vorwaermen(); F.bahnhof(); $("#tor").classList.add("bereit"); bild();
    // Der Zug steht schon da, Musik und Hausvideo laden noch: Fortschritt im Knopf
    const G = PLAN.groessen, da = {}, summe = Object.values(G).reduce((a, b) => a + b, 0), melde = (n, b) => { da[n] = Math.min(b, G[n] || 0); const p = Object.values(da).reduce((a, q) => a + q, 0) / summe; $("#los").textContent = TEXTE.laedtNoch(Math.min(99, Math.round(p * 100))); $("#los").style.setProperty("--p", p); };
    melde("reise", 0); await Promise.all([ton.vorladen(melde), F.hausLaden((b) => melde("haus", b))]); $("#los").textContent = TEXTE.start; $("#los").disabled = false; $("#los").classList.add("voll"); (async () => { await ton.nachladen(); await F.restLaden(); })();
    const SPR = V ? [["Zum Anruf", "anruf"], ["Ans Fenster", "fenster"], ["Zum Ticket", "ticket"]] : STAND.gelocht ? [[TEXTE.zumTicket, "ticket"], [TEXTE.zumVideo, "video"]] : STAND.stand ? [[TEXTE.weiterWo, STAND.stand]] : [];
    if (SPR.length) { const s = $("#spruenge"); s.hidden = false; s.style.gridTemplateColumns = `repeat(${SPR.length},1fr)`; for (const [n, w] of SPR) { const b = document.createElement("button"); b.className = "leise"; b.textContent = n; b.addEventListener("click", () => los(w)); s.append(b); } }
  } catch (e) { console.error(e); F = null; if (V) { $("#lade").textContent = "Hat nicht geklappt."; const f = $("#fehler"); f.hidden = false; f.textContent = String(e && e.message || e); return; } notfall(); }
})();
