(() => {
  "use strict";

  // Bunt durcheinander, aber immer gleich
  const REIHENFOLGE = [7, 19, 2, 14, 23, 5, 11, 17, 1, 21, 9, 15, 3, 24, 12, 6, 18, 10, 22, 4, 16, 8, 20, 13];

  const STILE = [
    { id: "foto", name: "Unser Foto", vorschau: ["#8a3b4a", "rgba(255,255,255,.45)"] },
    { id: "rot", name: "Dunkelrot", vorschau: ["#5a2232", "rgba(255,255,255,.35)"] },
    { id: "warm", name: "Gemütlich-warm", vorschau: ["#7a1f1f", "#faeeda"] },
    { id: "elegant", name: "Elegant-minimal", vorschau: ["#10260a", "#c69a45"] },
    { id: "nacht", name: "Winter-Nacht", vorschau: ["#042c53", "#85b7eb"] },
  ];

  // Die Testseite speichert getrennt, damit sie den echten Kalender nicht durcheinanderbringt
  const P = (typeof window.ADVENT_SPEICHER_PREFIX === "string" ? window.ADVENT_SPEICHER_PREFIX : "") + "advent-";
  const SPEICHER = {
    einstellungen: P + "einstellungen", offen: P + "offen", foto: P + "eigenes-foto",
    gespielt: P + "gespielt", startGesehen: P + "start-gesehen", tresorInfo: P + "tresor-info", tresor: P + "tresor", tresorNeu: P + "tresor-neu", bildquiz: P + "bildquiz", emojiquiz: P + "emojiquiz", wordle: P + "wordle", puzzle: P + "puzzle", memory: P + "memory", galgen: P + "galgen", hitster: P + "hitster", wallet: P + "wallet", playlist: P + "playlist",
  };

  // Kurze Texte der Oberfläche
  const TEXTE = {
    bonusAbspielen: "Bonus-Video abspielen",
    weiterZumVideo: "▶ Weiter zum Video",
    videoNochmal: "▶ Video nochmal ansehen",
    aufloesung: "Auflösung zeigen",
    buchstabeTitel: (tag) => `Außerdem im ${tag}. Türchen:`,
    buchstabeText: (b) => `Das ${b} liegt jetzt in deinem Tresor. Den findest du ganz unten auf der Startseite: einfach runterscrollen. 💜`,
    weiter: "Weiter",
    nochmalSpielen: "Nochmal spielen",
    hinweisTitel: "Ein Hinweis für deinen Tresor",
    zumTresor: "Zum Tresor",
    zumTresorUndWallet: "Zum Tresor und zur Wallet",
    // Wallet (Gutscheine)
    zurWallet: "Zur Wallet",
    gutscheinInWallet: "Den Gutschein findest du jetzt auch in deiner Wallet, gleich beim Tresor.",
    walletAnzahl: (n) => `${n} ${n === 1 ? "Gutschein" : "Gutscheine"}`,
    hinweis: "Hinweis",
    // Bild-Quiz mit Karte
    bqRunde: (n, von) => `Runde ${n} von ${von}`,
    bqOrt: "Tipp auf die Karte: Wo war das?",
    bqDatum: "Und an welchem Tag?",
    bqAbgeben: "Tipp abgeben",
    bqFehlt: "Setz erst eine Nadel und wähl einen Tag",
    bqWeiter: "Nächste Runde",
    bqAuswertung: "Zur Auswertung",
    bqErgebnisTitel: "Deine Ergebnisse",
    bqOrtTreffer: "Volltreffer!",
    bqOrtDaneben: (abstand) => `${abstand} daneben`,
    bqTagTreffer: "Genau der richtige Tag!",
    bqTagDaneben: (n, frueh) => `${n} ${n === 1 ? "Tag" : "Tage"} zu ${frueh ? "früh" : "spät"}`,
    bqKarteFehler: "Die Karte lädt gerade nicht. Schau mal, ob du Internet hast.",
    bqNochmal: "Nochmal versuchen",
    // Emoji-Rätsel
    eqLos: "Los geht's",
    eqPlatzhalter: "Deine Antwort …",
    eqPruefen: "Prüfen",
    eqNichtDrauf: "Komm nicht drauf (Tipp)",
    eqFalsch: "Knapp daneben, probier's nochmal!",
    eqStoryNochmal: "Best-of nochmal ansehen",
    // Wordle
    wlZuKurz: (n) => `Das Wort hat ${n} Buchstaben.`,
    wlVersuch: (n) => `Versuch ${n}`,
    wlVerloren: "Knapp! Das Wort war:",
    wlUnbekannt: "Kenn ich nicht 🤔",
    wlTippHolen: "Tipp holen",
    wlNochEinTipp: "Noch einen Tipp",
    wlTipp: (n) => `Tipp ${n}:`,
    // Puzzle
    pzSitzen: (n, von) => `${n} von ${von} Teilen sitzen`,
    pzVorlage: "Vorlage ansehen",
    pzVorlageZu: "Vorlage ausblenden",
    pzNummer: (n, von) => `Puzzle ${n} von ${von}`,
    pzNaechstes: "Nächstes Puzzle",
    // Memory
    mmPaare: (n, von) => `${n} von ${von} Paaren gefunden`,
    mmNochmal: "Nochmal spielen",
    mmRunde: (n, von) => `Runde ${n} von ${von}`,
    mmNaechste: "Nächste Runde",
    // Galgenmännchen
    gmWeiterRaten: "Weiter raten",
    // Hitster (Zeitstrahl)
    hiBild: (n, von) => `Bild ${n} von ${von}`,
    hiPunkte: (n, von) => `${n} von ${von} richtig`,
    hiRichtig: "Richtig! 💜",
    hiFalsch: "Knapp daneben!",
    hiNaechstes: "Nächstes Bild",
    // Playlist
    zurPlaylist: "Zur Playlist",
    songDesTages: "Song des Tages",
    konzertVideo: "▶ Video vom Konzert",
    playlistAnzahl: (n) => `${n} ${n === 1 ? "Song" : "Songs"}`,
  };

  // ---------- Speicher (sicher, falls localStorage blockiert ist) ----------
  const lies = (k, standard) => {
    try { const v = localStorage.getItem(k); return v === null ? standard : JSON.parse(v); } catch { return standard; }
  };
  const schreib = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
  };

  const reduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const einstellungen = Object.assign({ stil: "foto", schnee: !reduziert, musik: true, toene: true }, lies(SPEICHER.einstellungen, {}));
  if (!STILE.some((s) => s.id === einstellungen.stil)) einstellungen.stil = "foto";
  const offen = new Set(lies(SPEICHER.offen, []));
  const gespielt = new Set(lies(SPEICHER.gespielt, []));
  const gesammelt = new Set(lies(SPEICHER.tresor, []));
  const neuImTresor = new Set(lies(SPEICHER.tresorNeu, []));
  const walletGesehen = new Set(lies(SPEICHER.wallet, []));
  const playlistGesehen = new Set(lies(SPEICHER.playlist, []));
  // Der Tresor erscheint erst, nachdem sie die Erklärung beim ersten Buchstaben gesehen hat
  let tresorInfoGesehen = lies(SPEICHER.tresorInfo, false) === true;
  // Türchen mit Spiel: Begrüßungsvideo (video) → Spiel → zweites Video (videoEnde) → Buchstabe
  const hatEndVideo = (i) => !!(i && i.videoEnde);
  const startGesehen = new Set(lies(SPEICHER.startGesehen, []));

  // ---------- Datum / Testmodus ----------
  const params = new URLSearchParams(location.search);
  const TESTMODUS = params.has("test") || window.ADVENT_TESTMODUS === true;
  function heute() {
    const d = params.get("datum"); // z. B. ?datum=2026-12-05 zum Testen
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) { const [j, m, t] = d.split("-").map(Number); return new Date(j, m - 1, t, 12); }
    return new Date();
  }
  const jetzt = heute();
  const freigeschaltet = (tag) => TESTMODUS || jetzt >= new Date(KALENDER_JAHR, 11, tag);
  const istHeute = (tag) => jetzt.getFullYear() === KALENDER_JAHR && jetzt.getMonth() === 11 && jetzt.getDate() === tag;
  const tageBis = (tag) => Math.ceil((new Date(KALENDER_JAHR, 11, tag) - jetzt) / 86400000);
  // Tag ist schon vorbei (für verpasste Tage oder ein neues Handy)
  const vorbei = (tag) => jetzt >= new Date(KALENDER_JAHR, 11, tag + 1);

  // ---------- DOM-Helfer ----------
  const $ = (s) => document.querySelector(s);
  function el(tag, attrs = {}, ...kinder) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    kinder.flat().forEach((c) => c && e.append(c));
    return e;
  }

  // ---------- Toast ----------
  let toastTimer;
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("sichtbar");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("sichtbar"), 2600);
  }

  // ---------- Kalender ----------
  function kalenderBauen() {
    const k = $("#kalender");
    k.innerHTML = "";
    REIHENFOLGE.forEach((tag) => {
      const tuer = el("button", { class: "tuer", "data-tag": tag, "aria-label": `Türchen ${tag}`, type: "button" },
        el("span", { class: "tuer-innen", "aria-hidden": "true" }, el("span", { class: "herz", text: "♥" })),
        el("span", { class: "tuer-front" }, el("span", { class: "zahl", text: String(tag) }))
      );
      if (offen.has(tag) && freigeschaltet(tag) && TUERCHEN[tag]) {
        tuer.classList.add("offen");
        innenFuellen(tuer, tag);
      }
      if (istHeute(tag)) tuer.classList.add("heute");
      tuer.addEventListener("click", () => tuerKlick(tag, tuer));
      k.append(tuer);
    });
  }

  // Vorschau im geöffneten Türchen:
  // 1. "vorschaubild" aus inhalte.js, 2. sonst das Bild, 3. sonst ein Standbild aus dem Video,
  // 4. sonst ein Symbol passend zum Typ
  const SPIEL_TYPEN = ["bildquiz", "emojiquiz", "wordle", "puzzle", "memory", "galgen", "hitster"];
  const SYMBOLE = { playlist: "🎶", emojiquiz: "❓", nachricht: "♥", gutschein: "🎟️", raetsel: "❓", video: "▶", foto: "♥" };
  // Gezeichnete Mini-Karte mit 💜-Pin als Vorschaubild für das Bild-Quiz
  const KARTEN_VORSCHAU = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" viewBox="0 0 200 240">
<rect width="200" height="240" fill="#f2efe9"/>
<path d="M-10 40 C40 30 70 70 120 60 S190 20 220 35 L220 0 L-10 0Z" fill="#d6ecc9"/>
<path d="M130 170 q30 -10 50 10 q10 30 -20 45 q-35 5 -40 -20 q-5 -25 10 -35z" fill="#d6ecc9"/>
<path d="M-10 150 C30 140 50 180 90 175 S150 210 210 200" fill="none" stroke="#aad3df" stroke-width="16" stroke-linecap="round"/>
<g fill="none" stroke="#ffffff" stroke-linecap="round">
<path d="M-10 95 L210 120" stroke-width="10"/><path d="M60 -10 L85 250" stroke-width="10"/>
<path d="M150 -10 C140 80 160 150 140 250" stroke-width="7"/><path d="M-10 215 L210 225" stroke-width="6"/>
<path d="M0 60 L70 70 M100 20 L180 100 M20 130 L60 120 M100 140 L180 150 M110 240 L120 180" stroke-width="4"/>
</g>
<g fill="none" stroke="#e6ddd0" stroke-linecap="round" stroke-width="1.5">
<path d="M-10 95 L210 120"/><path d="M60 -10 L85 250"/>
</g>
<ellipse cx="102" cy="138" rx="18" ry="5" fill="rgba(0,0,0,.18)"/>
<path d="M102 136 C102 136 72 104 72 84 A30 30 0 0 1 132 84 C132 104 102 136 102 136Z" fill="#ffffff" stroke="rgba(0,0,0,.15)" stroke-width="1.5"/>
<path d="M102 102 C 90 93 82 86 82 78 A9.5 9.5 0 0 1 102 73 A9.5 9.5 0 0 1 122 78 C122 86 114 93 102 102Z" fill="#a259d9"/>
<path d="M89 76 a5 5 0 0 1 6 -4" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="2.5" stroke-linecap="round"/>
</svg>`);

  // Gezeichnetes Mini-Wordle (ohne Buchstaben, verrät nichts) als Vorschaubild
  const WORDLE_VORSCHAU = "data:image/svg+xml;charset=utf-8," + encodeURIComponent((() => {
    const f = { g: "#5a9e6f", l: "#c9b458", x: "#8d8792", l0: "#fbf8fc" };
    const reihen = ["xlxxgx", "lxgxgx", "gggggg", "000000"];
    let r = "";
    reihen.forEach((z, y) => [...z].forEach((c, x) => {
      const leer = c === "0";
      r += `<rect x="${14 + x * 29.5}" y="${46 + y * 38}" width="25" height="32" rx="4" fill="${leer ? f.l0 : f[c]}" ${leer ? 'stroke="#d9d0e0" stroke-width="2"' : ""}/>`;
    }));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" viewBox="0 0 200 240"><rect width="200" height="240" fill="#f6f1f8"/>${r}</svg>`;
  })());

  // Galgenmännchen: 10 Striche, einer pro falschem Buchstaben
  const GALGEN_TEILE = [
    "M20 188 H150", "M48 188 V14", "M48 14 H134 M48 46 L80 14", "M134 14 V40",
    "M134 40 a17 17 0 1 1 -0.1 0", "M134 74 V128", "M134 86 L110 108", "M134 86 L158 108", "M134 128 L114 162", "M134 128 L154 162",
  ];
  const GALGEN_VORSCHAU = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><rect width="200" height="240" fill="#f6f1f8"/><g transform="translate(10 8)" fill="none" stroke="#7b3fa0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="${GALGEN_TEILE.slice(0, 7).join(" ")}"/><path d="M14 218 h24 M52 218 h24 M90 218 h24 M128 218 h24" stroke-width="5"/></g></svg>`);

  function innenFuellen(tuer, tag) {
    const i = TUERCHEN[tag];
    const innen = tuer.querySelector(".tuer-innen");
    if (!i || innen.dataset.gefuellt) return;
    innen.dataset.gefuellt = "1";
    const symbol = () => { innen.classList.remove("mit-bild"); innen.textContent = SYMBOLE[i.typ] || "♥"; };
    const bild = i.vorschaubild || i.bild || (i.typ === "bildquiz" ? KARTEN_VORSCHAU : null) || (i.typ === "wordle" ? WORDLE_VORSCHAU : null) || (i.typ === "galgen" ? GALGEN_VORSCHAU : null);
    let medium;
    if (bild) {
      medium = el("img", { src: bild, alt: "", loading: "lazy", decoding: "async" });
    } else if (i.video) {
      medium = el("video", { src: i.video + "#t=0.5", muted: "", playsinline: "", preload: "metadata", tabindex: "-1" });
      medium.muted = true;
    } else {
      symbol();
      return;
    }
    medium.addEventListener("error", symbol);
    innen.replaceChildren(medium);
    if (i.video && !SPIEL_TYPEN.includes(i.typ)) innen.append(el("span", { class: "play-zeichen", text: "▶" }));
    innen.classList.add("mit-bild");
  }

  // Finale (Türchen 24): eigene Seite im Ordner finale/. Der Gutschein liegt in der Wallet, sobald das Ticket gelocht ist.
  const finaleGelocht = () => (lies(P + "finale", null) || {}).gelocht === true;
  function finaleAdresse(i) {
    const q = new URLSearchParams();
    if (TESTMODUS) q.set("test", "1");
    if (params.get("datum")) q.set("datum", params.get("datum"));
    if (P !== "advent-") q.set("p", P);
    return i.seite + (q.size || String(q) ? `?${q}` : "");
  }
  // Große Dateien schon holen, solange sie noch auf dem Kalender ist
  function finaleVorladen() {
    const i = TUERCHEN[24];
    if (!i || i.typ !== "finale" || !freigeschaltet(24)) return;
    setTimeout(() => ["js/drei.js", "js/welt.js", "daten/stadt.json", "daten/haeuser.json", "clips/fotos.jpg", "ton/reise.mp3"]
      .reduce((v, f) => v.then(() => fetch(i.seite + f).then((r) => r.blob())).catch(() => {}), Promise.resolve()), 1500);
  }
  let zumFinale = false;
  addEventListener("pageshow", (e) => { if (e.persisted && zumFinale) location.reload(); });

  function tuerKlick(tag, tuer) {
    if (!freigeschaltet(tag)) {
      tuer.classList.remove("wackeln");
      void tuer.offsetWidth;
      tuer.classList.add("wackeln");
      const n = tageBis(tag);
      toast(n === 1 ? `Noch 1 Tag bis Türchen ${tag} 💜` : `Geduld! Noch ${n} Tage bis Türchen ${tag} 💜`);
      return;
    }
    const inhalt = TUERCHEN[tag];
    if (!inhalt) {
      toast("Hier wird noch gebastelt… schau später nochmal vorbei 💜");
      return;
    }
    if (zoomLaeuft) return;
    const ersteMal = !tuer.classList.contains("offen");
    ton.zoom();
    if (ersteMal) {
      innenFuellen(tuer, tag);
      tuer.classList.add("offen");
      offen.add(tag);
      schreib(SPEICHER.offen, [...offen]);
      untertitelSetzen();
      walletBauen();
      playlistLeisteBauen();
    }
    // Begrüßungsvideo läuft bei jedem Öffnen
    const istVideo = !!inhalt.video;
    const istFinale = inhalt.typ === "finale";
    if (istVideo) vollbildVorbereiten(inhalt);
    // Beim ersten Mal erst die Tür aufgehen lassen, dann reinzoomen
    reinZoomen(tuer, ersteMal ? 550 : 60, istVideo || istFinale).then(() => {
      if (istFinale) { zumFinale = true; location.href = finaleAdresse(inhalt); return; }
      if (istVideo) vollbildStarten(tag, inhalt);
      else karteZeigen(tag, inhalt);
      portalAusblenden();
    });
  }

  // ---------- Zoom ins Türchen (Kamera fliegt hinein) ----------
  let zoomLaeuft = false;
  const portal = $("#portal");
  const appEl = $("#app");
  const ZOOM_MS = 800;

  // ---------- Kalender als Bild zeichnen ----------
  // Für den Zoom wird der Kalender einmal auf eine Leinwand gemalt.
  // Gezoomt wird dann nur dieses eine Bild: das schafft jedes Handy flüssig.
  const zoomBild = $("#zoom-bild");
  const hgBild = new Image();

  function rundesRechteck(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function bildFuellen(ctx, quelle, x, y, w, h) {
    const bw = quelle.naturalWidth || quelle.videoWidth || quelle.width;
    const bh = quelle.naturalHeight || quelle.videoHeight || quelle.height;
    if (!bw || !bh) return false;
    const f = Math.max(w / bw, h / bh);
    const sw = w / f, sh = h / f;
    try { ctx.drawImage(quelle, (bw - sw) / 2, (bh - sh) / 2, sw, sh, x, y, w, h); return true; } catch { return false; }
  }

  function hintergrundMalen(ctx, W, H) {
    const thema = document.body.dataset.theme;
    const hg = $("#hintergrund");
    let g;
    if (thema === "foto" && !hg.classList.contains("kein-foto") && hgBild.complete && hgBild.naturalWidth) {
      bildFuellen(ctx, hgBild, 0, 0, W, H);
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(.35, "rgba(0,0,0,.1)"); g.addColorStop(1, "rgba(0,0,0,.35)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      return;
    }
    const radial = (x, y, stopps) => {
      g = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.hypot(W, H));
      stopps.forEach(([p, c]) => g.addColorStop(p, c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    if (thema === "warm") radial(.5, 0, [[0, "#a3302b"], [.55, "#6b1717"], [1, "#4a0f0f"]]);
    else if (thema === "elegant") { ctx.fillStyle = "#10260a"; ctx.fillRect(0, 0, W, H); }
    else if (thema === "nacht") {
      g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#031a36"); g.addColorStop(.6, "#0b1a3f"); g.addColorStop(1, "#1b2350");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else radial(.3, .15, [[0, "#9a4152"], [.45, "#5a2232"], [1, "#2a1018"]]);
  }

  function textMalen(ctx, el) {
    if (!el || el.hidden || !el.textContent.trim()) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.fillStyle = cs.color;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    const zeilenHoehe = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    // Zeilen so umbrechen wie auf der Seite
    const woerter = el.textContent.trim().split(/\s+/);
    const zeilen = [];
    let zeile = "";
    woerter.forEach((w) => {
      const probe = zeile ? zeile + " " + w : w;
      if (ctx.measureText(probe).width > r.width + 2 && zeile) { zeilen.push(zeile); zeile = w; } else zeile = probe;
    });
    zeilen.push(zeile);
    const start = r.top + (r.height - zeilen.length * zeilenHoehe) / 2 + zeilenHoehe / 2;
    zeilen.forEach((z, i) => ctx.fillText(z, r.left, start + i * zeilenHoehe));
  }

  function kalenderAlsBild() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight;
    zoomBild.style.width = W + "px";
    zoomBild.style.height = H + "px";
    zoomBild.width = Math.round(W * dpr);
    zoomBild.height = Math.round(H * dpr);
    const ctx = zoomBild.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hintergrundMalen(ctx, W, H);
    textMalen(ctx, $(".kopf h1"));
    textMalen(ctx, $("#untertitel"));
    const hinweis = $("#runter-hinweis");
    if (!hinweis.hidden) textMalen(ctx, hinweis.querySelector(".runter-text"));
    const leiste = $("#tresor-leiste");
    if (!leiste.hidden && leiste.getBoundingClientRect().top < innerHeight) {
      const r = leiste.getBoundingClientRect();
      const ls = getComputedStyle(leiste);
      rundesRechteck(ctx, r.left, r.top, r.width, r.height, parseFloat(ls.borderTopLeftRadius) || 14);
      ctx.fillStyle = ls.backgroundColor; ctx.fill();
      ctx.strokeStyle = ls.borderTopColor; ctx.lineWidth = 1; ctx.stroke();
      textMalen(ctx, leiste.querySelector(".tresor-name"));
      leiste.querySelectorAll(".kachel").forEach((k) => {
        const kr = k.getBoundingClientRect();
        const ks = getComputedStyle(k);
        rundesRechteck(ctx, kr.left, kr.top, kr.width, kr.height, 4);
        ctx.fillStyle = ks.backgroundColor; ctx.fill();
        ctx.font = `${ks.fontWeight} ${ks.fontSize} ${ks.fontFamily}`;
        ctx.fillStyle = ks.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(k.textContent, kr.left + kr.width / 2, kr.top + kr.height / 2 + 1);
      });
    }
    document.querySelectorAll(".kopf .icon-btn").forEach((k) => {
      if (k.hidden) return;
      const r = k.getBoundingClientRect();
      ctx.strokeStyle = getComputedStyle(k).color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(r.left + r.width / 2, r.top + r.height / 2, r.width / 2 - .5, 0, Math.PI * 2); ctx.stroke();
    });

    document.querySelectorAll(".tuer").forEach((tuer) => {
      const r = tuer.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      const front = tuer.querySelector(".tuer-front");
      const fs = getComputedStyle(front);
      const radius = parseFloat(fs.borderTopLeftRadius) || 0;
      if (tuer.classList.contains("offen")) {
        // Offenes Türchen: Inneres mit Vorschaubild oder Symbol
        const innen = tuer.querySelector(".tuer-innen");
        const is = getComputedStyle(tuer);
        ctx.save();
        rundesRechteck(ctx, r.left, r.top, r.width, r.height, radius);
        ctx.clip();
        ctx.fillStyle = is.getPropertyValue("--innen-bg").trim() || "#000";
        ctx.fillRect(r.left, r.top, r.width, r.height);
        const medium = innen.querySelector("img, video");
        if (!(medium && bildFuellen(ctx, medium, r.left, r.top, r.width, r.height))) {
          const ic = getComputedStyle(innen);
          ctx.font = `${ic.fontSize} ${ic.fontFamily}`;
          ctx.fillStyle = ic.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(innen.textContent.trim().slice(0, 2) || "♥", r.left + r.width / 2, r.top + r.height / 2);
        }
        ctx.restore();
        ctx.strokeStyle = is.getPropertyValue("--akzent").trim() || "#fff";
        ctx.lineWidth = 1.5;
        rundesRechteck(ctx, r.left + .75, r.top + .75, r.width - 1.5, r.height - 1.5, radius);
        ctx.stroke();
        return;
      }
      // Geschlossenes Türchen
      rundesRechteck(ctx, r.left, r.top, r.width, r.height, radius);
      ctx.fillStyle = fs.backgroundColor;
      ctx.fill();
      const randBreite = parseFloat(fs.borderTopWidth) || 0;
      if (randBreite) {
        ctx.lineWidth = randBreite;
        ctx.strokeStyle = fs.borderTopColor;
        rundesRechteck(ctx, r.left + randBreite / 2, r.top + randBreite / 2, r.width - randBreite, r.height - randBreite, radius);
        ctx.stroke();
      }
      const zahl = front.querySelector(".zahl");
      const zs = getComputedStyle(zahl);
      ctx.font = `${zs.fontWeight} ${zs.fontSize} ${zs.fontFamily}`;
      ctx.fillStyle = zs.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(zahl.textContent, r.left + r.width / 2, r.top + r.height / 2 + 1);
    });
    return true;
  }

  function reinZoomen(tuer, verzoegerung, dunkel) {
    return new Promise((fertig) => {
      if (reduziert) { fertig(); return; }
      zoomLaeuft = true;
      setTimeout(() => {
        schnee.pausieren();
        const r = tuer.getBoundingClientRect();
        let mitBild = false;
        try { mitBild = kalenderAlsBild(); } catch { mitBild = false; }

        portal.className = "portal" + (dunkel ? " dunkel" : "");
        portal.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;`;
        portal.hidden = false;
        const sx = innerWidth / r.width, sy = innerHeight / r.height;

        if (mitBild) {
          // Echten Kalender verstecken, nur das Bild wird gezoomt
          zoomBild.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
          zoomBild.className = "zoom-bild";
          zoomBild.hidden = false;
          appEl.style.visibility = "hidden";
        } else {
          const a = appEl.getBoundingClientRect();
          appEl.style.transformOrigin = `${r.left + r.width / 2 - a.left}px ${r.top + r.height / 2 - a.top}px`;
        }

        requestAnimationFrame(() => requestAnimationFrame(() => {
          portal.style.transform = `translate(${-r.left}px, ${-r.top}px) scale(${sx}, ${sy})`;
          portal.classList.add("gross");
          if (mitBild) zoomBild.classList.add("rein");
          else appEl.classList.add("reinzoom");
        }));

        setTimeout(() => {
          if (mitBild) {
            zoomBild.hidden = true;
            zoomBild.className = "zoom-bild";
            appEl.style.visibility = "";
          } else {
            appEl.classList.add("ohne-uebergang");
            appEl.classList.remove("reinzoom");
            void appEl.offsetWidth;
            appEl.classList.remove("ohne-uebergang");
          }
          schnee.weiter();
          zoomLaeuft = false;
          fertig();
        }, ZOOM_MS + 40);
      }, verzoegerung);
    });
  }

  function portalAusblenden() {
    if (portal.hidden) return;
    portal.classList.add("weg");
    setTimeout(() => { portal.hidden = true; portal.className = "portal"; portal.style.cssText = ""; }, 450);
  }

  function rausZoomen() {
    if (reduziert) return;
    appEl.classList.remove("rauszoom");
    void appEl.offsetWidth;
    appEl.classList.add("rauszoom");
    setTimeout(() => appEl.classList.remove("rauszoom"), 700);
  }

  // ---------- Video im Vollbild ----------
  const vb = $("#vollbild");
  const vbVideo = $("#vollbild-video");
  const vbTon = $("#vollbild-ton");
  const vbBalken = $("#vollbild-balken");
  let vbAktiv = false, vbTag = null, vbInhalt = null, vbPhase = "start";

  const vbLaden = $("#vollbild-laden");

  // Video und Standbild schon vorher laden, damit beim Öffnen nichts schwarz bleibt
  const videoDatei = (i, phase) => (phase === "ende" ? i.videoEnde : phase === "mitte" ? i.videoMitte : i.video);
  // phase "mitte": zweites Video vor der Gutschein-Karte (nach der Karte mit "zwischenText")
  // phase "extra": zusätzliches Video (z. B. vom Konzert), danach einfach zurück zur Karte
  function videoQuelleSetzen(i, phase = "start") {
    const datei = videoDatei(i, phase);
    const ziel = new URL(datei, location.href).href;
    if (vbVideo.src !== ziel) {
      vbVideo.preload = "auto";
      vbVideo.src = datei;
      vbVideo.load();
    }
    const standbild = phase === "ende" ? i.videobildEnde : phase === "mitte" ? i.videobildMitte : (i.videobild || i.vorschaubild);
    if (standbild) {
      vbVideo.poster = standbild;
      vb.style.backgroundImage = `url("${standbild}")`;
      new Image().src = standbild;
    } else {
      vbVideo.removeAttribute("poster");
      vb.style.backgroundImage = "";
    }
  }

  function videoVorladen() {
    const tage = Object.keys(TUERCHEN).map(Number).filter((t) => TUERCHEN[t].video && freigeschaltet(t)).sort((a, b) => a - b);
    if (!tage.length) return;
    const heute = jetzt.getMonth() === 11 ? jetzt.getDate() : 0;
    const tag = tage.includes(heute) ? heute : (tage.find((t) => !offen.has(t)) || tage[tage.length - 1]);
    videoQuelleSetzen(TUERCHEN[tag]);
  }

  vbVideo.addEventListener("waiting", () => { if (vbAktiv) vbLaden.hidden = false; });
  vbVideo.addEventListener("playing", () => { vbLaden.hidden = true; });

  function vollbildVorbereiten(i, phase = "start") {
    vbAktiv = false;
    videoQuelleSetzen(i, phase);
    vbVideo.muted = false;
    vbVideo.volume = 0;
    // Noch während des Antippens einmal anspielen: so erlaubt auch das iPhone später den Ton
    vbVideo.play().then(() => {
      if (!vbAktiv) { vbVideo.pause(); vbVideo.currentTime = 0; }
    }).catch(() => {});
  }

  function vollbildStarten(tag, i, phase = "start") {
    vbTag = tag; vbInhalt = i; vbPhase = phase; vbAktiv = true;
    vbBalken.style.width = "0%";
    vbTon.hidden = true;
    vbLaden.hidden = vbVideo.readyState >= 3;
    vb.style.transform = vb.style.transition = vb.style.transformOrigin = vb.style.borderRadius = "";
    vb.classList.remove("weg");
    vb.hidden = false;
    try {
      const d = document.documentElement;
      const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: "hide" }) : null;
      if (p) p.catch(() => {});
    } catch {}
    try { vbVideo.currentTime = 0; } catch {}
    vbVideo.volume = 1;
    vbVideo.muted = false;
    musik.leise();
    vbVideo.play().catch(() => {
      // Browser blockiert Ton: stumm starten und Knopf anbieten
      vbVideo.muted = true;
      vbVideo.play().catch(() => {});
      vbTon.hidden = false;
    });
  }

  function vollbildBeenden() {
    if (!vbAktiv) return;
    vbAktiv = false;
    vbVideo.pause();
    musik.laut();
    try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {}
    // Zweites Video: Buchstabe in den Tresor, Video schrumpft in die Karte
    if (vbPhase === "ende") { tresorSammeln(vbTag); nachVideoZeigen(vbTag, vbInhalt); return; }
    if (vbPhase === "extra") { vb.classList.add("weg"); setTimeout(() => { vb.hidden = true; }, 450); return; }
    vb.classList.add("weg");
    setTimeout(() => { vb.hidden = true; }, 450);
    if (vbPhase === "mitte") {
      startGesehen.add(vbTag);
      schreib(SPEICHER.startGesehen, [...startGesehen]);
      karteZeigen(vbTag, vbInhalt);
      return;
    }
    // Gutschein mit Zwischenkarte: nach dem Begrüßungsvideo erst die Spannung, dann das zweite Video
    if (vbInhalt.videoMitte && !startGesehen.has(vbTag)) { zwischenKarteZeigen(vbTag, vbInhalt); return; }
    // Begrüßungsvideo eines Spiel-Türchens: danach kommt die Karte mit dem Spiel
    // (auch ohne zweites Video, dann kommt Buchstabe/Hinweis nach dem Spiel)
    if (hatEndVideo(vbInhalt) || SPIEL_TYPEN.includes(vbInhalt.typ)) {
      startGesehen.add(vbTag);
      schreib(SPEICHER.startGesehen, [...startGesehen]);
      karteZeigen(vbTag, vbInhalt);
      return;
    }
    // Gutschein und Playlist: erst die Karte, Buchstabe/Hinweis danach über „Weiter“
    if (vbInhalt.typ === "gutschein" || vbInhalt.typ === "playlist") { karteZeigen(vbTag, vbInhalt); return; }
    const neu = tresorSammeln(vbTag);
    if ((vbInhalt.buchstabe || vbInhalt.hinweis) && neu) abschlussZeigen(vbTag, vbInhalt);
    else if (vbInhalt.titel || vbInhalt.text) karteZeigen(vbTag, vbInhalt);
    else rausZoomen();
  }

  function videoAbspielen(tag, i, phase = "start") {
    $("#tuerchen-overlay").hidden = true;
    karteEntfernen();
    vollbildVorbereiten(i, phase);
    vollbildStarten(tag, i, phase);
  }

  // Karte fliegt weg, danach startet das Video der angegebenen Phase
  function karteWegUndVideo(tag, i, phase) {
    ton.zoom();
    vollbildVorbereiten(i, phase);
    const o = $("#tuerchen-overlay");
    o.classList.add("zoom-weg");
    setTimeout(() => {
      o.hidden = true;
      o.classList.remove("zoom-weg");
      karteEntfernen();
      vollbildStarten(tag, i, phase);
    }, reduziert ? 0 : 520);
  }

  // Kleine Karte zwischen zwei Videos (z. B. „Trommelwirbel …“)
  function zwischenKarteZeigen(tag, i) {
    const c = $("#karte-inhalt");
    c.innerHTML = "";
    const w = el("button", { class: "btn weiter", type: "button", text: TEXTE.weiterZumVideo });
    w.addEventListener("click", () => karteWegUndVideo(tag, i, "mitte"), { once: true });
    c.append(el("p", { class: "tag-label", text: `${tag}. Dezember` }),
      el("h2", { class: "gm-vorende", text: i.zwischenText || "" }), el("div", { class: "spiel-unten" }, w));
    overlayOeffnen("#tuerchen-overlay");
  }

  // Spiel geschafft: Zoom-Sound, Karte fliegt weg, zweites Video. Ohne zweites Video gleich der Buchstabe.
  function spielEnde(tag, i) {
    gespielt.add(tag);
    schreib(SPEICHER.gespielt, [...gespielt]);
    if (!hatEndVideo(i)) { tresorSammeln(tag); abschlussZeigen(tag, i); return; }
    karteWegUndVideo(tag, i, "ende");
  }

  vbVideo.addEventListener("ended", vollbildBeenden);
  vbVideo.addEventListener("timeupdate", () => {
    if (vbVideo.duration) vbBalken.style.width = `${(vbVideo.currentTime / vbVideo.duration) * 100}%`;
  });
  vbVideo.addEventListener("click", () => { vbVideo.paused ? vbVideo.play().catch(() => {}) : vbVideo.pause(); });
  $("#vollbild-zu").addEventListener("click", vollbildBeenden);
  vbTon.addEventListener("click", () => { vbVideo.muted = false; vbTon.hidden = true; });

  // ---------- Textfeld anzeigen ----------
  function karteZeigen(tag, i) {
    const c = $("#karte-inhalt");
    c.innerHTML = "";
    const teile = [el("p", { class: "tag-label", text: `${tag}. Dezember` })];
    const zuerst = hatEndVideo(i);
    if (i.video && !SPIEL_TYPEN.includes(i.typ)) {
      const nochmal = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      nochmal.addEventListener("click", () => videoAbspielen(tag, i, i.videoMitte ? "mitte" : "start"));
      teile.push(nochmal);
    } else if (i.bild) {
      teile.push(el("img", { src: i.bild, alt: i.titel || "", loading: "lazy" }));
    }
    // Ohne Video kommt der Buchstabe gleich beim Öffnen in den Tresor (beim Gutschein erst nach „Weiter“)
    if (!i.video && i.typ !== "gutschein" && i.typ !== "playlist") tresorSammeln(tag);

    // Knopf unter dem Spiel: beim ersten Mal weiter, danach das zweite Video nochmal ansehen
    const videoKnopf = () => {
      const schonGesehen = gespielt.has(tag) && (gesammelt.has(tag) || !(i.buchstabe || i.hinweis));
      const k = el("button", { class: schonGesehen ? "btn btn-leise weiter" : "btn weiter", type: "button",
        text: schonGesehen ? TEXTE.videoNochmal : TEXTE.weiter });
      k.addEventListener("click", () => (schonGesehen ? videoAbspielen(tag, i, "ende") : spielEnde(tag, i)));
      return k;
    };

    if (i.typ === "gutschein") {
      teile.push(el("div", { class: "gutschein" },
        el("p", { class: "gutschein-label", text: "GUTSCHEIN" }),
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null
      ));
      teile.push(el("p", { class: "text gutschein-hinweis", text: TEXTE.gutscheinInWallet }));
      const knoepfe = el("div", { class: "zeile abschluss-knoepfe" });
      // Liegt noch ein Buchstabe/Hinweis bereit, geht's mit „Weiter“ dorthin
      if (hatTresorInhalt(tag) && !gesammelt.has(tag)) {
        const w = el("button", { class: "btn", type: "button", text: TEXTE.weiter });
        // Mit zweitem Video: erst das Video, danach der Hinweis
        w.addEventListener("click", () => { if (hatEndVideo(i)) spielEnde(tag, i); else { tresorSammeln(tag); abschlussZeigen(tag, i); } });
        knoepfe.append(w);
      } else if (i.bonusVideo) {
        // Später nochmal geöffnet: so kommt sie wieder zum Bonus-Video
        const w = el("button", { class: "btn", type: "button", text: TEXTE.weiter });
        w.addEventListener("click", () => { abschlussZeigen(tag, i); $("#tuerchen-overlay .karte").scrollTop = 0; });
        knoepfe.append(w);
      }
      if (knoepfe.childElementCount) teile.push(knoepfe);
      walletBauen();
    } else if (i.typ === "bildquiz") {
      teile.push(bildquizBauen(tag, i));
    } else if (i.typ === "emojiquiz") {
      teile.push(emojiquizBauen(tag, i));
    } else if (i.typ === "wordle") {
      teile.push(wordleBauen(tag, i));
    } else if (i.typ === "puzzle") {
      teile.push(puzzleBauen(tag, i));
    } else if (i.typ === "memory") {
      teile.push(memoryBauen(tag, i));
    } else if (i.typ === "galgen") {
      teile.push(galgenBauen(tag, i));
    } else if (i.typ === "hitster") {
      teile.push(hitsterBauen(tag, i));
    } else if (i.typ === "playlist") {
      teile.push(playlistBauen(tag, i));
    } else if (i.typ === "raetsel") {
      const geloest = zuerst && gespielt.has(tag);
      const loesung = el("p", { class: "loesung", text: i.loesung || "" });
      loesung.hidden = !geloest;
      const unten = el("div", { class: "spiel-unten" });
      if (geloest) unten.append(videoKnopf());
      const knopf = el("button", { class: "btn", type: "button", text: TEXTE.aufloesung, style: "margin-top:16px" });
      knopf.addEventListener("click", () => {
        loesung.hidden = false;
        knopf.remove();
        if (zuerst) {
          unten.append(videoKnopf());
          unten.firstChild.scrollIntoView({ behavior: reduziert ? "auto" : "smooth", block: "nearest" });
        }
      });
      teile.push(el("h2", { text: i.titel || "Rätsel" }), el("p", { class: "text", text: i.frage || "" }));
      if (!geloest) teile.push(knopf);
      teile.push(loesung, unten);
    } else {
      if (i.titel) teile.push(el("h2", { text: i.titel }));
      if (i.text) teile.push(el("p", { class: "text", text: i.text }));
      if (zuerst) teile.push(el("div", { class: "spiel-unten" }, videoKnopf()));
    }
    c.append(...teile);
    overlayOeffnen("#tuerchen-overlay");
  }

  // ---------- Bild-Quiz mit Karte (wie TimeGuessr) ----------
  // Leaflet (Kartenbibliothek) wird erst geladen, wenn ein Quiz geöffnet wird
  let leafletVersprechen = null;
  function leafletLaden() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletVersprechen) return leafletVersprechen;
    leafletVersprechen = new Promise((ok, fehler) => {
      document.head.append(el("link", { rel: "stylesheet", href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", crossorigin: "" }));
      const s = el("script", { src: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", crossorigin: "" });
      s.onload = () => (window.L ? ok(window.L) : fehler());
      s.onerror = () => { leafletVersprechen = null; s.remove(); fehler(); };
      document.head.append(s);
    });
    return leafletVersprechen;
  }

  let aktiveKarte = null;
  function karteEntfernen() {
    if (aktiveKarte) { try { aktiveKarte.remove(); } catch {} aktiveKarte = null; }
  }

  // Luftlinie in km
  function entfernungKm([a1, o1], [a2, o2]) {
    const r = Math.PI / 180;
    const h = Math.sin((a2 - a1) * r / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin((o2 - o1) * r / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  const tageZahl = (d) => { const [j, m, t] = d.split("-").map(Number); return Date.UTC(j, m - 1, t) / 86400000; };
  function abstandText(km) {
    if (km < 1) return `${Math.round(km * 1000 / 10) * 10} m`;
    return `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km)} km`;
  }
  function ergebnisZeilen(runde, tipp) {
    const km = tipp.ort ? entfernungKm(tipp.ort, runde.ort) : null;
    const tage = tageZahl(tipp.datum) - tageZahl(runde.datum);
    return el("div", { class: "bq-ergebnis" },
      km === null ? null : el("p", { class: km < 0.15 ? "treffer" : "" }, el("span", { class: "bq-symbol", text: "📍" }),
        document.createTextNode(km < 0.15 ? TEXTE.bqOrtTreffer : TEXTE.bqOrtDaneben(abstandText(km)))),
      el("p", { class: tage === 0 ? "treffer" : "" }, el("span", { class: "bq-symbol", text: "📅" }),
        document.createTextNode(tage === 0 ? TEXTE.bqTagTreffer : TEXTE.bqTagDaneben(Math.abs(tage), tage < 0)))
    );
  }
  const datumDeutsch = (d) => { const [j, m, t] = d.split("-"); return `${t}.${m}.${j}`; };

  function bildquizBauen(tag, i) {
    const box = el("div", { class: "bq" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const runden = i.runden || [];
    const N = runden.length;
    // Ändern sich die Runden, startet das Quiz neu
    const schluessel = `${SPEICHER.bildquiz}-${tag}-${runden.map((r) => r.datum).join("_")}`;
    const tipps = lies(schluessel, []);
    const start = i.kartenStart || [51.2, 10.4, 5];

    const symbolTipp = () => window.L.divIcon({ className: "bq-nadel", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] });
    const symbolLoesung = () => window.L.divIcon({ className: "bq-loesung", html: "💜", iconSize: [34, 34], iconAnchor: [17, 17] });
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };

    // Karte in einen Kasten setzen. Klappt das Laden nicht, gibt es einen Knopf zum Wiederholen.
    function karteIn(kasten, fertig, beiFehler) {
      karteEntfernen();
      kasten.classList.add("laedt");
      leafletLaden().then((L) => {
        if (!kasten.isConnected) return;
        kasten.classList.remove("laedt");
        const karte = L.map(kasten, { zoomControl: true, attributionControl: true, tap: true }).setView([start[0], start[1]], start[2]);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(karte);
        aktiveKarte = karte;
        // Die Karte steckt in einer aufploppenden Karte: Größe nach der Animation neu messen
        setTimeout(() => karte.invalidateSize(), 480);
        fertig(L, karte);
      }).catch(() => {
        kasten.classList.remove("laedt");
        const nochmal = el("button", { class: "btn btn-leise", type: "button", text: TEXTE.bqNochmal });
        nochmal.addEventListener("click", () => { kasten.replaceChildren(); karteIn(kasten, fertig, beiFehler); });
        kasten.replaceChildren(el("div", { class: "bq-fehler" }, el("p", { text: TEXTE.bqKarteFehler }), nochmal));
        if (beiFehler) beiFehler();
      });
    }

    // Nadeln und Linie einer Runde auf eine Karte setzen
    function paarZeichnen(L, karte, r, t) {
      L.marker(r.ort, { icon: symbolLoesung(), keyboard: false }).addTo(karte);
      if (!t.ort) return [r.ort];
      L.marker(t.ort, { icon: symbolTipp(), keyboard: false }).addTo(karte);
      L.polyline([t.ort, r.ort], { color: "#7b3fa0", weight: 3, dashArray: "6 8" }).addTo(karte);
      return [t.ort, r.ort];
    }
    function einpassen(L, karte, punkte) {
      setTimeout(() => {
        if (punkte.length > 1) karte.fitBounds(L.latLngBounds(punkte), { padding: [36, 36], maxZoom: 15 });
        else karte.setView(punkte[0], 14);
      }, 520);
    }

    // 1. Einleitung
    function einleitung() {
      let nochmal = null;
      if (i.video) {
        nochmal = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
        nochmal.addEventListener("click", () => videoAbspielen(tag, i, "start"));
      }
      setze(
        nochmal,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(TEXTE.weiter, () => { rundeZeigen(0); nachOben(); })
      );
    }

    // 2. Rätsel einer Runde
    function rundeZeigen(n) {
      const r = runden[n];
      let nadel = null, ohneKarte = false;
      const kasten = el("div", { class: "bq-karte" });
      const datum = el("input", { type: "date", class: "bq-datum-feld", max: new Date().toISOString().slice(0, 10) });
      const abgeben = el("button", { class: "btn weiter", type: "button", text: TEXTE.bqAbgeben });
      const hinweis = el("p", { class: "bq-fehlt", text: TEXTE.bqFehlt });
      hinweis.hidden = true;
      setze(
        el("p", { class: "bq-runde", text: TEXTE.bqRunde(n + 1, N) }),
        el("img", { src: r.bild, alt: "", class: "bq-bild" }),
        el("p", { class: "bq-anleitung", text: TEXTE.bqOrt }),
        kasten,
        el("div", { class: "bq-unten" }, el("label", { class: "bq-datum" }, el("span", { text: TEXTE.bqDatum }), datum), hinweis, abgeben)
      );
      karteIn(kasten, (L, karte) => {
        karte.on("click", (e) => {
          if (nadel) nadel.setLatLng(e.latlng);
          else nadel = L.marker(e.latlng, { icon: symbolTipp(), draggable: true, keyboard: false }).addTo(karte);
          hinweis.hidden = true;
        });
      }, () => { ohneKarte = true; }); // Notausgang: ohne Karte zählt nur das Datum
      datum.addEventListener("change", () => { hinweis.hidden = true; });
      abgeben.addEventListener("click", () => {
        if ((!nadel && !ohneKarte) || !datum.value) { hinweis.hidden = false; return; }
        const p = nadel ? nadel.getLatLng() : null;
        tipps[n] = { ort: p ? [p.lat, p.lng] : null, datum: datum.value };
        schreib(schluessel, tipps);
        ergebnisZeigen(n);
        nachOben();
      });
    }

    // 3. Auswertung einer Runde
    function ergebnisZeigen(n) {
      const r = runden[n];
      const kasten = el("div", { class: "bq-karte bq-karte-klein" });
      setze(
        el("p", { class: "bq-runde", text: TEXTE.bqRunde(n + 1, N) }),
        el("div", { class: "bq-zeile" }, el("img", { src: r.bild, alt: "" }), ergebnisZeilen(r, tipps[n])),
        kasten,
        el("p", { class: "bq-richtig", text: `💜 ${datumDeutsch(r.datum)}` }),
        r.text ? el("p", { class: "bq-satz", text: r.text }) : null,
        knopf(TEXTE.weiter, () => { if (n + 1 < N) rundeZeigen(n + 1); else uebersichtZeigen(); nachOben(); })
      );
      karteIn(kasten, (L, karte) => einpassen(L, karte, paarZeichnen(L, karte, r, tipps[n])));
    }

    // 4. Übersicht aller Runden
    function uebersichtZeigen() {
      const kasten = el("div", { class: "bq-karte bq-karte-klein" });
      const liste = el("div", { class: "bq-liste" });
      runden.forEach((r, n) => {
        if (!tipps[n]) return;
        liste.append(el("div", { class: "bq-zeile" },
          el("img", { src: r.bild, alt: "" }),
          el("div", {}, el("p", { class: "bq-runde", text: TEXTE.bqRunde(n + 1, N) }), ergebnisZeilen(r, tipps[n]))));
      });
      // Schon einmal durchgespielt: zusätzlich „Nochmal spielen“
      const nochmalSpielen = gespielt.has(tag) ? knopf(TEXTE.nochmalSpielen, () => {
        tipps.length = 0;
        schreib(schluessel, tipps);
        rundeZeigen(0);
        nachOben();
      }, true) : null;
      setze(
        el("h3", { class: "bq-titel", text: TEXTE.bqErgebnisTitel }), kasten, liste,
        knopf(TEXTE.weiter, () => spielEnde(tag, i)),
        nochmalSpielen
      );
      karteIn(kasten, (L, karte) => {
        const punkte = [];
        runden.forEach((r, n) => { if (tipps[n]) punkte.push(...paarZeichnen(L, karte, r, tipps[n])); });
        if (punkte.length) einpassen(L, karte, punkte);
      });
    }

    const fertigeRunden = runden.filter((_, n) => tipps[n]).length;
    // Bauen, sobald der Kasten auf der Seite steht
    requestAnimationFrame(() => {
      if (fertigeRunden === 0) einleitung();
      else if (fertigeRunden >= N) uebersichtZeigen();
      else rundeZeigen(fertigeRunden);
    });
    return box;
  }


  // ---------- Emoji-Rätsel mit Tipps in Stufen ----------
  // Vergleich ohne Groß/klein, Leerzeichen, Satzzeichen; kleine Tippfehler zählen trotzdem
  const normal = (t) => String(t || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]/g, "");
  function abstand(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let x = 1; x <= a.length; x++) {
      let vorher = d[0]; d[0] = x;
      for (let y = 1; y <= b.length; y++) {
        const tmp = d[y];
        d[y] = Math.min(d[y] + 1, d[y - 1] + 1, vorher + (a[x - 1] === b[y - 1] ? 0 : 1));
        vorher = tmp;
      }
    }
    return d[b.length];
  }
  function antwortPasst(eingabe, erlaubt) {
    const e = normal(eingabe);
    if (e.length < 3) return false;
    return erlaubt.some((w) => {
      const z = normal(w);
      if (!z) return false;
      if (e.includes(z)) return true; // z. B. „am Tegernsee“
      return abstand(e, z) <= (z.length >= 7 ? 2 : 1);
    });
  }

  function emojiquizBauen(tag, i) {
    const box = el("div", { class: "eq" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const stufen = i.stufen || [];
    const erlaubt = [i.loesung, ...(i.erlaubt || [])].filter(Boolean);
    const schluessel = `${SPEICHER.emojiquiz}-${tag}-${normal(i.loesung)}`;
    const stand = Object.assign({ stufe: 0, geloest: false }, lies(schluessel, {}));
    const merken = () => schreib(schluessel, stand);
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    const emojis = (s) => el("p", { class: "eq-emojis", text: s.emojis || "" });
    const fertig = () => { if (!gespielt.has(tag)) spielEnde(tag, i); };
    const hatStory = () => i.story && (i.story.bilder || []).length;

    // 1. Einleitung mit Beispiel
    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); stufeZeigen(); nachOben(); })
      );
    }

    // 2. Eine Stufe: Emojis, bisherige Tipps, Antwortfeld
    function stufeZeigen() {
      const s = stufen[stand.stufe] || stufen[stufen.length - 1] || {};
      const fruehereTipps = stufen.slice(0, stand.stufe).map((x) => x.tipp).filter(Boolean);
      const feld = el("input", { type: "text", class: "eq-feld", placeholder: TEXTE.eqPlatzhalter,
        autocomplete: "off", autocapitalize: "words", spellcheck: "false", enterkeyhint: "done" });
      const meldung = el("p", { class: "eq-meldung", text: TEXTE.eqFalsch });
      meldung.hidden = true;
      const pruefen = el("button", { class: "btn weiter", type: "submit", text: TEXTE.eqPruefen });
      const nicht = el("button", { class: "btn btn-leise weiter", type: "button", text: TEXTE.eqNichtDrauf });
      const form = el("form", { class: "eq-form" }, feld, meldung, pruefen);
      setze(
        el("p", { class: "eq-frage", text: s.text || i.frage || "" }),
        emojis(s),
        fruehereTipps.length ? el("div", { class: "eq-tipps" }, ...fruehereTipps.map((t) => el("p", { text: t }))) : null,
        s.tipp ? el("p", { class: "eq-tipp", text: s.tipp }) : null,
        form,
        el("div", { class: "spiel-unten" }, nicht)
      );
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!feld.value.trim()) { feld.focus(); return; }
        if (antwortPasst(feld.value, erlaubt)) { feld.blur(); geloest(); return; }
        meldung.hidden = false;
        form.classList.remove("eq-wackeln"); void form.offsetWidth; form.classList.add("eq-wackeln");
        feld.select();
      });
      feld.addEventListener("input", () => { meldung.hidden = true; });
      nicht.addEventListener("click", () => {
        if (stand.stufe + 1 < stufen.length) { stand.stufe++; merken(); stufeZeigen(); }
        else { stand.auswahl = true; merken(); auswahlZeigen(); }
        nachOben();
      });
    }

    // 3. Notfall: Auswahl
    function auswahlZeigen() {
      const s = stufen[stufen.length - 1] || {};
      const meldung = el("p", { class: "eq-meldung", text: TEXTE.eqFalsch });
      meldung.hidden = true;
      const liste = el("div", { class: "eq-auswahl" });
      (i.auswahl || []).forEach((a) => {
        const k = el("button", { class: "btn btn-leise", type: "button", text: a });
        k.addEventListener("click", () => {
          if (antwortPasst(a, [i.loesung])) { geloest(); return; }
          k.disabled = true;
          k.classList.add("eq-weg");
          meldung.hidden = false;
        });
        liste.append(k);
      });
      setze(
        el("p", { class: "eq-frage", text: i.auswahlText || "" }),
        emojis(s),
        liste, meldung
      );
    }

    // 4. Gelöst
    function geloest() {
      stand.geloest = true; merken();
      const s = stufen[Math.min(stand.stufe, stufen.length - 1)] || {};
      const schonGespielt = gespielt.has(tag);
      setze(
        emojis(s),
        el("p", { class: "eq-loesung", text: i.loesung || "" }),
        el("p", { class: "eq-richtig", text: i.richtigText || "" }),
        i.nachText ? el("p", { class: "text eq-nach", text: i.nachText }) : null,
        schonGespielt
          ? (hatStory() ? knopf(TEXTE.eqStoryNochmal, () => storyZeigen(i.story, () => {})) : null)
          : knopf(TEXTE.weiter, () => (hatStory() ? storyZeigen(i.story, fertig) : fertig())),
        schonGespielt && hatEndVideo(i) ? el("div", { class: "spiel-unten" }, videoNochmal("ende")) : null
      );
      if (!schonGespielt) herzRegen(box);
    }

    requestAnimationFrame(() => {
      if (stand.geloest) geloest();
      else if (stand.auswahl) auswahlZeigen();
      else if (stand.gestartet) stufeZeigen();
      else einleitung();
    });
    return box;
  }

  // ---------- Wordle (richtig = grün, falsche Stelle = gelb, nicht drin = grau) ----------
  function wordleAuswerten(tipp, wort) {
    const erg = Array(wort.length).fill("x");
    const rest = {};
    [...wort].forEach((b, n) => { if (tipp[n] === b) erg[n] = "g"; else rest[b] = (rest[b] || 0) + 1; });
    [...tipp].forEach((b, n) => { if (erg[n] !== "g" && rest[b]) { erg[n] = "l"; rest[b]--; } });
    return erg;
  }

  // Wortliste wird erst geladen, wenn ein Wordle geöffnet wird. Klappt das nicht, zählt jedes Wort.
  let worteVersprechen = null;
  function worteLaden() {
    if (window.WORDLE_WORTE) return Promise.resolve(window.WORDLE_WORTE);
    if (worteVersprechen) return worteVersprechen;
    worteVersprechen = new Promise((ok) => {
      const s = el("script", { src: "worte.js?v=1" });
      s.onload = () => ok(window.WORDLE_WORTE || null);
      s.onerror = () => { worteVersprechen = null; s.remove(); ok(null); };
      document.head.append(s);
    });
    return worteVersprechen;
  }

  function wordleBauen(tag, i) {
    const wort = String(i.loesung || "").toUpperCase().replace(/[^A-ZÄÖÜ]/g, "");
    const L = wort.length;
    const MAX = i.zeilen || 6;
    // Bekannte Wörter: Wortliste + Extra-Wörter aus inhalte.js + die Lösung
    const extra = new Set([wort, ...(i.extraWorte || []).map((w) => normal(w).toUpperCase())]);
    let bekannt = null;
    worteLaden().then((liste) => { if (liste && liste[L]) bekannt = new Set(liste[L].split(" ")); });
    const istBekannt = (w) => !bekannt || extra.has(w) || bekannt.has(w); // so viele Zeilen sind sichtbar, Versuche sind unbegrenzt
    const box = el("div", { class: "eq wl" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const schluessel = `${SPEICHER.wordle}-${tag}-${wort}`;
    const stand = Object.assign({ gestartet: false, tipps: [], fertig: false, hilfen: 0 }, lies(schluessel, {}));
    const hilfen = i.tipps || [];
    const merken = () => schreib(schluessel, stand);
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    const fertig = () => { if (!gespielt.has(tag)) spielEnde(tag, i); };
    const geloest = () => stand.tipps.includes(wort);
    const hatStory = !!(i.story && (i.story.bilder || []).length);
    let tasteWeg = null;
    const aufraeumen = () => { if (tasteWeg) { document.removeEventListener("keydown", tasteWeg); tasteWeg = null; } };

    // 1. Einleitung
    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        el("div", { class: "wl-legende" },
          el("span", {}, el("i", { class: "wl-g" }), " richtig"),
          el("span", {}, el("i", { class: "wl-l" }), " andere Stelle"),
          el("span", {}, el("i", { class: "wl-x" }), " nicht drin")),
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); spielen(); nachOben(); })
      );
    }

    // Raster bauen: immer MAX Zeilen. Sind alle voll, rutscht alles eins nach oben.
    // spielend = true: die letzte sichtbare Zeile ist die Eingabezeile
    function rasterBauen(aktuell, spielend) {
      const raster = el("div", { class: "wl-raster", style: `--spalten:${L}` });
      const platz = spielend ? MAX - 1 : MAX;
      const sichtbar = stand.tipps.slice(-platz);
      const zeilen = [];
      for (let z = 0; z < MAX; z++) {
        const zeile = el("div", { class: "wl-zeile" });
        const tipp = sichtbar[z];
        const erg = tipp ? wordleAuswerten(tipp, wort) : null;
        for (let n = 0; n < L; n++) {
          const b = tipp ? tipp[n] : (spielend && z === sichtbar.length ? aktuell[n] || "" : "");
          zeile.append(el("span", { class: "wl-kachel" + (erg ? " wl-" + erg[n] + " wl-fix" : b ? " wl-voll" : ""), text: b }));
        }
        zeilen.push(zeile);
        raster.append(zeile);
      }
      return { raster, zeilen, aktiv: sichtbar.length };
    }

    // Tastenfarben aus allen bisherigen Tipps
    function tastenFarben() {
      const farbe = {};
      const rang = { g: 3, l: 2, x: 1 };
      stand.tipps.forEach((t) => wordleAuswerten(t, wort).forEach((e, n) => {
        if (!farbe[t[n]] || rang[e] > rang[farbe[t[n]]]) farbe[t[n]] = e;
      }));
      return farbe;
    }

    // 2. Spielen
    function spielen() {
      let aktuell = "";
      let sperre = false;
      const meldung = el("p", { class: "eq-meldung wl-meldung" });
      const zaehler = el("p", { class: "wl-zaehler" });
      let { raster, zeilen, aktiv } = rasterBauen(aktuell, true);
      const tastatur = el("div", { class: "wl-tastatur" });
      const tasten = {};
      const zaehlerSetzen = () => { zaehler.textContent = TEXTE.wlVersuch(stand.tipps.length + 1); };
      zaehlerSetzen();

      const reihen = ["QWERTZUIOP", "ASDFGHJKL", "+YXCVBNM-"];
      reihen.forEach((r) => {
        const zeile = el("div", { class: "wl-tasten-zeile" });
        [...r].forEach((c) => {
          const spezial = c === "+" || c === "-";
          const t = el("button", { type: "button", class: "wl-taste" + (spezial ? " wl-breit" : ""),
            text: c === "+" ? "OK" : c === "-" ? "⌫" : c, "aria-label": c === "+" ? "Prüfen" : c === "-" ? "Löschen" : c });
          t.addEventListener("click", () => druck(c === "+" ? "ENTER" : c === "-" ? "BACK" : c));
          if (!spezial) tasten[c] = t;
          zeile.append(t);
        });
        tastatur.append(zeile);
      });
      const tastenMalen = () => {
        const f = tastenFarben();
        Object.entries(tasten).forEach(([b, t]) => { t.className = "wl-taste" + (f[b] ? " wl-" + f[b] : ""); });
      };
      tastenMalen();

      const zeileMalen = () => {
        const z = zeilen[aktiv];
        if (!z) return;
        [...z.children].forEach((k, n) => {
          const b = aktuell[n] || "";
          if (k.textContent !== b && b) { k.classList.remove("wl-pop"); void k.offsetWidth; k.classList.add("wl-pop"); }
          k.textContent = b;
          k.classList.toggle("wl-voll", !!b);
        });
      };
      const wackeln = (text) => {
        meldung.replaceChildren(text); meldung.hidden = false;
        const z = zeilen[aktiv];
        if (z) { z.classList.remove("eq-wackeln"); void z.offsetWidth; z.classList.add("eq-wackeln"); }
      };

      // Alle Zeilen voll: oberste Zeile verschwindet, alles rutscht eins nach oben
      function rutschen() {
        sperre = true;
        const hoehe = zeilen[1].offsetTop - zeilen[0].offsetTop;
        const neu = rasterBauen("", true);
        if (reduziert || !hoehe) { raster.replaceWith(neu.raster); ({ raster, zeilen, aktiv } = neu); sperre = false; return; }
        zeilen[0].classList.add("wl-weg");
        setTimeout(() => {
          raster.replaceWith(neu.raster);
          ({ raster, zeilen, aktiv } = neu);
          raster.style.transform = `translateY(${hoehe}px)`;
          zeilen[MAX - 1].style.opacity = "0";
          requestAnimationFrame(() => requestAnimationFrame(() => {
            raster.classList.add("wl-hoch");
            raster.style.transform = "";
            zeilen[MAX - 1].style.opacity = "";
            setTimeout(() => { raster.classList.remove("wl-hoch"); sperre = false; }, 320);
          }));
        }, 220);
      }

      function druck(c) {
        if (sperre || stand.fertig) return;
        meldung.hidden = true;
        if (c === "BACK") { aktuell = aktuell.slice(0, -1); zeileMalen(); return; }
        if (c === "ENTER") {
          if (aktuell.length < L) { wackeln(TEXTE.wlZuKurz(L)); return; }
          if (!istBekannt(aktuell)) { wackeln(TEXTE.wlUnbekannt); return; }
          abschicken();
          return;
        }
        if (aktuell.length < L && /^[A-Z]$/.test(c)) { aktuell += c; zeileMalen(); }
      }

      function abschicken() {
        const z = zeilen[aktiv];
        const erg = wordleAuswerten(aktuell, wort);
        stand.tipps.push(aktuell);
        const richtig = aktuell === wort;
        if (richtig) stand.fertig = true;
        merken();
        aktuell = "";
        sperre = true;
        // Kacheln nacheinander umdrehen
        const schritt = reduziert ? 0 : 260;
        [...z.children].forEach((k, n) => {
          setTimeout(() => { k.classList.add("wl-dreh"); setTimeout(() => { k.classList.add("wl-" + erg[n], "wl-fix"); }, reduziert ? 0 : 180); }, n * schritt);
        });
        setTimeout(() => {
          sperre = false;
          tastenMalen(); zaehlerSetzen();
          if (stand.fertig) { aufraeumen(); setTimeout(ende, 350); return; }
          if (stand.tipps.length >= MAX) rutschen(); else aktiv++;
        }, L * schritt + (reduziert ? 0 : 400));
      }

      aufraeumen();
      tasteWeg = (e) => {
        if (!box.isConnected) { aufraeumen(); return; }
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Enter") { e.preventDefault(); druck("ENTER"); }
        else if (e.key === "Backspace") { e.preventDefault(); druck("BACK"); }
        else if (/^[a-zA-Z]$/.test(e.key)) druck(e.key.toUpperCase());
      };
      document.addEventListener("keydown", tasteWeg);

      // Tipps auf Wunsch, einer nach dem anderen
      const hilfeBox = el("div", { class: "wl-hilfen" });
      const hilfeKnopf = el("button", { type: "button", class: "btn btn-leise wl-hilfe-knopf" });
      const hilfenMalen = () => {
        hilfeBox.replaceChildren(...hilfen.slice(0, stand.hilfen).map((t, n) =>
          el("p", { class: "eq-tipp" }, el("b", { text: TEXTE.wlTipp(n + 1) + " " }), t)));
        hilfeKnopf.textContent = stand.hilfen ? TEXTE.wlNochEinTipp : TEXTE.wlTippHolen;
        hilfeKnopf.hidden = stand.hilfen >= hilfen.length;
      };
      hilfeKnopf.addEventListener("click", () => { stand.hilfen++; merken(); hilfenMalen(); });
      hilfenMalen();

      setze(
        i.frage ? el("p", { class: "eq-frage", text: i.frage }) : null,
        zaehler, raster, meldung, hilfeBox, tastatur,
        hilfen.length ? el("div", { class: "spiel-unten" }, hilfeKnopf) : null
      );
      meldung.hidden = true;
    }

    // 3. Ende (gelöst oder alle Versuche weg)
    function ende() {
      const gewonnen = geloest();
      const schonGespielt = gespielt.has(tag);
      const { raster } = rasterBauen("", false);
      raster.classList.add("wl-klein");
      setze(
        raster,
        gewonnen ? null : el("p", { class: "eq-richtig", text: TEXTE.wlVerloren }),
        el("p", { class: "eq-loesung", text: i.loesungAnzeige || wort }),
        el("p", { class: "eq-richtig", text: (gewonnen ? i.richtigText : i.verlorenText) || "" }),
        schonGespielt
          ? (hatStory ? knopf(TEXTE.eqStoryNochmal, () => storyZeigen(i.story, () => {})) : null)
          : knopf(TEXTE.weiter, () => (hatStory ? storyZeigen(i.story, fertig) : fertig())),
        schonGespielt && hatEndVideo(i) ? el("div", { class: "spiel-unten" }, videoNochmal("ende")) : null
      );
      if (gewonnen && !schonGespielt) herzRegen(box);
      nachOben();
    }

    requestAnimationFrame(() => {
      if (stand.fertig) ende();
      else if (stand.gestartet) spielen();
      else einleitung();
    });
    return box;
  }

  // ---------- Galgenmännchen ----------
  function galgenBauen(tag, i) {
    const wort = String(i.loesung || "").toUpperCase();
    const MAX = GALGEN_TEILE.length;
    const box = el("div", { class: "eq wl gm" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const schluessel = `${SPEICHER.galgen}-${tag}-${wort}`;
    // fehler = Striche am Galgen (fängt nach „Weiter raten“ wieder bei 0 an), geraten bleibt
    const stand = Object.assign({ gestartet: false, geraten: [], fehler: 0, fertig: false, hilfen: 0 }, lies(schluessel, {}));
    const hilfen = i.tipps || [];
    const merken = () => schreib(schluessel, stand);
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    let tasteWeg = null;
    const aufraeumen = () => { if (tasteWeg) { document.removeEventListener("keydown", tasteWeg); tasteWeg = null; } };

    // Zeichnung: fehlende Striche sind unsichtbar
    const NS = "http://www.w3.org/2000/svg";
    const bild = document.createElementNS(NS, "svg");
    bild.setAttribute("viewBox", "0 0 176 196");
    bild.setAttribute("class", "gm-bild");
    bild.setAttribute("aria-hidden", "true");
    const striche = GALGEN_TEILE.map((d) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      bild.append(p);
      return p;
    });
    const malen = () => striche.forEach((p, n) => p.classList.toggle("da", n < stand.fehler));

    const wortZeile = () => el("div", { class: "gm-wort", style: `--spalten:${wort.length}` },
      ...[...wort].map((b) => el("span", { class: "gm-feld", text: stand.geraten.includes(b) ? b : "" })));

    // 1. Einleitung
    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); spielen(); nachOben(); })
      );
    }

    // 2. Spielen
    function spielen() {
      const zeile = wortZeile();
      const tastatur = el("div", { class: "wl-tastatur" });
      const tasten = {};
      const tastenMalen = () => stand.geraten.forEach((b) => {
        if (!tasten[b]) return;
        tasten[b].className = "wl-taste " + (wort.includes(b) ? "wl-g" : "wl-x");
        tasten[b].disabled = true;
      });
      ["QWERTZUIOP", "ASDFGHJKL", "YXCVBNM"].forEach((r) => {
        tastatur.append(el("div", { class: "wl-tasten-zeile" }, ...[...r].map((c) => {
          const t = tasten[c] = el("button", { type: "button", class: "wl-taste", text: c });
          t.addEventListener("click", () => druck(c));
          return t;
        })));
      });
      const verloren = el("div", { class: "gm-verloren" },
        el("p", { class: "eq-tipp", text: i.verlorenText || "" }),
        knopf(TEXTE.gmWeiterRaten, () => { stand.fehler = 0; merken(); malen(); zustand(); nachOben(); }));

      // Tipps auf Wunsch, einer nach dem anderen
      const hilfeBox = el("div", { class: "wl-hilfen" });
      const hilfeKnopf = el("button", { type: "button", class: "btn btn-leise wl-hilfe-knopf" });
      const hilfenMalen = () => {
        hilfeBox.replaceChildren(...hilfen.slice(0, stand.hilfen).map((t, n) =>
          el("p", { class: "eq-tipp" }, el("b", { text: TEXTE.wlTipp(n + 1) + " " }), t)));
        hilfeKnopf.textContent = stand.hilfen ? TEXTE.wlNochEinTipp : TEXTE.wlTippHolen;
        hilfeKnopf.hidden = stand.hilfen >= hilfen.length;
      };
      hilfeKnopf.addEventListener("click", () => { stand.hilfen++; merken(); hilfenMalen(); });

      // Männchen fertig gemalt: Tastatur weg, Trost-Text und „Weiter raten“
      function zustand() {
        const haengt = stand.fehler >= MAX;
        verloren.hidden = !haengt;
        tastatur.hidden = hilfeBox.hidden = haengt;
        if (haengt) hilfeKnopf.hidden = true; else hilfenMalen();
      }

      function druck(c) {
        if (stand.fertig || stand.fehler >= MAX || stand.geraten.includes(c)) return;
        stand.geraten.push(c);
        if (wort.includes(c)) {
          [...wort].forEach((b, n) => { if (b === c) { zeile.children[n].textContent = b; zeile.children[n].classList.add("wl-pop"); } });
          if ([...wort].every((b) => stand.geraten.includes(b))) stand.fertig = true;
        } else {
          stand.fehler++;
          malen();
          zeile.classList.remove("eq-wackeln"); void zeile.offsetWidth; zeile.classList.add("eq-wackeln");
        }
        merken();
        tastenMalen();
        if (stand.fertig) { aufraeumen(); setTimeout(ende, reduziert ? 0 : 700); return; }
        if (stand.fehler >= MAX) setTimeout(zustand, reduziert ? 0 : 700);
      }

      aufraeumen();
      tasteWeg = (e) => {
        if (!box.isConnected) { aufraeumen(); return; }
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (/^[a-zA-Z]$/.test(e.key)) druck(e.key.toUpperCase());
      };
      document.addEventListener("keydown", tasteWeg);

      malen(); tastenMalen();
      setze(bild, zeile, verloren, hilfeBox, tastatur, hilfen.length ? el("div", { class: "spiel-unten" }, hilfeKnopf) : null);
      zustand();
    }

    // 3. Gelöst
    function ende() {
      const schonGespielt = gespielt.has(tag);
      malen();
      setze(
        stand.fehler ? bild : null,
        el("p", { class: "eq-loesung", text: i.loesungAnzeige || wort }),
        el("p", { class: "eq-richtig", text: i.richtigText || "" }),
        schonGespielt
          ? (hatEndVideo(i) ? el("div", { class: "spiel-unten" }, videoNochmal("ende")) : null)
          : knopf(TEXTE.weiter, () => (i.vorEndeText ? vorEnde() : spielEnde(tag, i)))
      );
      if (!schonGespielt) herzRegen(box);
      nachOben();
    }

    // 4. Kleine Karte vor dem zweiten Video
    function vorEnde() {
      setze(el("h2", { class: "gm-vorende", text: i.vorEndeText }), knopf(TEXTE.weiterZumVideo, () => spielEnde(tag, i)));
      nachOben();
    }

    requestAnimationFrame(() => {
      if (stand.fertig) ende();
      else if (stand.gestartet) spielen();
      else einleitung();
    });
    return box;
  }

  // ---------- Puzzle (Teile tauschen: antippen oder ziehen) ----------
  function puzzleBauen(tag, i) {
    const SP = i.spalten || 5;
    const ZE = i.zeilen || 6;
    const N = SP * ZE;
    const box = el("div", { class: "eq pz" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const bilder = i.puzzles || [i.puzzle];
    const schluessel = `${SPEICHER.puzzle}-${tag}-${bilder.join("|")}-${SP}x${ZE}`;
    const stand = Object.assign({ gestartet: false, nr: 0, ordnungen: [], fertig: false, zwischen: false }, lies(schluessel, {}));
    const merken = () => schreib(schluessel, stand);
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    const fertig = () => { if (!gespielt.has(tag)) spielEnde(tag, i); };
    const hatStory = !!(i.story && (i.story.bilder || []).length);
    const verhaeltnis = i.verhaeltnis || 0.75; // Breite / Höhe des Fotos

    // Mischen: kein Teil liegt am Anfang schon richtig
    function mischen() {
      let o;
      do {
        o = [...Array(N).keys()];
        for (let n = N - 1; n > 0; n--) { const k = Math.floor(Math.random() * (n + 1)); [o[n], o[k]] = [o[k], o[n]]; }
      } while (o.some((t, p) => t === p));
      return o;
    }
    bilder.forEach((_, n) => { const o = stand.ordnungen[n]; if (!Array.isArray(o) || o.length !== N) stand.ordnungen[n] = mischen(); });
    const mehrere = bilder.length > 1;

    const brett = (klasse) => el("div", { class: "pz-brett " + (klasse || ""), style: `aspect-ratio:${verhaeltnis}` });

    // 1. Einleitung
    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); spielen(); nachOben(); })
      );
    }

    // Zwischen zwei Puzzles: fertiges Foto + „Nächstes Puzzle“
    function zwischen() {
      const b = brett("pz-fertig");
      b.append(el("img", { class: "pz-ganz", src: bilder[stand.nr], alt: "" }));
      setze(
        el("p", { class: "wl-zaehler pz-zaehler", text: TEXTE.pzNummer(stand.nr + 1, bilder.length) }),
        b,
        el("p", { class: "eq-richtig pz-richtig", text: i.zwischenText || "" }),
        knopf(TEXTE.pzNaechstes, () => { stand.nr++; stand.zwischen = false; merken(); spielen(); nachOben(); })
      );
      herzRegen(box);
      nachOben();
    }

    // 2. Spielen
    function spielen() {
      const bild = bilder[stand.nr];
      stand.ordnung = stand.ordnungen[stand.nr];
      const b = brett();
      const teile = [];
      const zaehler = el("p", { class: "wl-zaehler pz-zaehler" });
      const vorlage = el("img", { class: "pz-vorlage", src: bild, alt: "" });
      vorlage.hidden = true;
      let gewaehlt = null;
      let sperre = false;

      const platzieren = (t) => {
        const p = stand.ordnung.indexOf(t.id);
        t.p = p;
        t.e.style.left = `${(p % SP) * 100 / SP}%`;
        t.e.style.top = `${Math.floor(p / SP) * 100 / ZE}%`;
        t.e.classList.toggle("pz-sitzt", p === t.id);
      };
      const zaehlen = () => {
        const n = stand.ordnung.filter((t, p) => t === p).length;
        zaehler.textContent = (mehrere ? TEXTE.pzNummer(stand.nr + 1, bilder.length) + " · " : "") + TEXTE.pzSitzen(n, N);
        return n;
      };

      for (let id = 0; id < N; id++) {
        const x = id % SP, y = Math.floor(id / SP);
        const e = el("div", { class: "pz-teil" });
        e.style.width = `${100 / SP}%`;
        e.style.height = `${100 / ZE}%`;
        e.style.backgroundImage = `url("${bild}")`;
        e.style.backgroundSize = `${SP * 100}% ${ZE * 100}%`;
        e.style.backgroundPosition = `${SP > 1 ? x * 100 / (SP - 1) : 0}% ${ZE > 1 ? y * 100 / (ZE - 1) : 0}%`;
        const t = { id, e, p: 0 };
        teile.push(t);
        b.append(e);
      }
      teile.forEach(platzieren);
      b.append(vorlage);
      zaehlen();

      const waehlen = (t) => {
        if (gewaehlt) gewaehlt.e.classList.remove("pz-gewaehlt");
        gewaehlt = t;
        if (t) t.e.classList.add("pz-gewaehlt");
      };

      function tauschen(a, c) {
        if (!a || !c || a === c) return;
        const pa = a.p, pc = c.p;
        stand.ordnung[pa] = c.id;
        stand.ordnung[pc] = a.id;
        merken();
        platzieren(a); platzieren(c);
        [a, c].forEach((t) => { if (t.p === t.id) { t.e.classList.remove("pz-pop"); void t.e.offsetWidth; t.e.classList.add("pz-pop"); } });
        if (zaehlen() === N) {
          const letztes = stand.nr >= bilder.length - 1;
          if (letztes) stand.fertig = true; else stand.zwischen = true;
          merken();
          sperre = true;
          setTimeout(() => { b.classList.add("pz-fertig"); }, reduziert ? 0 : 250);
          setTimeout(letztes ? ende : zwischen, reduziert ? 0 : 1300);
        }
      }

      // Antippen oder Ziehen
      const teilBei = (x, y) => {
        const r = b.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
        const sp = Math.min(SP - 1, Math.floor((x - r.left) / r.width * SP));
        const ze = Math.min(ZE - 1, Math.floor((y - r.top) / r.height * ZE));
        const id = stand.ordnung[ze * SP + sp];
        return teile[id];
      };
      let zug = null;
      b.addEventListener("pointerdown", (ev) => {
        if (sperre || !vorlage.hidden) return;
        const t = teilBei(ev.clientX, ev.clientY);
        if (!t || t.p === t.id) return;
        ev.preventDefault();
        zug = { t, x: ev.clientX, y: ev.clientY, gezogen: false, id: ev.pointerId };
        try { b.setPointerCapture(ev.pointerId); } catch {}
      });
      b.addEventListener("pointermove", (ev) => {
        if (!zug || ev.pointerId !== zug.id) return;
        const dx = ev.clientX - zug.x, dy = ev.clientY - zug.y;
        if (!zug.gezogen && Math.hypot(dx, dy) > 8) { zug.gezogen = true; waehlen(null); zug.t.e.classList.add("pz-zieht"); }
        if (zug.gezogen) zug.t.e.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
      });
      const loslassen = (ev) => {
        if (!zug || ev.pointerId !== zug.id) return;
        const { t, gezogen } = zug;
        zug = null;
        if (gezogen) {
          t.e.classList.remove("pz-zieht");
          t.e.style.transform = "";
          const ziel = teilBei(ev.clientX, ev.clientY);
          if (ziel && ziel !== t && ziel.p !== ziel.id) tauschen(t, ziel);
          return;
        }
        // Antippen: erstes Teil wählen, zweites tauscht
        if (!gewaehlt) waehlen(t);
        else if (gewaehlt === t) waehlen(null);
        else { const a = gewaehlt; waehlen(null); tauschen(a, t); }
      };
      b.addEventListener("pointerup", loslassen);
      b.addEventListener("pointercancel", (ev) => {
        if (!zug || ev.pointerId !== zug.id) return;
        zug.t.e.classList.remove("pz-zieht"); zug.t.e.style.transform = ""; zug = null;
      });

      // Vorlage ein-/ausblenden
      const vorlageKnopf = el("button", { type: "button", class: "btn btn-leise", text: TEXTE.pzVorlage });
      vorlageKnopf.addEventListener("click", () => {
        vorlage.hidden = !vorlage.hidden;
        vorlageKnopf.textContent = vorlage.hidden ? TEXTE.pzVorlage : TEXTE.pzVorlageZu;
        waehlen(null);
      });

      setze(
        i.frage ? el("p", { class: "eq-frage", text: i.frage }) : null,
        zaehler, b,
        i.hilfe ? el("p", { class: "pz-hilfe", text: i.hilfe }) : null,
        el("div", { class: "spiel-unten" }, vorlageKnopf)
      );
    }

    // 3. Ende: ganzes Foto
    function ende() {
      const schonGespielt = gespielt.has(tag);
      const reihe = el("div", { class: "pz-ende" + (mehrere ? " pz-mehrere" : "") },
        ...bilder.map((q) => { const b = brett("pz-fertig"); b.append(el("img", { class: "pz-ganz", src: q, alt: "" })); return b; }));
      setze(
        reihe,
        el("p", { class: "eq-richtig pz-richtig", text: i.richtigText || "" }),
        schonGespielt
          ? (hatStory ? knopf(TEXTE.eqStoryNochmal, () => storyZeigen(i.story, () => {})) : null)
          : knopf(TEXTE.weiter, () => (hatStory ? storyZeigen(i.story, fertig) : fertig())),
        schonGespielt && hatEndVideo(i) ? el("div", { class: "spiel-unten" }, videoNochmal("ende")) : null
      );
      if (!schonGespielt) herzRegen(box);
      nachOben();
    }

    requestAnimationFrame(() => {
      if (stand.fertig) ende();
      else if (stand.zwischen) zwischen();
      else if (stand.gestartet) spielen();
      else einleitung();
    });
    return box;
  }

  // ---------- Memory: Paare aus Titel + Foto ----------
  function memoryBauen(tag, i) {
    // Mehrere Runden möglich: runden: [[...], [...]] (sonst eine Runde aus paare)
    const runden = (i.runden || [i.paare || []]).filter((r) => r.length);
    const alle = runden.flat();
    let paare = runden[0] || [];
    let N = paare.length;
    const box = el("div", { class: "eq mm" + (alle.length > 6 ? " mm-gross" : "") });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const schluessel = `${SPEICHER.memory}-${tag}-${alle.map((p) => p.bild).join("|")}`;
    const stand = Object.assign({ gestartet: false, ordnung: [], gefunden: [], fertig: false, runde: 0, zwischen: false }, lies(schluessel, {}));
    const rundeSetzen = () => {
      if (!(stand.runde >= 0 && stand.runde < runden.length)) stand.runde = 0;
      paare = runden[stand.runde];
      N = paare.length;
    };
    rundeSetzen();
    const merken = () => schreib(schluessel, stand);
    const nachOben = () => { const k = $("#tuerchen-overlay .karte"); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    const fertig = () => { if (!gespielt.has(tag)) spielEnde(tag, i); };
    const hatStory = !!(i.story && (i.story.bilder || []).length);

    // Karten: 0..N-1 = Fotos, N..2N-1 = Titel. Paar-Nummer = Karte % N
    const mischen = () => {
      const o = [...Array(2 * N).keys()];
      for (let n = o.length - 1; n > 0; n--) { const k = Math.floor(Math.random() * (n + 1)); [o[n], o[k]] = [o[k], o[n]]; }
      stand.ordnung = o;
      stand.gefunden = [];
    };
    if (!Array.isArray(stand.ordnung) || stand.ordnung.length !== 2 * N) mischen();

    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); spielen(); nachOben(); })
      );
    }

    function spielen() {
      const zaehler = el("p", { class: "wl-zaehler" });
      const zaehlen = () => {
        zaehler.textContent = (runden.length > 1 ? TEXTE.mmRunde(stand.runde + 1, runden.length) + " · " : "") + TEXTE.mmPaare(stand.gefunden.length, N);
      };
      const brett = el("div", { class: "mm-brett" });
      let offen = [];
      let sperre = false;
      const karten = stand.ordnung.map((k) => {
        const paar = k % N;
        const istBild = k < N;
        const vorne = istBild
          ? el("div", { class: "mm-vorne mm-bild" }, el("img", { src: paare[paar].bild, alt: "", draggable: "false" }))
          : el("div", { class: "mm-vorne mm-titel" }, el("span", { text: paare[paar].titel }));
        const karte = el("button", { class: "mm-karte", type: "button", "aria-label": "Karte" },
          el("div", { class: "mm-innen" }, el("div", { class: "mm-hinten" }, el("span", { text: "💜" })), vorne));
        const c = { karte, paar };
        if (stand.gefunden.includes(paar)) karte.classList.add("mm-offen", "mm-gefunden");
        karte.addEventListener("click", () => tippen(c));
        brett.append(karte);
        return c;
      });

      function tippen(c) {
        if (sperre || c.karte.classList.contains("mm-offen")) return;
        c.karte.classList.add("mm-offen");
        offen.push(c);
        if (offen.length < 2) return;
        const [a, b] = offen;
        offen = [];
        if (a.paar === b.paar) {
          stand.gefunden.push(a.paar);
          merken();
          setTimeout(() => {
            [a, b].forEach((x) => x.karte.classList.add("mm-gefunden", "mm-pop"));
            zaehlen();
            if (stand.gefunden.length === N) {
              sperre = true;
              if (stand.runde < runden.length - 1) {
                stand.zwischen = true; merken();
                setTimeout(zwischen, reduziert ? 0 : 1100);
              } else {
                stand.fertig = true; merken();
                setTimeout(ende, reduziert ? 0 : 1100);
              }
            }
          }, reduziert ? 0 : 350);
        } else {
          sperre = true;
          setTimeout(() => {
            [a, b].forEach((x) => x.karte.classList.remove("mm-offen"));
            sperre = false;
          }, reduziert ? 500 : 1100);
        }
      }

      zaehlen();
      setze(zaehler, brett, i.hilfe ? el("p", { class: "pz-hilfe", text: i.hilfe }) : null);
    }

    // Zwischen zwei Runden: „Runde 1 geschafft“ + „Nächste Runde“
    function zwischen() {
      setze(
        el("p", { class: "wl-zaehler", text: TEXTE.mmRunde(stand.runde + 1, runden.length) }),
        el("p", { class: "eq-richtig pz-richtig", text: i.zwischenText || "" }),
        knopf(TEXTE.mmNaechste, () => {
          stand.runde++; stand.zwischen = false; rundeSetzen(); mischen(); merken(); spielen(); nachOben();
        })
      );
      herzRegen(box);
      nachOben();
    }

    function ende() {
      const schonGespielt = gespielt.has(tag);
      const liste = el("div", { class: "mm-liste" },
        ...alle.map((p) => el("figure", { class: "mm-eintrag" },
          el("img", { src: p.bild, alt: "", loading: "lazy" }),
          el("figcaption", { text: (i.uebersichtVorsilbe || "") + p.titel }))));
      setze(
        el("p", { class: "eq-richtig", text: i.richtigText || "" }),
        i.uebersichtTitel ? el("p", { class: "mm-ueber", text: i.uebersichtTitel }) : null,
        liste,
        i.schlussText ? el("p", { class: "eq-richtig mm-schluss", text: i.schlussText }) : null,
        schonGespielt
          ? (hatStory ? knopf(TEXTE.eqStoryNochmal, () => storyZeigen(i.story, () => {})) : null)
          : knopf(TEXTE.weiter, () => (hatStory ? storyZeigen(i.story, fertig) : fertig())),
        schonGespielt && hatEndVideo(i) ? el("div", { class: "spiel-unten" }, videoNochmal("ende")) : null,
        knopf(TEXTE.mmNochmal, () => { stand.runde = 0; stand.zwischen = false; rundeSetzen(); mischen(); stand.fertig = false; stand.gestartet = true; merken(); spielen(); nachOben(); }, true)
      );
      if (!schonGespielt) herzRegen(box);
      nachOben();
    }

    requestAnimationFrame(() => {
      if (stand.fertig) ende();
      else if (stand.zwischen) zwischen();
      else if (stand.gestartet) spielen();
      else einleitung();
    });
    return box;
  }

  // ---------- Hitster: Bilder in den Zeitstrahl einsortieren ----------
  function hitsterBauen(tag, i) {
    // karten stehen in inhalte.js in der richtigen Reihenfolge (älteste zuerst)
    const karten = i.karten || [];
    const N = karten.length;
    const box = el("div", { class: "eq hi" });
    const setze = (...k) => box.replaceChildren(...k.filter(Boolean));
    const schluessel = `${SPEICHER.hitster}-${tag}-${karten.map((k) => k.bild).join("|")}`;
    // ordnung: gemischt, die erste Karte liegt schon offen. n: aktuelle Karte. ergebnis: null, solange sie noch nicht gelegt hat
    const stand = Object.assign({ gestartet: false, ordnung: [], n: 1, richtig: 0, ergebnis: null, fertig: false }, lies(schluessel, {}));
    const merken = () => schreib(schluessel, stand);
    const karteEl = () => $("#tuerchen-overlay .karte");
    const nachOben = () => { const k = karteEl(); if (k) k.scrollTop = 0; };
    const knopf = (text, aktion, leise) => {
      const k = el("button", { class: leise ? "btn btn-leise weiter" : "btn weiter", type: "button", text });
      k.addEventListener("click", aktion);
      return el("div", { class: "spiel-unten" }, k);
    };
    const videoNochmal = (phase) => {
      const k = el("button", { class: "btn btn-leise nochmal", type: "button", text: TEXTE.videoNochmal });
      k.addEventListener("click", () => videoAbspielen(tag, i, phase));
      return k;
    };
    const mischen = () => {
      const o = [...Array(N).keys()];
      for (let n = N - 1; n > 0; n--) { const k = Math.floor(Math.random() * (n + 1)); [o[n], o[k]] = [o[k], o[n]]; }
      Object.assign(stand, { ordnung: o, n: 1, richtig: 0, ergebnis: null, fertig: false });
    };
    if (!Array.isArray(stand.ordnung) || stand.ordnung.length !== N) mischen();
    // Bild groß ansehen, nochmal tippen = zu
    const gross = (src) => {
      const g = el("div", { class: "hi-gross" }, el("img", { src, alt: "" }));
      g.addEventListener("click", () => g.remove());
      document.body.append(g);
    };

    function einleitung() {
      setze(
        i.video ? videoNochmal("start") : null,
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null,
        knopf(i.knopf || TEXTE.eqLos, () => { stand.gestartet = true; merken(); spielen(); nachOben(); })
      );
    }

    function spielen() {
      const oben = el("div", { class: "hi-oben" });
      const strahl = el("div", { class: "hi-strahl" });
      setze(oben, strahl);

      const zeichnen = () => {
        const k = stand.ordnung[stand.n];
        const gelegt = stand.ergebnis !== null;
        // Oben: das aktuelle Bild, daneben Zähler bzw. Auflösung
        const bild = el("button", { class: "hi-bild", type: "button", "aria-label": "Bild groß ansehen" }, el("img", { src: karten[k].bild, alt: "", draggable: "false" }));
        bild.addEventListener("click", () => gross(karten[k].bild));
        const gespieltBisher = stand.n - 1 + (gelegt ? 1 : 0);
        const info = el("div", { class: "hi-info", "aria-live": "polite" },
          el("p", { class: "hi-zaehler", text: TEXTE.hiBild(stand.n, N - 1) }),
          gespieltBisher ? el("p", { class: "hi-punkte", text: TEXTE.hiPunkte(stand.richtig, gespieltBisher) }) : null);
        if (gelegt) {
          const w = el("button", { class: "btn hi-weiter", type: "button", text: stand.n < N - 1 ? TEXTE.hiNaechstes : TEXTE.weiter });
          w.addEventListener("click", () => {
            if (stand.n < N - 1) { stand.n++; stand.ergebnis = null; merken(); zeichnen(); }
            else { stand.fertig = true; merken(); ende(); }
          });
          info.append(
            el("p", { class: "hi-urteil" + (stand.ergebnis ? "" : " hi-daneben"), text: stand.ergebnis ? TEXTE.hiRichtig : TEXTE.hiFalsch }),
            el("p", { class: "hi-name", text: karten[k].name }),
            el("p", { class: "hi-datum", text: karten[k].datum }), w);
        }
        oben.replaceChildren(bild, info);

        // Darunter: der Zeitstrahl mit Lücken zum Antippen
        const liegt = stand.ordnung.slice(0, stand.n + (gelegt ? 1 : 0)).sort((x, y) => x - y);
        const luecke = (g) => {
          const b = el("button", { class: "hi-luecke", type: "button", "aria-label": "Hier einsortieren" }, el("span", { text: "+", "aria-hidden": "true" }));
          b.addEventListener("click", () => legen(g));
          return b;
        };
        const teile = [];
        liegt.forEach((x, g) => {
          if (!gelegt) teile.push(luecke(g));
          teile.push(el("div", { class: "hi-zeile" + (gelegt && x === k ? (stand.ergebnis ? " hi-neu" : " hi-neu hi-neu-falsch") : "") },
            el("img", { src: karten[x].bild, alt: "", draggable: "false" }),
            el("div", {}, el("p", { class: "hi-name", text: karten[x].name }), el("p", { class: "hi-datum", text: karten[x].datum }))));
        });
        if (!gelegt) teile.push(luecke(liegt.length));
        strahl.classList.toggle("hi-gelegt", gelegt);
        strahl.replaceChildren(...teile);
        // nächstes Bild schon mal laden
        const nx = stand.ordnung[stand.n + 1];
        if (nx !== undefined) new Image().src = karten[nx].bild;
      };

      function legen(g) {
        if (stand.ergebnis !== null) return;
        const k = stand.ordnung[stand.n];
        const platz = stand.ordnung.slice(0, stand.n).filter((x) => x < k).length;
        stand.ergebnis = g === platz;
        if (stand.ergebnis) stand.richtig++;
        merken();
        zeichnen();
        // die neue Karte unter dem festen Bereich in die Mitte holen
        const neu = strahl.querySelector(".hi-neu"), karte = karteEl();
        if (neu && karte) {
          const kr = karte.getBoundingClientRect(), nr = neu.getBoundingClientRect(), kopf = oben.offsetHeight;
          karte.scrollBy({ top: nr.top - kr.top - kopf - (kr.height - kopf - nr.height) / 2, behavior: reduziert ? "auto" : "smooth" });
        }
      }
      zeichnen();
    }

    function ende() {
      const schonGespielt = gespielt.has(tag);
      const liste = el("div", { class: "hi-liste" }, ...karten.map((k) => {
        const b = el("button", { class: "hi-karte", type: "button" },
          el("img", { src: k.bild, alt: "", loading: "lazy" }),
          el("span", { class: "hi-name", text: k.name }), el("span", { class: "hi-datum", text: k.datum }));
        b.addEventListener("click", () => gross(k.bild));
        return b;
      }));
      setze(
        el("p", { class: "eq-richtig", text: i.richtigText || "" }),
        el("p", { class: "hi-endstand", text: TEXTE.hiPunkte(stand.richtig, N - 1) }),
        liste,
        schonGespielt ? null : knopf(TEXTE.weiter, () => { if (!gespielt.has(tag)) spielEnde(tag, i); }),
        schonGespielt && i.video ? el("div", { class: "spiel-unten" }, videoNochmal(hatEndVideo(i) ? "ende" : "start")) : null,
        schonGespielt ? knopf(TEXTE.nochmalSpielen, () => { mischen(); stand.gestartet = true; merken(); spielen(); nachOben(); }, true) : null
      );
      if (!schonGespielt) herzRegen(box);
      nachOben();
    }

    requestAnimationFrame(() => {
      if (stand.fertig) ende();
      else if (stand.gestartet) spielen();
      else einleitung();
    });
    return box;
  }

  // Kleine lila Herzen, wenn sie's rausgefunden hat
  function herzRegen(box) {
    if (reduziert) return;
    const r = el("div", { class: "eq-herzen", "aria-hidden": "true" });
    for (let n = 0; n < 14; n++) {
      const h = el("span", { text: "💜" });
      h.style.left = `${5 + Math.random() * 90}%`;
      h.style.animationDelay = `${Math.random() * 0.6}s`;
      h.style.fontSize = `${16 + Math.random() * 14}px`;
      r.append(h);
    }
    box.append(r);
    setTimeout(() => r.remove(), 2600);
  }

  // ---------- Story (wie bei Insta: durchtippen) ----------
  function storyZeigen(story, danach) {
    const bilder = story.bilder || [];
    const DAUER = (story.sekunden || 5) * 1000;
    let n = 0, start = 0, vergangen = 0, pause = false, timer = null, aktiv = true;
    const balken = bilder.map(() => el("span", { class: "st-balken" }, el("i")));
    const medienBox = el("div", { class: "st-medium" });
    const unterschrift = el("p", { class: "st-text" });
    const zu = el("button", { class: "st-zu", type: "button", "aria-label": "Schließen", text: "✕" });
    const links = el("div", { class: "st-tipp st-links" });
    const rechts = el("div", { class: "st-tipp st-rechts" });
    const s = el("div", { class: "story", role: "dialog", "aria-modal": "true" },
      el("div", { class: "st-oben" }, el("div", { class: "st-balken-zeile" }, ...balken),
        el("div", { class: "st-kopf" }, el("span", { class: "st-titel", text: story.titel || "" }), zu)),
      medienBox, unterschrift, links, rechts);
    document.body.append(s);
    requestAnimationFrame(() => s.classList.add("da"));
    let video = null;

    function zeigen(k) {
      n = k; vergangen = 0; start = performance.now();
      balken.forEach((b, x) => { b.firstChild.style.width = x < n ? "100%" : "0%"; });
      const eintrag = bilder[n];
      const quelle = typeof eintrag === "string" ? eintrag : eintrag.bild;
      const text = typeof eintrag === "string" ? "" : eintrag.text || "";
      if (video) { video.pause(); video = null; }
      let m;
      if (/\.mp4$/i.test(quelle)) {
        m = video = el("video", { src: quelle, playsinline: "", "webkit-playsinline": "", autoplay: "", muted: "" });
        video.muted = true;
        video.addEventListener("ended", weiter);
      } else {
        m = el("img", { src: quelle, alt: "" });
        // Fotos immer ganz zeigen (nicht reinzoomen), Rand mit unscharfem Hintergrund
      }
      medienBox.style.setProperty("--hg", `url("${quelle}")`);
      medienBox.classList.toggle("ist-video", !!video);
      medienBox.replaceChildren(m);
      unterschrift.textContent = text;
      unterschrift.hidden = !text;
      // nächstes Bild schon mal laden
      const nx = bilder[n + 1];
      if (nx) { const q = typeof nx === "string" ? nx : nx.bild; if (!/\.mp4$/i.test(q)) new Image().src = q; }
    }
    function weiter() { if (n + 1 < bilder.length) zeigen(n + 1); else beenden(); }
    function zurueck() { zeigen(Math.max(0, n - 1)); }
    function tick(t) {
      if (!aktiv) return;
      if (!pause) {
        let anteil;
        if (video && video.duration) anteil = video.currentTime / video.duration;
        else if (!video) { anteil = (vergangen + t - start) / DAUER; }
        if (anteil !== undefined) {
          balken[n].firstChild.style.width = `${Math.min(1, anteil) * 100}%`;
          if (!video && anteil >= 1) weiter();
        }
      }
      timer = requestAnimationFrame(tick);
    }
    function beenden() {
      if (!aktiv) return;
      aktiv = false;
      cancelAnimationFrame(timer);
      if (video) video.pause();
      s.classList.remove("da");
      setTimeout(() => { s.remove(); danach(); }, reduziert ? 0 : 300);
    }
    // Gedrückt halten = Pause, kurz tippen = weiter/zurück
    let druckZeit = 0;
    const runter = (e) => {
      druckZeit = performance.now();
      pause = true; vergangen += performance.now() - start;
      if (video) video.pause();
      e.preventDefault();
    };
    const hoch = (richtung) => () => {
      const kurz = performance.now() - druckZeit < 250;
      pause = false; start = performance.now();
      if (video) video.play().catch(() => {});
      if (kurz) richtung > 0 ? weiter() : zurueck();
    };
    links.addEventListener("pointerdown", runter);
    rechts.addEventListener("pointerdown", runter);
    links.addEventListener("pointerup", hoch(-1));
    rechts.addEventListener("pointerup", hoch(1));
    [links, rechts].forEach((x) => x.addEventListener("contextmenu", (e) => e.preventDefault()));
    zu.addEventListener("click", beenden);
    zeigen(0);
    timer = requestAnimationFrame(tick);
  }

  // 6. Nach dem Video: Video schrumpft in die Karte, darunter „Weiter“
  function nachVideoZeigen(tag, i) {
    const c = $("#karte-inhalt");
    c.innerHTML = "";
    // Das Video in der Karte zeigt das letzte Bild, damit beim Schrumpfen nichts springt
    const v = el("video", { class: "nach-video", src: i.videoEnde, controls: "", playsinline: "", "webkit-playsinline": "", preload: "auto" });
    v.addEventListener("loadedmetadata", () => { try { v.currentTime = Math.max(0, v.duration - 0.1); } catch {} }, { once: true });
    const weiter = el("button", { class: "btn weiter", type: "button", text: TEXTE.weiter });
    weiter.addEventListener("click", () => { v.pause(); abschlussZeigen(tag, i); $("#tuerchen-overlay .karte").scrollTop = 0; });
    c.append(el("p", { class: "tag-label", text: `${tag}. Dezember` }), v, el("div", { class: "spiel-unten" }, weiter));
    overlayOeffnen("#tuerchen-overlay", true);
    vb.classList.add("schrumpft");
    const aufraeumen = () => {
      vb.hidden = true;
      vb.classList.remove("schrumpft");
      ["transition", "top", "left", "width", "height", "right", "bottom", "borderRadius"].forEach((k) => (vb.style[k] = ""));
    };
    if (reduziert) { aufraeumen(); return; }
    // Morph: Der Vollbild-Rahmen verwandelt sich genau in das Video in der Karte (die Karte liegt schon dahinter)
    let gestartet = false;
    const schrumpfen = () => {
      if (gestartet) return;
      gestartet = true;
      Object.assign(vb.style, { transition: "none", top: "0px", left: "0px", right: "auto", bottom: "auto", width: innerWidth + "px", height: innerHeight + "px", borderRadius: "0px" });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const r = v.getBoundingClientRect();
        Object.assign(vb.style, {
          transition: "top .6s cubic-bezier(.4, 0, .2, 1), left .6s cubic-bezier(.4, 0, .2, 1), width .6s cubic-bezier(.4, 0, .2, 1), height .6s cubic-bezier(.4, 0, .2, 1), border-radius .6s ease",
          top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px", borderRadius: "14px",
        });
        setTimeout(aufraeumen, 640);
      }));
    };
    // Erst warten, bis das Handy den Vollbildmodus verlassen hat, dann schrumpfen
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      document.addEventListener("fullscreenchange", () => setTimeout(schrumpfen, 60), { once: true });
      setTimeout(schrumpfen, 450);
    } else schrumpfen();
  }

  // 7. Buchstabe bzw. Hinweis zeigen
  function abschlussZeigen(tag, i) {
    const c = $("#karte-inhalt");
    c.innerHTML = "";
    const teile = [el("p", { class: "tag-label", text: `${tag}. Dezember` })];
    if (i.buchstabe || i.hinweis) {
      tresorInfoGesehen = true;
      schreib(SPEICHER.tresorInfo, true);
      tresorLeisteBauen();
    }
    if (i.buchstabe) {
      teile.push(
        el("h2", { text: TEXTE.buchstabeTitel(tag) }),
        el("div", { class: "abschluss-buchstabe" }, el("span", { class: "kachel gross", text: i.buchstabe })),
        el("p", { class: "text abschluss-text", text: TEXTE.buchstabeText(i.buchstabe) })
      );
    } else if (i.hinweis) {
      teile.push(el("h2", { text: TEXTE.hinweisTitel }), el("p", { class: "loesung", text: i.hinweis }));
    } else if (i.titel) {
      teile.push(el("h2", { text: i.titel }));
    }
    if (i.nachVideo) teile.push(el("p", { class: "text", text: i.nachVideo, style: "margin-top:14px" }));
    // Bonus-Video unter dem Buchstaben, läuft im Vollbild und führt danach hierher zurück
    if (i.bonusVideo) {
      const b = el("button", { class: "bonus-video", type: "button", "aria-label": TEXTE.bonusAbspielen, style: `background-image:url("${i.bonusVideobild || ""}")` },
        el("span", { text: "▶", "aria-hidden": "true" }));
      b.addEventListener("click", () => {
        const x = { video: i.bonusVideo, videobild: i.bonusVideobild };
        vollbildVorbereiten(x);
        vollbildStarten(tag, x, "extra");
      });
      teile.push(el("div", { class: "bonus" }, el("h2", { text: i.bonusText || "" }), b));
    }
    const knoepfe = el("div", { class: "zeile abschluss-knoepfe" });
    if (i.buchstabe || i.hinweis) {
      const zt = el("button", { class: "btn", type: "button", text: TEXTE.zumTresor });
      zt.addEventListener("click", () => zuUnten("#tresor-leiste"));
      knoepfe.append(zt);
    }
    if (!hatEndVideo(i) && i.video && i.typ !== "gutschein" && i.typ !== "playlist") {
      const nochmal = el("button", { class: "btn btn-leise", type: "button", text: TEXTE.videoNochmal });
      nochmal.addEventListener("click", () => videoAbspielen(tag, i, hatEndVideo(i) ? "ende" : "start"));
      knoepfe.append(nochmal);
    }
    teile.push(knoepfe);
    c.append(...teile);
    overlayOeffnen("#tuerchen-overlay");
  }

  // ---------- Tresor (Escape-Room) ----------
  const hatTresorInhalt = (t) => TUERCHEN[t] && (TUERCHEN[t].buchstabe || TUERCHEN[t].hinweis);

  // Legt Buchstabe/Hinweis eines Tages in den Tresor. Gibt true zurück, wenn er neu ist.
  function tresorSammeln(tag) {
    if (!hatTresorInhalt(tag) || gesammelt.has(tag)) return false;
    gesammelt.add(tag);
    schreib(SPEICHER.tresor, [...gesammelt]);
    neuImTresor.add(tag);
    schreib(SPEICHER.tresorNeu, [...neuImTresor]);
    tresorLeisteBauen();
    return true;
  }

  // Was im Tresor liegt: Gesammeltes und alle vergangenen Tage (nach Datum, nicht nach Gerät)
  function tresorInhalt() {
    return Object.keys(TUERCHEN).map(Number)
      .filter((t) => hatTresorInhalt(t) && freigeschaltet(t) && (TESTMODUS || gesammelt.has(t) || vorbei(t)));
  }

  // Immer gleich durcheinander: neue Buchstaben landen irgendwo dazwischen.
  // Feste Plätze pro Tag, so gewählt, dass an keinem Tag Teile der Lösung am Stück stehen.
  const MISCH_PLATZ = { 2: 86, 3: 55, 4: 5, 6: 69, 7: 41, 8: 69.5, 9: 31, 10: 14, 11: 68.5, 12: 18, 13: 62, 15: 57, 17: 68.3, 18: 21, 19: 63, 20: 82, 21: 53, 22: 22, 23: 15 };
  const mischWert = (t) => (t in MISCH_PLATZ ? MISCH_PLATZ[t] : ((t * 37) % 97));

  function tresorLeisteBauen() {
    const tage = tresorInhalt();
    const leiste = $("#tresor-leiste");
    // Erst sichtbar nach der ersten Buchstaben-Karte (im Testmodus und für vergangene Tage immer)
    leiste.hidden = tage.length === 0 || !(tresorInfoGesehen || TESTMODUS || tage.some(vorbei));
    untenAktualisieren();
    const mini = $("#tresor-mini");
    mini.innerHTML = "";
    tage.filter((t) => TUERCHEN[t].buchstabe).sort((a, b) => mischWert(a) - mischWert(b))
      .forEach((t) => mini.append(el("span", { class: "kachel klein", text: TUERCHEN[t].buchstabe })));
    const hinweise = tage.filter((t) => TUERCHEN[t].hinweis).length;
    if (hinweise) mini.append(el("span", { class: "tresor-zusatz", text: `+ ${hinweise} ${TEXTE.hinweis}${hinweise > 1 ? "e" : ""}` }));
    const istNeu = [...neuImTresor].some((t) => tage.includes(t));
    leiste.classList.toggle("neu", istNeu);
    untenAktualisieren();
  }

  // Unterer Bereich und „Zum Tresor“ nur zeigen, wenn dort schon etwas liegt
  function untenAktualisieren() {
    const leisten = [["#tresor-leiste", "zum Tresor"], ["#wallet-leiste", "zur Wallet"], ["#playlist-leiste", "zur Playlist"]]
      .filter(([sel]) => !$(sel).hidden);
    const untenLeer = leisten.length === 0;
    $("#unten").hidden = untenLeer;
    $("#runter-hinweis").hidden = untenLeer;
    // „Zum Tresor“, „Zum Tresor und zur Wallet“, „Zum Tresor, zur Wallet und zur Playlist“
    const teile = leisten.map(([, t]) => t);
    const satz = teile.length > 1 ? teile.slice(0, -1).join(", ") + " und " + teile[teile.length - 1] : (teile[0] || "zum Tresor");
    $("#runter-hinweis .runter-text").textContent = satz.charAt(0).toUpperCase() + satz.slice(1);
    $("#runter-hinweis").classList.toggle("neu", leisten.some(([sel]) => $(sel).classList.contains("neu")));
  }

  // Karte schließen und runter zum Tresor bzw. zur Wallet scrollen
  function zuUnten(ziel) {
    overlaysSchliessen();
    setTimeout(() => ($(ziel).hidden ? $("#unten") : $(ziel)).scrollIntoView({ behavior: reduziert ? "auto" : "smooth", block: "center" }), 450);
  }

  // ---------- Wallet (Gutscheine) ----------
  // Ein Gutschein liegt drin, sobald das Türchen offen war (oder der Tag vorbei ist)
  function walletInhalt() {
    return Object.keys(TUERCHEN).map(Number).sort((a, b) => a - b)
      .filter((t) => (TUERCHEN[t].typ === "gutschein" && freigeschaltet(t) && (TESTMODUS || offen.has(t) || vorbei(t)))
        || (TUERCHEN[t].typ === "finale" && freigeschaltet(t) && (TESTMODUS || finaleGelocht())));
  }

  function walletBauen() {
    const tage = walletInhalt();
    const leiste = $("#wallet-leiste");
    leiste.hidden = tage.length === 0;
    $("#wallet-mini").textContent = TEXTE.walletAnzahl(tage.length);
    const istNeu = tage.some((t) => !walletGesehen.has(t));
    leiste.classList.toggle("neu", istNeu);
    untenAktualisieren();
  }

  function walletOeffnen() {
    const tage = walletInhalt();
    const liste = $("#wallet-liste");
    liste.innerHTML = "";
    tage.forEach((t, n) => {
      const i = TUERCHEN[t];
      const g = el("div", { class: "gutschein wallet-gutschein" + (walletGesehen.has(t) ? "" : " frisch") },
        el("p", { class: "gutschein-label", text: `GUTSCHEIN · ${t}. Dezember` }),
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null);
      g.style.animationDelay = `${n * 80}ms`;
      liste.append(g);
    });
    tage.forEach((t) => walletGesehen.add(t));
    schreib(SPEICHER.wallet, [...walletGesehen]);
    walletBauen();
    overlayOeffnen("#wallet-overlay");
  }
  $("#wallet-leiste").addEventListener("click", walletOeffnen);

  function tresorOeffnen() {
    const tage = tresorInhalt();
    $("#tresor-intro").textContent = typeof TRESOR_TEXT === "string" ? TRESOR_TEXT : "";
    const b = $("#tresor-buchstaben");
    b.innerHTML = "";
    tage.filter((t) => TUERCHEN[t].buchstabe).sort((x, y) => mischWert(x) - mischWert(y)).forEach((t, n) => {
      const k = el("span", { class: "kachel" + (neuImTresor.has(t) ? " frisch" : ""), text: TUERCHEN[t].buchstabe });
      k.style.animationDelay = `${n * 60}ms`;
      b.append(k);
    });
    const h = $("#tresor-hinweise");
    h.innerHTML = "";
    tage.filter((t) => TUERCHEN[t].hinweis).sort((x, y) => x - y).forEach((t, n) => {
      h.append(el("div", { class: "loesung tresor-hinweis" },
        el("strong", { text: `${TEXTE.hinweis} ${n + 1}: ` }), document.createTextNode(TUERCHEN[t].hinweis)));
    });
    neuImTresor.clear();
    schreib(SPEICHER.tresorNeu, []);
    tresorLeisteBauen();
    overlayOeffnen("#tresor-overlay");
  }
  $("#tresor-leiste").addEventListener("click", tresorOeffnen);
  $("#runter-hinweis").addEventListener("click", (e) => {
    e.preventDefault();
    $("#unten").scrollIntoView({ behavior: reduziert ? "auto" : "smooth", block: "start" });
  });

  // ---------- Playlist ----------
  const coverUrl = (id, gross) => `https://i.scdn.co/image/ab67616d${gross ? "0000b273" : "00001e02"}${id}`;
  const spotifyUrl = (id) => `https://open.spotify.com/track/${id}`;
  const alleSongs = (i) => (i.songDesTages ? [Object.assign({ desTages: true }, i.songDesTages)] : []).concat(i.songs || [])
    .concat(...(i.konzerte || []).map((k) => k.songs || []));

  // Cover mit Ersatz (lila Fläche mit Note), falls das Bild nicht lädt
  function coverBild(klasse, src, alt) {
    const img = el("img", { src, alt, loading: "lazy" });
    img.addEventListener("error", () => img.remove());
    return el("span", { class: "cover " + klasse }, img);
  }

  // Eine Zeile wie in Spotify: Cover, Titel, Interpret, ▶. Antippen öffnet den Song.
  // Den Satz zum Song gibt es nur im Türchen, nicht in „Unsere Playlist“.
  function songZeile(s, n, mitSatz) {
    const a = el("a", { class: "song", href: spotifyUrl(s.spotify), target: "_blank", rel: "noopener" },
      coverBild("song-cover", coverUrl(s.cover), ""),
      el("span", { class: "song-info" },
        el("span", { class: "song-titel", text: s.titel }),
        el("span", { class: "song-interpret", text: s.interpret }),
        mitSatz && s.satz ? el("span", { class: "song-satz", text: s.satz }) : null),
      el("span", { class: "song-play", "aria-hidden": "true" }));
    a.querySelector(".song-play").innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
    a.style.animationDelay = `${300 + n * 110}ms`;
    return a;
  }

  function playlistBauen(tag, i) {
    const box = el("div", { class: "playlist" });
    function songsZeigen() {
      box.innerHTML = "";
      if (i.komplett) { komplettZeigen(); return; }
      const d = i.songDesTages;
      if (i.titel) box.append(el("h2", { text: i.titel }));
      if (d) {
        const platte = el("a", { class: "platte", href: spotifyUrl(d.spotify), target: "_blank", rel: "noopener" },
          el("span", { class: "platte-scheibe", "aria-hidden": "true" }),
          coverBild("platte-cover", coverUrl(d.cover, true), `${d.titel} – ${d.interpret}`));
        box.append(el("div", { class: "des-tages" },
          el("p", { class: "gutschein-label", text: TEXTE.songDesTages }),
          platte,
          el("p", { class: "des-tages-titel", text: d.titel }),
          el("p", { class: "song-interpret", text: d.interpret }),
          d.satz ? el("p", { class: "des-tages-satz", text: d.satz }) : null));
      }
      if (i.songs && i.songs.length) {
        if (i.zwischentitel) box.append(el("p", { class: "playlist-zwischen", text: i.zwischentitel }));
        box.append(el("div", { class: "song-liste" }, ...i.songs.map((s, n) => songZeile(s, n, true))));
      }
      if (i.konzerte && i.konzerte.length) {
        if (i.zwischentitel) box.append(el("p", { class: "playlist-zwischen", text: i.zwischentitel }));
        let n = 0;
        i.konzerte.forEach((k) => {
          const teil = el("div", { class: "konzert" },
            el("p", { class: "gutschein-label konzert-kopf", text: [k.name, k.datum, k.ort].filter(Boolean).join(" · ") }),
            k.bild ? el("img", { class: "konzert-foto", src: k.bild, alt: k.name, loading: "lazy" }) : null);
          if (k.video) {
            const v = el("button", { class: "btn btn-leise konzert-video", type: "button", text: TEXTE.konzertVideo });
            v.addEventListener("click", () => {
              const x = { video: k.video, videobild: k.videobild };
              vollbildVorbereiten(x);
              vollbildStarten(tag, x, "extra");
            });
            teil.append(v);
          }
          teil.append(el("div", { class: "song-liste" }, ...(k.songs || []).map((s) => songZeile(s, n++, true))));
          box.append(teil);
        });
      }
      if (i.tippText) box.append(el("p", { class: "playlist-tipp", text: i.tippText }));
      const w = el("button", { class: "btn weiter", type: "button", text: TEXTE.weiter });
      w.addEventListener("click", () => { verweisZeigen(); $("#tuerchen-overlay .karte").scrollTop = 0; });
      box.append(el("div", { class: "spiel-unten" }, w));
    }
    // Fertige Playlist: alle Songs der bisherigen Playlist-Türchen + Link zu Spotify
    function komplettZeigen() {
      if (i.titel) box.append(el("h2", { text: i.titel }));
      if (i.text) box.append(el("p", { class: "text", text: i.text }));
      if (i.spotifyPlaylist) box.append(el("div", { class: "zeile" },
        el("a", { class: "btn", href: i.spotifyPlaylist, target: "_blank", rel: "noopener", text: i.spotifyKnopf || "In Spotify öffnen" })));
      if (i.zwischentitel) box.append(el("p", { class: "playlist-zwischen", text: i.zwischentitel }));
      let n = 0;
      Object.keys(TUERCHEN).map(Number).sort((a, b) => a - b)
        .filter((t) => t < tag && TUERCHEN[t].typ === "playlist" && alleSongs(TUERCHEN[t]).length)
        .forEach((t) => {
          const g = TUERCHEN[t];
          const gruppe = el("div", { class: "playlist-gruppe" },
            el("p", { class: "gutschein-label", text: `${(g.gruppe || "").toUpperCase()} · ${t}. Dezember` }));
          alleSongs(g).forEach((s) => gruppe.append(songZeile(s, n++)));
          box.append(gruppe);
        });
      if (i.tippText) box.append(el("p", { class: "playlist-tipp", text: i.tippText }));
      const knoepfe = el("div", { class: "spiel-unten" });
      if (hatTresorInhalt(tag) && !gesammelt.has(tag)) {
        const w = el("button", { class: "btn weiter", type: "button", text: TEXTE.weiter });
        w.addEventListener("click", () => { gespielt.add(tag); schreib(SPEICHER.gespielt, [...gespielt]); playlistLeisteBauen(); tresorSammeln(tag); abschlussZeigen(tag, i); });
        knoepfe.append(w);
      } else {
        const z = el("button", { class: "btn", type: "button", text: TEXTE.zurPlaylist });
        z.addEventListener("click", () => zuUnten("#playlist-leiste"));
        knoepfe.append(z);
      }
      box.append(knoepfe);
    }
    function verweisZeigen() {
      box.innerHTML = "";
      box.append(
        el("div", { class: "tresor-gross playlist-gross", "aria-hidden": "true" }),
        el("h2", { text: i.verweisTitel || "" }),
        el("p", { class: "text", text: i.verweisText || "" }));
      box.querySelector(".playlist-gross").innerHTML = NOTEN_SVG;
      playlistLeisteBauen();
      const knoepfe = el("div", { class: "zeile abschluss-knoepfe" });
      if (hatTresorInhalt(tag) && !gesammelt.has(tag)) {
        const w = el("button", { class: "btn", type: "button", text: TEXTE.weiter });
        w.addEventListener("click", () => { gespielt.add(tag); schreib(SPEICHER.gespielt, [...gespielt]); tresorSammeln(tag); abschlussZeigen(tag, i); });
        knoepfe.append(w);
      } else {
        const z = el("button", { class: "btn", type: "button", text: TEXTE.zurPlaylist });
        z.addEventListener("click", () => zuUnten("#playlist-leiste"));
        knoepfe.append(z);
      }
      box.append(knoepfe);
    }
    songsZeigen();
    return box;
  }

  const NOTEN_SVG = '<svg viewBox="0 0 120 100" width="120" height="100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M45 74V20l50-10v54"/><path d="M45 34l50-10"/><circle cx="34" cy="74" r="11"/><circle cx="84" cy="64" r="11"/></svg>';

  // Tage mit Songs, die schon freigeschaltet sind (Türchen offen oder Tag vorbei)
  function playlistTage() {
    return Object.keys(TUERCHEN).map(Number).sort((a, b) => a - b)
      .filter((t) => TUERCHEN[t].typ === "playlist" && freigeschaltet(t) && (TESTMODUS || offen.has(t) || vorbei(t)));
  }

  function playlistLeisteBauen() {
    const tage = playlistTage();
    const leiste = $("#playlist-leiste");
    leiste.hidden = tage.length === 0;
    const n = tage.reduce((s, t) => s + alleSongs(TUERCHEN[t]).length, 0);
    $("#playlist-mini").textContent = TEXTE.playlistAnzahl(n);
    leiste.classList.toggle("neu", tage.some((t) => !playlistGesehen.has(t)));
    untenAktualisieren();
  }

  function playlistOeffnen() {
    const tage = playlistTage();
    const liste = $("#playlist-liste");
    liste.innerHTML = "";
    let n = 0;
    const komplett = tage.map((t) => TUERCHEN[t]).find((i) => i.komplett && i.spotifyPlaylist);
    if (komplett) liste.append(el("div", { class: "zeile playlist-spotify" },
      el("a", { class: "btn", href: komplett.spotifyPlaylist, target: "_blank", rel: "noopener", text: komplett.spotifyKnopf || "In Spotify öffnen" })));
    tage.filter((t) => alleSongs(TUERCHEN[t]).length).forEach((t) => {
      const i = TUERCHEN[t];
      const gruppe = el("div", { class: "playlist-gruppe" + (playlistGesehen.has(t) ? "" : " frisch") },
        el("p", { class: "gutschein-label", text: `${(i.gruppe || "").toUpperCase()} · ${t}. Dezember` }));
      alleSongs(i).forEach((s) => gruppe.append(songZeile(s, n++)));
      liste.append(gruppe);
    });
    tage.forEach((t) => playlistGesehen.add(t));
    schreib(SPEICHER.playlist, [...playlistGesehen]);
    playlistLeisteBauen();
    overlayOeffnen("#playlist-overlay");
  }
  $("#playlist-leiste").addEventListener("click", playlistOeffnen);

  // ---------- Overlays ----------
  let letzterFokus = null;
  // Startseite nicht scrollbar, solange eine Karte oder ein Video offen ist
  let gesperrtBei = null;
  function scrollSperreAnpassen() {
    const offen = [...document.querySelectorAll(".overlay")].some((o) => !o.hidden) || !vb.hidden;
    const b = document.body;
    if (offen && gesperrtBei === null) {
      gesperrtBei = scrollY;
      Object.assign(b.style, { position: "fixed", top: `-${gesperrtBei}px`, left: "0", right: "0", width: "100%" });
    } else if (!offen && gesperrtBei !== null) {
      const y = gesperrtBei;
      gesperrtBei = null;
      ["position", "top", "left", "right", "width"].forEach((k) => (b.style[k] = ""));
      scrollTo(0, y);
    }
  }
  const sperrBeobachter = new MutationObserver(scrollSperreAnpassen);
  [...document.querySelectorAll(".overlay"), vb].forEach((e) => sperrBeobachter.observe(e, { attributes: true, attributeFilter: ["hidden"] }));

  function overlayOeffnen(sel, ohneAnimation = false) {
    letzterFokus = document.activeElement;
    const o = $(sel);
    // Nur beim Erscheinen festlegen, ob die Karte aufploppt (ein späteres Umschalten würde sie nochmal aufploppen lassen)
    if (o.hidden) o.classList.toggle("ohne-animation", ohneAnimation);
    o.hidden = false;
    o.querySelector(".schliessen").focus();
  }
  function overlaysSchliessen() {
    const warTuerchen = !$("#tuerchen-overlay").hidden;
    document.querySelectorAll(".overlay").forEach((o) => (o.hidden = true));
    if (warTuerchen) rausZoomen();
    if (letzterFokus) letzterFokus.focus({ preventScroll: true });
  }
  document.querySelectorAll(".overlay").forEach((o) => {
    o.addEventListener("click", (e) => {
      if (e.target === o || e.target.closest("[data-schliessen]")) overlaysSchliessen();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (vbAktiv) vollbildBeenden(); else overlaysSchliessen();
  });

  // ---------- Untertitel ----------
  function untertitelSetzen() {
    const u = $("#untertitel");
    if (TESTMODUS) { u.textContent = "Vorschau aller Türchen"; return; }
    const vorStart = jetzt < new Date(KALENDER_JAHR, 11, 1);
    const nachEnde = jetzt >= new Date(KALENDER_JAHR, 11, 25);
    if (vorStart) {
      const n = tageBis(1);
      u.textContent = n <= 1 ? "Morgen geht's los mit dem ersten Türchen 💜" : `Noch ${n} Tage bis zum ersten Türchen`;
    } else if (nachEnde) {
      u.textContent = "Frohe Weihnachten 💜";
    } else {
      const t = jetzt.getDate();
      u.textContent = offen.has(t) ? "Bis morgen! Das nächste Türchen wartet schon." : `Heute ist Türchen ${t} dran 💜`;
    }
  }

  // ---------- Stil & Foto ----------
  function hintergrundSetzen() {
    const h = $("#hintergrund");
    const eigenes = lies(SPEICHER.foto, null);
    const quelle = eigenes || HINTERGRUND_FOTO;
    const test = new Image();
    test.onload = () => { h.classList.remove("kein-foto"); h.style.backgroundImage = `url("${quelle}")`; hgBild.src = quelle; };
    test.onerror = () => { h.classList.add("kein-foto"); h.style.backgroundImage = ""; };
    test.src = quelle;
    $("#foto-reset").hidden = !eigenes;
  }

  function stilAnwenden() {
    document.body.dataset.theme = einstellungen.stil;
    $("#foto-optionen").hidden = einstellungen.stil !== "foto";
    document.querySelectorAll(".stil-option").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.stil === einstellungen.stil)));
  }

  function einstellungenBauen() {
    const w = $("#stil-wahl");
    STILE.forEach((s) => {
      const muster = el("span", { class: "muster", style: `background:${s.vorschau[0]}` });
      for (let i = 0; i < 8; i++) muster.append(el("i", { style: `background:${s.vorschau[1]}` }));
      const b = el("button", { class: "stil-option", type: "button", "data-stil": s.id, "aria-pressed": "false" }, muster, el("span", { text: s.name }));
      b.addEventListener("click", () => {
        einstellungen.stil = s.id;
        schreib(SPEICHER.einstellungen, einstellungen);
        stilAnwenden();
      });
      w.append(b);
    });

    const schalter = $("#schnee-schalter");
    schalter.checked = einstellungen.schnee;
    schalter.addEventListener("change", () => {
      einstellungen.schnee = schalter.checked;
      schreib(SPEICHER.einstellungen, einstellungen);
      schnee.setAktiv(einstellungen.schnee);
    });

    const toene = $("#toene-schalter");
    toene.checked = einstellungen.toene;
    toene.addEventListener("change", () => {
      einstellungen.toene = toene.checked;
      schreib(SPEICHER.einstellungen, einstellungen);
      if (toene.checked) ton.zoom();
    });

    $("#foto-input").addEventListener("change", async (e) => {
      const datei = e.target.files && e.target.files[0];
      if (!datei) return;
      try {
        const daten = await bildVerkleinern(datei, 1600);
        if (!schreib(SPEICHER.foto, daten)) { toast("Das Foto ist leider zu groß zum Speichern."); return; }
        hintergrundSetzen();
        toast("Foto gespeichert 📸");
      } catch {
        toast("Das Foto konnte nicht geladen werden.");
      }
      e.target.value = "";
    });
    $("#foto-reset").addEventListener("click", () => {
      try { localStorage.removeItem(SPEICHER.foto); } catch {}
      hintergrundSetzen();
    });

    $("#einstellungen-btn").addEventListener("click", () => overlayOeffnen("#einstellungen-overlay"));
  }

  function bildVerkleinern(datei, max) {
    return new Promise((ok, fehler) => {
      const url = URL.createObjectURL(datei);
      const img = new Image();
      img.onload = () => {
        const f = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * f);
        c.height = Math.round(img.height * f);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); fehler(); };
      img.src = url;
    });
  }

  // ---------- Schneefall ----------
  const schnee = (() => {
    const canvas = $("#schnee");
    const ctx = canvas.getContext("2d");
    let flocken = [], aktiv = false, frame = null, b = 0, h = 0;
    function groesse() {
      const dpr = window.devicePixelRatio || 1;
      b = innerWidth; h = innerHeight;
      canvas.width = b * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function neu(oben) {
      return { x: Math.random() * b, y: oben ? -10 : Math.random() * h, r: 1 + Math.random() * 2.6, v: .3 + Math.random() * .9, w: Math.random() * Math.PI * 2 };
    }
    function zeichnen() {
      ctx.clearRect(0, 0, b, h);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flocken) {
        f.y += f.v; f.w += .01; f.x += Math.sin(f.w) * .4;
        if (f.y > h + 10) Object.assign(f, neu(true));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      }
      frame = requestAnimationFrame(zeichnen);
    }
    function setAktiv(an) {
      aktiv = an;
      cancelAnimationFrame(frame);
      if (!an) { ctx.clearRect(0, 0, b, h); return; }
      groesse();
      const anzahl = Math.round(Math.min(90, b / 6));
      flocken = Array.from({ length: anzahl }, () => neu(false));
      zeichnen();
    }
    addEventListener("resize", () => aktiv && groesse());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(frame); else if (aktiv) zeichnen();
    });
    return {
      setAktiv,
      pausieren() { cancelAnimationFrame(frame); ctx.clearRect(0, 0, b, h); },
      weiter() { cancelAnimationFrame(frame); if (aktiv && !document.hidden) zeichnen(); },
    };
  })();

  // ---------- Zoom-Sound (wird im Browser erzeugt, keine Datei nötig) ----------
  const ton = (() => {
    let ctx = null;
    function kontext() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    // Eigene Sound-Datei aus inhalte.js (TUER_SOUND), sonst eingebauter Zoom
    const dateiQuelle = typeof TUER_SOUND === "string" ? TUER_SOUND.trim() : "";
    let datei = null;
    if (dateiQuelle) {
      datei = new Audio(dateiQuelle);
      datei.preload = "auto";
      datei.addEventListener("error", () => { datei = null; });
    }

    function zoom() {
      if (!einstellungen.toene) return;
      kontext();
      if (datei) {
        try { datei.pause(); datei.currentTime = 0; } catch {}
        datei.play().catch(eingebaut);
        return;
      }
      eingebaut();
    }

    function eingebaut() {
      const c = kontext();
      if (!c) return;
      const t = c.currentTime + 0.01;
      const dauer = 0.75;
      // Rauschen, das von tief nach hoch "zischt"
      const puffer = c.createBuffer(1, Math.floor(c.sampleRate * dauer), c.sampleRate);
      const d = puffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const rauschen = c.createBufferSource();
      rauschen.buffer = puffer;
      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(250, t);
      filter.frequency.exponentialRampToValueAtTime(6000, t + dauer * 0.8);
      const lautst = c.createGain();
      lautst.gain.setValueAtTime(0.0001, t);
      lautst.gain.exponentialRampToValueAtTime(0.6, t + 0.28);
      lautst.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      rauschen.connect(filter).connect(lautst).connect(c.destination);
      rauschen.start(t);
      rauschen.stop(t + dauer);
      // Kleines Glitzern am Ende
      [1318.5, 1760, 2637].forEach((hz, i) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = hz;
        const g = c.createGain();
        const s = t + 0.38 + i * 0.075;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.13, s + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.7);
        o.connect(g).connect(c.destination);
        o.start(s);
        o.stop(s + 0.75);
      });
    }
    return { zoom, kontext };
  })();

  // ---------- Hintergrundmusik ----------
  // Läuft über Web Audio, damit sie auch auf dem iPhone leiser gestellt werden kann.
  const musik = (() => {
    const quelle = typeof HINTERGRUND_MUSIK === "string" ? HINTERGRUND_MUSIK.trim() : "";
    const knopf = $("#musik-btn");
    const schalter = $("#musik-schalter");
    const zeile = $("#musik-zeile");
    const NORMAL = 0.35;
    const PROZENT = typeof MUSIK_BEI_VIDEO === "number" ? Math.min(100, Math.max(0, MUSIK_BEI_VIDEO)) : 25;
    const LEISE = NORMAL * PROZENT / 100;
    let audio = null, gain = null, ziel = NORMAL, fadeTimer = null, pauseTimer = null;

    function anzeigen(sichtbar) { knopf.hidden = !sichtbar; zeile.hidden = !sichtbar; }
    function knopfStatus() {
      knopf.setAttribute("aria-pressed", String(einstellungen.musik));
      schalter.checked = einstellungen.musik;
    }
    function verbinden() {
      if (gain || !audio) return;
      const c = ton.kontext();
      if (!c) return;
      try {
        const q = c.createMediaElementSource(audio);
        gain = c.createGain();
        gain.gain.value = 0;
        q.connect(gain).connect(c.destination);
        audio.volume = 1;
      } catch { gain = null; }
    }
    function lautstaerke(wert, sek) {
      if (gain) {
        const c = ton.kontext();
        const t = c.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(gain.gain.value, t);
        gain.gain.linearRampToValueAtTime(wert, t + sek);
        return;
      }
      clearInterval(fadeTimer);
      const start = audio.volume, t0 = performance.now();
      fadeTimer = setInterval(() => {
        const p = Math.min(1, (performance.now() - t0) / (sek * 1000));
        audio.volume = Math.min(1, Math.max(0, start + (wert - start) * p));
        if (p >= 1) clearInterval(fadeTimer);
      }, 40);
    }
    function spielen() {
      if (!audio || !einstellungen.musik) return;
      verbinden();
      clearTimeout(pauseTimer);
      if (audio.paused) {
        if (!gain) audio.volume = 0;
        if (ersterStart && START) { try { audio.currentTime = START; } catch {} }
        audio.play().then(() => lautstaerke(ziel, 1.2)).catch(() => {});
      } else {
        lautstaerke(ziel, 0.8);
      }
    }
    function anhalten() {
      if (!audio || audio.paused) return;
      lautstaerke(0, 0.4);
      clearTimeout(pauseTimer);
      pauseTimer = setTimeout(() => audio.pause(), 450);
    }

    if (!quelle) { anzeigen(false); return { starten() {}, leise() {}, laut() {} }; }

    audio = new Audio(quelle);
    audio.preload = "auto";
    audio.addEventListener("error", () => anzeigen(false));

    // Start mittendrin und eigene Schleife (ohne Ausklang am Ende)
    const START = typeof MUSIK_START === "number" && MUSIK_START > 0 ? MUSIK_START : 0;
    const ENDE = typeof MUSIK_ENDE === "number" && MUSIK_ENDE > START ? MUSIK_ENDE : 0;
    let ersterStart = true, springt = false;
    audio.loop = !ENDE;
    audio.addEventListener("loadedmetadata", () => {
      if (ersterStart && START && START < audio.duration) audio.currentTime = START;
    });
    function vonVorne() {
      if (springt) return;
      springt = true;
      lautstaerke(0, 0.8);
      setTimeout(() => {
        audio.currentTime = 0;
        if (audio.paused) audio.play().catch(() => {});
        lautstaerke(ziel, 1.5);
        springt = false;
      }, 850);
    }
    audio.addEventListener("timeupdate", () => {
      if (ENDE && audio.currentTime >= ENDE - 0.9) vonVorne();
    });
    audio.addEventListener("ended", () => { audio.currentTime = 0; audio.play().catch(() => {}); });
    audio.addEventListener("playing", () => { ersterStart = false; });
    anzeigen(true);
    knopfStatus();

    function umschalten(an) {
      einstellungen.musik = an;
      schreib(SPEICHER.einstellungen, einstellungen);
      knopfStatus();
      an ? spielen() : anhalten();
    }
    knopf.addEventListener("click", () => umschalten(!einstellungen.musik));
    schalter.addEventListener("change", () => umschalten(schalter.checked));

    // Browser erlauben Ton erst nach dem ersten Antippen
    const erstesTippen = (e) => {
      if (e.target.closest && e.target.closest("#musik-btn, #musik-zeile")) return;
      document.removeEventListener("pointerdown", erstesTippen);
      ton.kontext();
      spielen();
    };
    document.addEventListener("pointerdown", erstesTippen);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { if (!audio.paused) audio.pause(); }
      else spielen();
    });

    return {
      starten() { spielen(); },
      leise() { ziel = LEISE; if (!audio.paused) lautstaerke(LEISE, 0.8); },
      laut() { ziel = NORMAL; if (!audio.paused) lautstaerke(NORMAL, 1.5); },
    };
  })();

  // ---------- Startbildschirm ----------
  // Der Knopf zählt als Antippen, deshalb darf die Musik sofort losgehen.
  function startbildschirm() {
    const start = $("#start");
    const knopf = $("#start-btn");
    const app = $("#app");
    knopf.focus();
    knopf.addEventListener("click", () => {
      ton.kontext();
      musik.starten();
      start.classList.add("weg");
      app.removeAttribute("aria-hidden");
      setTimeout(() => { start.hidden = true; }, reduziert ? 0 : 700);
    }, { once: true });
  }

  // ---------- Als App installieren ----------
  function installierenEinrichten() {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    const bereich = $("#app-installieren");
    const text = $("#installieren-text");
    const knopf = $("#installieren-btn");
    const istApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    if (istApp) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) {
      bereich.hidden = false;
      text.textContent = "In Safari unten auf Teilen (□↑) tippen und dann „Zum Home-Bildschirm“ wählen.";
    }
    let angebot = null;
    addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      angebot = e;
      bereich.hidden = false;
      text.textContent = "Dann ist der Kalender immer nur einen Tipp entfernt.";
      knopf.hidden = false;
    });
    knopf.addEventListener("click", async () => {
      if (!angebot) return;
      angebot.prompt();
      try { await angebot.userChoice; } catch {}
      angebot = null;
      bereich.hidden = true;
    });
    addEventListener("appinstalled", () => { bereich.hidden = true; toast("Installiert 🎄"); });
  }

  // ---------- Start ----------
  // Testseite: kein gelber Streifen. Zurücksetzen über ?reset in der Adresse
  $("#testmodus").hidden = !TESTMODUS || P !== "advent-";
  if (TESTMODUS && P !== "advent-" && new URLSearchParams(location.search).has("reset")) {
    try { Object.keys(localStorage).filter((k) => k.startsWith(P)).forEach((k) => localStorage.removeItem(k)); } catch {}
    location.replace(location.pathname);
  }
  einstellungenBauen();
  stilAnwenden();
  hintergrundSetzen();
  kalenderBauen();
  untertitelSetzen();
  tresorLeisteBauen();
  walletBauen();
  playlistLeisteBauen();
  schnee.setAktiv(einstellungen.schnee);
  startbildschirm();
  installierenEinrichten();
  videoVorladen();
  finaleVorladen();
})();
