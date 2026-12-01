// =====================================================================
//  INHALTE DES ADVENTSKALENDERS
//  Hier trägst du ein, was hinter den Türchen steckt.
//  Tipp: Lade neue Türchen erst kurz vorher hoch, dann kann sie nicht
//  vorab im Code spicken.
// =====================================================================

// Für welches Jahr gilt der Kalender? (Türchen N öffnet am N. Dezember)
const KALENDER_JAHR = 2026;

// Hintergrundfoto für den Foto-Stil (Datei in den Ordner "bilder" legen)
const HINTERGRUND_FOTO = "bilder/hintergrund.jpg";

// Hintergrundmusik (MP3 in den Ordner "musik" legen).
// Startet beim ersten Antippen der Seite (Browser erlauben keinen
// automatischen Ton vorher). Leer lassen ("") = keine Musik.
const HINTERGRUND_MUSIK = "musik/hintergrund.mp3";

// Ab welcher Sekunde die Musik startet (0 = von vorne).
const MUSIK_START = 16;
// Bei welcher Sekunde sie wieder von vorne anfängt (0 = am Ende der Datei).
// Bei "Stille Nacht" kommt ab Sekunde 170 nur noch Ausklang und Stille.
const MUSIK_ENDE = 169;

// Wie laut die Musik während eines Videos weiterläuft,
// in Prozent der normalen Lautstärke (0 = aus, 100 = gar nicht leiser).
const MUSIK_BEI_VIDEO = 50;

// Sound beim Öffnen eines Türchens (MP3 in den Ordner "sounds" legen).
// Fehlt die Datei, wird ein eingebauter Zoom-Sound gespielt.
const TUER_SOUND = "sounds/tuer.mp3";

// ---------------------------------------------------------------------
//  Mögliche Typen:
//
//  Nachricht:  { typ: "nachricht", titel: "...", text: `...` }
//  Foto:       { typ: "foto", bild: "bilder/tag5.jpg", titel: "...", text: `...` }
//  Gutschein:  { typ: "gutschein", titel: "...", text: `...` }
//  Rätsel:     { typ: "raetsel", titel: "...", frage: `...`, loesung: `...` }
//  Video:      { typ: "video", video: "videos/tag6.mp4", titel: "...", text: `...` }
//
//  Jeder Typ kann zusätzlich ein "bild" oder ein "video" haben.
//  Videos: als .mp4 in den Ordner "videos" legen, am besten unter 25 MB
//  (größere Dateien lässt GitHub im Browser nicht hochladen).
//  Videos starten beim Öffnen automatisch, die Musik pausiert so lange.
//
//  Vorschaubild: Geöffnete Türchen zeigen ein kleines Bild.
//  Mit "vorschaubild": "bilder/..." legst du es selbst fest.
//  Ohne Angabe wird das Bild des Türchens genommen, bei Videos ein
//  Standbild aus dem Video. Bei reinen Texten erscheint ein Herz.
//  (Bei Videos ist das "vorschaubild" auch das Standbild vor dem Abspielen.)
//  Text in `Backticks` darf über mehrere Zeilen gehen.
//  Türchen ohne Eintrag zeigen "Hier wird noch gebastelt".
// ---------------------------------------------------------------------

const TUERCHEN = {
  1: {
    typ: "video",
    video: "videos/tag1.mp4",
    vorschaubild: "bilder/tag1.jpg",
    titel: "Willkommen in der Weihnachtszeit",
    text: `Weihnachten auch am anderen Ende der Welt: Jeden Tag ein kleines bisschen "Wir".
    Reminder: hol dir die App auf den Homescreen: unten auf "Teilen" und dann "zum Home-Bildschirm hinzufügen".
    Bis gleich! Ich freu mich schon!
    `,
  },

  // Beispiele zum Kopieren (die zwei Schrägstriche am Anfang entfernen):
  //
  // 2: {
  //   typ: "gutschein",
  //   titel: "Ein Glühwein-Abend",
  //   text: `Einzulösen auf dem Weihnachtsmarkt deiner Wahl. Ich zahle.`,
  // },
  //
  // 3: {
  //   typ: "foto",
  //   bild: "bilder/tag3.jpg",
  //   titel: "Weißt du noch?",
  //   text: `Unser erster gemeinsamer Ausflug.`,
  // },
  //
  // 6: {
  //   typ: "video",
  //   video: "videos/tag6.mp4",
  //   titel: "Eine kleine Videobotschaft",
  //   text: `Ton an!`,
  // },
  //
  // 4: {
  //   typ: "raetsel",
  //   titel: "Kleines Rätsel",
  //   frage: `Wo haben wir uns das erste Mal geküsst?`,
  //   loesung: `Natürlich ...`,
  // },
};
