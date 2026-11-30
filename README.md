# Adventskalender

Ein digitaler Adventskalender als Web-App für GitHub Pages.

## Dateien

| Datei | Wofür |
|---|---|
| `index.html` | Gerüst der Seite |
| `style.css` | Aussehen und die 5 Stile |
| `app.js` | Logik: Datumssperre, Animationen, Einstellungen, Schnee |
| `inhalte.js` | **Hier trägst du die Türchen ein** |
| `bilder/` | Fotos, z. B. `hintergrund.jpg` für den Foto-Stil |
| `sounds/` | Sound beim Öffnen als `tuer.mp3` |
| `musik/` | Hintergrundmusik als `hintergrund.mp3` |
| `videos/` | Videos für Türchen (.mp4, möglichst unter 25 MB) |

## Online stellen mit GitHub Pages

1. Auf github.com ein neues Repository anlegen (z. B. `advent`), **Public**.
2. „Add file → Upload files“ und alle Dateien samt Ordnern `bilder`, `musik` und `videos` hochladen.
3. Im Repository: **Settings → Pages**. Bei „Source“ *Deploy from a branch* wählen, Branch `main`, Ordner `/ (root)`, **Save**.
4. Nach 1–2 Minuten ist der Kalender online unter
   `https://DEIN-NAME.github.io/advent/`

## Neue Türchen hinzufügen

In `inhalte.js` im Block `TUERCHEN` einen neuen Eintrag anlegen (Beispiele stehen in der Datei) und die Datei auf GitHub ersetzen. Bilder in den Ordner `bilder` legen, Videos in den Ordner `videos`.

**Videos:** Am besten als .mp4 vom Handy. Damit sie schnell starten, beim Umwandeln in HandBrake **„Web Optimized“** anhaken (sonst lädt der Browser erst die ganze Datei). Ein `vorschaubild` verhindert schwarzen Bildschirm beim Laden. GitHub nimmt im Browser nur Dateien bis 25 MB an. Längere Videos vorher verkleinern (z. B. in 720p exportieren) oder kürzen.

Am besten jeweils erst am Vorabend hochladen. Dann kann sie nicht im Code spicken.

## Vorschaubilder

Geöffnete Türchen zeigen ein kleines Bild. Das kannst du mit `vorschaubild` selbst festlegen. Ohne Angabe wird das Bild des Türchens bzw. ein Standbild aus dem Video genommen, bei reinen Texten ein Herz.

## Als App installieren

- **iPhone (Safari):** Teilen-Knopf → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“, oder in den Einstellungen des Kalenders auf „Auf dem Startbildschirm installieren“

Die App öffnet sich dann ohne Browserleiste, also wie im Vollbild.

## Musik-Startpunkt

In `inhalte.js` stellst du mit `MUSIK_START` ein, ab welcher Sekunde die Musik startet, und mit `MUSIK_ENDE`, wann sie wieder von vorne beginnt.

## Testen

- `…/advent/?test` öffnet alle Türchen (nur zum Ausprobieren)
- `…/advent/?datum=2026-12-05` tut so, als wäre heute der 5. Dezember

Geöffnete Türchen und Einstellungen werden im Browser gespeichert. Wenn du in deinem eigenen Browser testest, merkt er sich das. Für einen frischen Zustand kannst du ein privates Fenster nehmen.

## Einstellungen (Zahnrad oben rechts)

- Stil: Unser Foto, Dunkelrot, Gemütlich-warm, Elegant-minimal, Winter-Nacht
- Eigenes Hintergrundfoto vom Handy (bleibt nur auf dem Gerät)
- Schneefall an/aus
- Hintergrundmusik an/aus (auch über den Noten-Knopf oben)
- Sound beim Öffnen an/aus

## Musik und Ton

- Leg eine MP3 als `musik/hintergrund.mp3` ab. Sie startet beim ersten Antippen der Seite, weil Browser vorher keinen Ton erlauben, und läuft in Schleife.
- Läuft ein Video, pausiert die Musik und kommt danach sanft zurück.
- Sound beim Öffnen: Leg eine MP3 als `sounds/tuer.mp3` ab. Fehlt sie, spielt ein eingebauter Zoom-Sound. Der Sound kommt auch, wenn ein Türchen erneut geöffnet wird.
- Auf dem iPhone: Ist der Lautlos-Schalter an, bleibt der Zoom-Sound stumm.
