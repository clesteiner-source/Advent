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

  const SPEICHER = { einstellungen: "advent-einstellungen", offen: "advent-offen", foto: "advent-eigenes-foto" };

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
  const SYMBOLE = { nachricht: "♥", gutschein: "🎟️", raetsel: "❓", video: "▶", foto: "♥" };
  function innenFuellen(tuer, tag) {
    const i = TUERCHEN[tag];
    const innen = tuer.querySelector(".tuer-innen");
    if (!i || innen.dataset.gefuellt) return;
    innen.dataset.gefuellt = "1";
    const symbol = () => { innen.classList.remove("mit-bild"); innen.textContent = SYMBOLE[i.typ] || "♥"; };
    const bild = i.vorschaubild || i.bild;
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
    if (i.video) innen.append(el("span", { class: "play-zeichen", text: "▶" }));
    innen.classList.add("mit-bild");
  }

  function tuerKlick(tag, tuer) {
    if (!freigeschaltet(tag)) {
      tuer.classList.remove("wackeln");
      void tuer.offsetWidth;
      tuer.classList.add("wackeln");
      const n = tageBis(tag);
      toast(n === 1 ? `Noch 1 Tag bis Türchen ${tag} ✨` : `Geduld! Noch ${n} Tage bis Türchen ${tag} ✨`);
      return;
    }
    const inhalt = TUERCHEN[tag];
    if (!inhalt) {
      toast("Hier wird noch gebastelt… schau später nochmal vorbei 💛");
      return;
    }
    if (tuer.classList.contains("offen")) {
      ton.zoom();
      karteZeigen(tag, inhalt);
    } else {
      ton.zoom();
      innenFuellen(tuer, tag);
      tuer.classList.add("offen");
      offen.add(tag);
      schreib(SPEICHER.offen, [...offen]);
      untertitelSetzen();
      setTimeout(() => karteZeigen(tag, inhalt), reduziert ? 0 : 650);
    }
  }

  // ---------- Inhalt anzeigen ----------
  function karteZeigen(tag, i) {
    const c = $("#karte-inhalt");
    c.innerHTML = "";
    const teile = [el("p", { class: "tag-label", text: `${tag}. Dezember` })];
    let video = null;
    if (i.video) {
      video = el("video", { src: i.video, controls: "", playsinline: "", preload: "auto" });
      video.playsInline = true;
      if (i.vorschaubild) video.setAttribute("poster", i.vorschaubild);
      video.addEventListener("play", () => musik.pausieren());
      video.addEventListener("pause", () => musik.fortsetzen());
      video.addEventListener("ended", () => musik.fortsetzen());
      teile.push(el("div", { class: "video-box" }, video));
    } else if (i.bild) {
      teile.push(el("img", { src: i.bild, alt: i.titel || "", loading: "lazy" }));
    }

    if (i.typ === "gutschein") {
      teile.push(el("div", { class: "gutschein" },
        el("p", { class: "gutschein-label", text: "GUTSCHEIN" }),
        el("h2", { text: i.titel || "" }),
        i.text ? el("p", { class: "text", text: i.text }) : null
      ));
    } else if (i.typ === "raetsel") {
      const loesung = el("p", { class: "loesung", text: i.loesung || "" });
      loesung.hidden = true;
      const knopf = el("button", { class: "btn", type: "button", text: "Auflösung zeigen", style: "margin-top:16px" });
      knopf.addEventListener("click", () => { loesung.hidden = false; knopf.remove(); });
      teile.push(el("h2", { text: i.titel || "Rätsel" }), el("p", { class: "text", text: i.frage || "" }), knopf, loesung);
    } else {
      if (i.titel) teile.push(el("h2", { text: i.titel }));
      if (i.text) teile.push(el("p", { class: "text", text: i.text }));
    }
    c.append(...teile);
    overlayOeffnen("#tuerchen-overlay");
    if (video) videoStarten(video);
  }

  function videoStarten(v) {
    v.muted = false;
    v.play().catch(() => {
      // Browser blockiert Ton ohne direkten Tipp: stumm starten + Knopf anbieten
      v.muted = true;
      v.play().catch(() => {});
      const knopf = el("button", { class: "btn ton-an", type: "button", text: "🔊 Ton an" });
      knopf.addEventListener("click", () => { v.muted = false; v.play().catch(() => {}); knopf.remove(); });
      v.parentElement.append(knopf);
    });
  }

  // ---------- Overlays ----------
  let letzterFokus = null;
  function overlayOeffnen(sel) {
    letzterFokus = document.activeElement;
    const o = $(sel);
    o.hidden = false;
    o.querySelector(".schliessen").focus();
  }
  function overlaysSchliessen() {
    document.querySelectorAll(".overlay video").forEach((v) => v.pause());
    document.querySelectorAll(".overlay").forEach((o) => (o.hidden = true));
    if (letzterFokus) letzterFokus.focus();
  }
  document.querySelectorAll(".overlay").forEach((o) => {
    o.addEventListener("click", (e) => {
      if (e.target === o || e.target.closest("[data-schliessen]")) overlaysSchliessen();
    });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") overlaysSchliessen(); });

  // ---------- Untertitel ----------
  function untertitelSetzen() {
    const u = $("#untertitel");
    if (TESTMODUS) { u.textContent = "Vorschau aller Türchen"; return; }
    const vorStart = jetzt < new Date(KALENDER_JAHR, 11, 1);
    const nachEnde = jetzt >= new Date(KALENDER_JAHR, 11, 25);
    if (vorStart) {
      const n = tageBis(1);
      u.textContent = n <= 1 ? "Morgen geht's los mit dem ersten Türchen ✨" : `Noch ${n} Tage bis zum ersten Türchen`;
    } else if (nachEnde) {
      u.textContent = "Frohe Weihnachten ❤";
    } else {
      const t = jetzt.getDate();
      u.textContent = offen.has(t) ? "Bis morgen! Das nächste Türchen wartet schon." : `Heute ist Türchen ${t} dran ✨`;
    }
  }

  // ---------- Stil & Foto ----------
  function hintergrundSetzen() {
    const h = $("#hintergrund");
    const eigenes = lies(SPEICHER.foto, null);
    const quelle = eigenes || HINTERGRUND_FOTO;
    const test = new Image();
    test.onload = () => { h.classList.remove("kein-foto"); h.style.backgroundImage = `url("${quelle}")`; };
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
    return { setAktiv };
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
  const musik = (() => {
    const quelle = typeof HINTERGRUND_MUSIK === "string" ? HINTERGRUND_MUSIK.trim() : "";
    const knopf = $("#musik-btn");
    const schalter = $("#musik-schalter");
    const zeile = $("#musik-zeile");
    const ZIEL = 0.35;
    let audio = null, pausiertWegenVideo = false, fadeTimer = null;

    function anzeigen(sichtbar) { knopf.hidden = !sichtbar; zeile.hidden = !sichtbar; }
    function knopfStatus() {
      knopf.setAttribute("aria-pressed", String(einstellungen.musik));
      schalter.checked = einstellungen.musik;
    }
    function fade(ziel, danach) {
      clearInterval(fadeTimer);
      fadeTimer = setInterval(() => {
        const v = audio.volume + (ziel > audio.volume ? 0.03 : -0.03);
        if (Math.abs(ziel - audio.volume) <= 0.03) {
          audio.volume = ziel; clearInterval(fadeTimer); danach && danach();
        } else audio.volume = Math.min(1, Math.max(0, v));
      }, 40);
    }
    function spielen() {
      if (!audio || !einstellungen.musik || pausiertWegenVideo) return;
      if (!audio.paused) return;
      audio.volume = 0;
      audio.play().then(() => fade(ZIEL)).catch(() => {});
    }
    function anhalten() { if (audio && !audio.paused) fade(0, () => audio.pause()); }

    if (!quelle) { anzeigen(false); return { starten() {}, pausieren() {}, fortsetzen() {} }; }

    audio = new Audio(quelle);
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("error", () => anzeigen(false));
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
      if (document.hidden) { if (audio && !audio.paused) audio.pause(); }
      else spielen();
    });

    return {
      starten() { spielen(); },
      pausieren() { pausiertWegenVideo = true; anhalten(); },
      fortsetzen() { pausiertWegenVideo = false; spielen(); },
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

  // ---------- Start ----------
  $("#testmodus").hidden = !TESTMODUS;
  einstellungenBauen();
  stilAnwenden();
  hintergrundSetzen();
  kalenderBauen();
  untertitelSetzen();
  schnee.setAktiv(einstellungen.schnee);
  startbildschirm();
})();
