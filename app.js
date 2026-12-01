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
    }
    const istVideo = !!inhalt.video;
    if (istVideo) vollbildVorbereiten(inhalt);
    // Beim ersten Mal erst die Tür aufgehen lassen, dann reinzoomen
    reinZoomen(tuer, ersteMal ? 550 : 60, istVideo).then(() => {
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
  let vbAktiv = false, vbTag = null, vbInhalt = null;

  const vbLaden = $("#vollbild-laden");

  // Video und Standbild schon vorher laden, damit beim Öffnen nichts schwarz bleibt
  function videoQuelleSetzen(i) {
    const ziel = new URL(i.video, location.href).href;
    if (vbVideo.src !== ziel) {
      vbVideo.preload = "auto";
      vbVideo.src = i.video;
      vbVideo.load();
    }
    if (i.vorschaubild) {
      vbVideo.poster = i.vorschaubild;
      vb.style.backgroundImage = `url("${i.vorschaubild}")`;
      new Image().src = i.vorschaubild;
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

  function vollbildVorbereiten(i) {
    vbAktiv = false;
    videoQuelleSetzen(i);
    vbVideo.muted = false;
    vbVideo.volume = 0;
    // Noch während des Antippens einmal anspielen: so erlaubt auch das iPhone später den Ton
    vbVideo.play().then(() => {
      if (!vbAktiv) { vbVideo.pause(); vbVideo.currentTime = 0; }
    }).catch(() => {});
  }

  function vollbildStarten(tag, i) {
    vbTag = tag; vbInhalt = i; vbAktiv = true;
    vbBalken.style.width = "0%";
    vbTon.hidden = true;
    vbLaden.hidden = vbVideo.readyState >= 3;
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
    vb.classList.add("weg");
    setTimeout(() => { vb.hidden = true; }, 450);
    if (vbInhalt.titel || vbInhalt.text) karteZeigen(vbTag, vbInhalt);
    else rausZoomen();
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
    if (i.video) {
      const nochmal = el("button", { class: "btn btn-leise nochmal", type: "button", text: "▶ Video nochmal ansehen" });
      nochmal.addEventListener("click", () => {
        $("#tuerchen-overlay").hidden = true;
        vollbildVorbereiten(i);
        vollbildStarten(tag, i);
      });
      teile.push(nochmal);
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
  $("#testmodus").hidden = !TESTMODUS;
  einstellungenBauen();
  stilAnwenden();
  hintergrundSetzen();
  kalenderBauen();
  untertitelSetzen();
  schnee.setAktiv(einstellungen.schnee);
  startbildschirm();
  installierenEinrichten();
  videoVorladen();
})();
