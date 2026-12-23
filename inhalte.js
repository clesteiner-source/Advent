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

// Text oben im Tresor (Erklärung zum Escape-Room)
const TRESOR_TEXT = `Hier sammelst du deine Buchstaben. Mal schauen, für was die noch wichtig werden.`;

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
//
//  Spiel-Türchen: "video" (Begrüßung) läuft beim Öffnen, danach kommt
//  das Spiel, danach "videoEnde" (nennt den Buchstaben), dann der Buchstabe.
//  "videobild" / "videobildEnde": Standbilder vor den Videos.
//  Bild-Quiz: typ "bildquiz" mit "runden" (bild, ort [Breite, Länge], datum, text).
//  Wordle: typ "wordle" mit "loesung" (beliebig lang). Versuche sind unbegrenzt,
//  sichtbar sind "zeilen" (Standard 6), danach rutscht alles eins nach oben.
//  Wörter, die nicht in worte.js stehen, werden abgelehnt.
//  "extraWorte: [...]" lässt zusätzliche Wörter zu.
//  "tipps: [...]" kann sie sich per Knopf einzeln holen.
//
//  Hitster: typ "hitster" mit "karten" (bild, name, datum) in richtiger Reihenfolge.
//
//  Galgenmännchen: typ "galgen" mit "loesung", "tipps", "verlorenText" (wenn das
//  Männchen hängt, danach darf sie weiterraten), "vorEndeText" (Karte vor "videoEnde").
//
//  Gutschein extra: "zwischenText" + "videoMitte" (Karte und zweites Video vor dem
//  Gutschein), "bonusText" + "bonusVideo" (Video unter dem Buchstaben).
//
//  Tresor: "buchstabe: "A"" legt nach dem zweiten Video einen Buchstaben in den
//  Tresor, "hinweis: `...`" einen Hinweis. Verpasste Tage kommen am
//  nächsten Tag automatisch dazu.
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

Bis gleich! Ich freu mich schon!`,
  },

  2: {
    typ: "bildquiz",
    titel: "Wo und wann war das?",
    text: `Vier Fotos von uns. Tipp auf die Karte, wo wir waren, und such dir den Tag aus. Mal sehen, wie gut du dich erinnerst. 💜`,
    // Kartenausschnitt am Anfang: [Breite, Länge, Zoom]
    kartenStart: [50.5, 6, 4],
    runden: [
      { bild: "bilder/tag2-1.jpg", ort: [49.4440258, 11.1255911], datum: "2025-11-13", text: "Backe Backe Kuchen: Einkaufen bei Zabo Edeka" },
      { bild: "bilder/tag2-2.jpg", ort: [49.4661173, 11.1624668], datum: "2026-03-24", text: "Laufen nach Laufamholz!" },
      { bild: "bilder/tag2-3.jpg", ort: [49.380938, 11.103516], datum: "2026-05-10", text: "Mit dem Radel zum Rothsee!" },
      { bild: "bilder/tag2-4.jpg", ort: [51.8924250, 0.2323360], datum: "2026-07-02", text: "Die Schmitts geschafft nach einer Woche London!" },
    ],
    // Begrüßungsvideo (läuft beim Öffnen) und zweites Video nach dem Spiel (nennt den Buchstaben)
    video: "videos/tag2.mp4",
    videobild: "bilder/tag2-video.jpg",
    videoEnde: "videos/tag2-ende.mp4",
    videobildEnde: "bilder/tag2-ende-video.jpg",
    buchstabe: "A",
  },

  3: {
    typ: "emojiquiz",
    titel: "Emoji-Rätsel",
    text: `Hinter ein paar Emojis versteckt sich heute ein Wort. Jedes Emoji ist ein Stück davon. Zum Beispiel: 🌧️ + 🏹 = Regen + Bogen = Regenbogen. Und jetzt du!`,
    knopf: "Los geht's",
    frage: "Welches Wort versteckt sich dahinter?",
    loesung: "Tegernsee",
    // Was sonst noch als richtig zählt (Groß/klein und kleine Tippfehler sind sowieso egal)
    erlaubt: ["Tegern See", "Tegern"],
    // Nach jedem „Komm nicht drauf“ kommt die nächste Stufe
    stufen: [
      { emojis: "☕☺️👀" },
      { emojis: "☕☺️🚣🏻‍♀️", text: "Vielleicht jetzt?" },
      { emojis: "☕☺️🚣🏻‍♀️", text: "Vielleicht jetzt?", tipp: "Kleiner Tipp: Es war ein Trip." },
      { emojis: "☕☺️🚣🏻‍♀️", text: "Vielleicht jetzt?", tipp: "Noch ein Tipp: Fahrradtour 🚲" },
    ],
    auswahlText: "Okay, okay … welcher See war's?",
    auswahl: ["Schliersee", "Tegernsee", "Chiemsee", "Starnberger See"],
    richtigText: "Jaaa, der Tegernsee! 💜",
    // Best-of wie eine Insta-Story (Bilder oder kurze MP4s, optional mit Text: { bild: "...", text: "..." })
    story: {
      titel: "Hier ein kleines Best-of:",
      sekunden: 5,
      bilder: ["bilder/tag3-1.jpg", "bilder/tag3-2.jpg", "bilder/tag3-3.jpg", "bilder/tag3-4.jpg", "bilder/tag3-5.jpg", "bilder/tag3-6.jpg", "bilder/tag3-7.jpg", "bilder/tag3-8.jpg"],
    },
    vorschaubild: "bilder/tag3-vorschau.jpg",
    video: "videos/tag3.mp4",
    videobild: "bilder/tag3-video.jpg",
    videoEnde: "videos/tag3-ende.mp4",
    videobildEnde: "bilder/tag3-ende-video.jpg",
    buchstabe: "T",
  },

  4: {
    typ: "wordle",
    titel: "Wordle",
    text: `Heute suchst du ein Wort mit 6 Buchstaben. Nach jedem Tipp verraten dir die Farben, wie nah du dran bist.`,
    knopf: "Los geht's",
    loesung: "APEROL",
    // Tipps, die sie sich auf Wunsch einzeln holen kann
    tipps: [
      "Ist oft in deiner Hand.",
      "Es ist orange.",
      "🎶 Ich trink heute, das ist kein Witz … 🎶",
    ],
    // Wörter, die nicht in der Wortliste stehen, aber trotzdem zählen sollen
    extraWorte: ["SPRITZ", "GELATO", "SALUTE", "CAMPARI", "PROSECCO"],
    richtigText: "Jaaa, Aperol! 💜 Cheers!",
    // Best-of wie eine Insta-Story
    story: {
      titel: "Hier ein kleines Best-of:",
      sekunden: 5,
      bilder: ["bilder/tag4-1.jpg", "bilder/tag4-2.jpg", "bilder/tag4-3.jpg", "bilder/tag4-4.jpg", "bilder/tag4-5.jpg", "bilder/tag4-6.jpg", "bilder/tag4-7.jpg", "bilder/tag4-8.jpg", "bilder/tag4-9.jpg", "bilder/tag4-10.jpg", "bilder/tag4-11.jpg"],
    },
    video: "videos/tag4.mp4",
    videobild: "bilder/tag4-video.jpg",
    videoEnde: "videos/tag4-ende.mp4",
    videobildEnde: "bilder/tag4-ende-video.jpg",
    buchstabe: "E",
  },

  5: {
    typ: "gutschein",
    // Langes Video läuft beim Öffnen, danach kommt die Gutschein-Karte (landet auch in der Wallet)
    video: "videos/tag5.mp4",
    videobild: "bilder/tag5-video.jpg",
    vorschaubild: "bilder/tag5-video.jpg",
    // Zweites Video nach „Weiter“, danach der Hinweis
    videoEnde: "videos/tag5-ende.mp4",
    videobildEnde: "bilder/tag5-ende-video.jpg",
    titel: "Ein Aperol mit mir",
    text: `Gilt für einen Aperol zusammen, wann und wo du willst. Cheers! 💜`,
    // Nach „Weiter“ kommt der erste Hinweis in den Tresor
    hinweis: `Es sind 3 bis 4 Teile.`,
  },

  6: {
    typ: "puzzle",
    titel: "Puzzle",
    text: `Happy Nikolaus und einen schönen 2. Advent! 💜 Heute warten zwei Fotos auf dich, jedes in 30 Teilen. Tipp zwei Teile nacheinander an, um sie zu tauschen, oder zieh ein Teil direkt an seinen Platz. Teile, die richtig liegen, bleiben dort.`,
    knopf: "Los geht's",
    // Die Fotos (hochkant 3:4), werden nacheinander gepuzzelt, und wie viele Teile
    puzzles: ["bilder/tag6-puzzle1.jpg", "bilder/tag6-puzzle2.jpg"],
    spalten: 5,
    zeilen: 6,
    hilfe: "Zwei Teile antippen = tauschen",
    zwischenText: "Eins geschafft! 💜",
    richtigText: "Geschafft! 💜",
    story: {
      titel: "Hier ein kleines Best-of:",
      sekunden: 5,
      bilder: ["bilder/tag6-1.jpg", "bilder/tag6-2.jpg", "bilder/tag6-3.jpg", "bilder/tag6-4.jpg", "bilder/tag6-5.jpg"],
    },
    vorschaubild: "bilder/tag6-vorschau.jpg",
    video: "videos/tag6.mp4",
    videobild: "bilder/tag6-video.jpg",
    videoEnde: "videos/tag6-ende.mp4",
    videobildEnde: "bilder/tag6-ende-video.jpg",
    buchstabe: "N",
  },

  7: {
    typ: "playlist",
    titel: "Heute gibt's was auf die Ohren 🎶",
    // Gruppe, unter der die Songs in „Unsere Playlist“ stehen
    gruppe: "Englische Banger",
    // Song des Tages: groß oben. cover = Bild-Nummer von Spotify, spotify = Song-Nummer von Spotify
    songDesTages: { titel: "Hey There Delilah", interpret: "Plain White T's", satz: "Hey there Lalaina 💜", spotify: "4RCWB3V8V0dignt99LZ8vH", cover: "beae6e69d6505fd379ef3081" },
    zwischentitel: "Dazu ein paar englische Banger:",
    songs: [
      { titel: "Ride", interpret: "Twenty One Pilots", spotify: "2Z8WuEywRWYTKe1NybPQEW", cover: "2df0d98a423025032d0db1f7" },
      { titel: "Bitter Sweet Symphony", interpret: "The Verve", spotify: "57iDDD9N9tTWe75x6qhStw", cover: "707d13d3f87652e737e94d45" },
      { titel: "Wake Me Up", interpret: "Avicii", spotify: "0nrRP2bk19rLc0orkWPQk2", cover: "e14f11f796cef9f9a82691a7" },
      { titel: "Kids", interpret: "MGMT", spotify: "1jJci4qxiYcOHhQR247rEU", cover: "abdf7749aeb5229dbf305f03" },
      { titel: "Mr. Brightside", interpret: "The Killers", spotify: "003vvx7Niy0yvhvHt4a68B", cover: "ccdddd46119a4ff53eaf1f5d" },
      { titel: "Teenage Dirtbag", interpret: "Wheatus", spotify: "25FTMokYEbEWHEdss5JLZS", cover: "0a3740efa638f10f14fabc46" },
      { titel: "Starships", interpret: "Nicki Minaj", spotify: "1oHNvJVbFkexQc0BpQp7Y4", cover: "85235715597dcd07bb9e0f84" },
    ],
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    verweisTitel: "Deine Playlist",
    verweisText: `Alle Songs findest du ab jetzt unten auf der Startseite in „Unsere Playlist“, gleich bei Tresor und Wallet. Bis Weihnachten kommen noch ein paar dazu. 🎶`,
    vorschaubild: "https://i.scdn.co/image/ab67616d00001e02beae6e69d6505fd379ef3081",
    video: "videos/tag7.mp4",
    videobild: "bilder/tag7-video.jpg",
    buchstabe: "I",
  },

  8: {
    typ: "memory",
    titel: "Memory",
    text: `Heute geht's um unsere Dates 💜 Zu jedem Date gehört ein Foto. Tipp zwei Karten an. Passen sie zusammen, bleiben sie offen.`,
    knopf: "Los geht's",
    // Je Paar: Foto + Titel des Dates (Karten werden gemischt)
    paare: [
      { bild: "bilder/tag8-1.jpg", titel: "Erstes Date hehe 💜" },
      { bild: "bilder/tag8-2.jpg", titel: "Backennnn" },
      { bild: "bilder/tag8-3.jpg", titel: "Double-Date" },
      { bild: "bilder/tag8-4.jpg", titel: "Schiiiiiii-foan" },
      { bild: "bilder/tag8-5.jpg", titel: "Falcons-Date" },
      { bild: "bilder/tag8-6.jpg", titel: "„Einfach die Kulturigen“-Date" },
    ],
    richtigText: "Alle Dates gefunden! 💜",
    uebersichtTitel: "Unsere Dates:",
    vorschaubild: "bilder/tag8-vorschau.jpg",
    // Kurzes Video zur Begrüßung, zweites Video nennt den Buchstaben
    video: "videos/tag8.mp4",
    videobild: "bilder/tag8-video.jpg",
    videoEnde: "videos/tag8-ende.mp4",
    videobildEnde: "bilder/tag8-ende-video.jpg",
    buchstabe: "S",
  },

  9: {
    typ: "bildquiz",
    titel: "Wo und wann war das? Runde 2",
    text: `Du kennst das Spiel schon 😉 Wieder ein paar Fotos von uns: Tipp auf die Karte, wo wir waren, und such dir den Tag aus. 💜`,
    kartenStart: [50.5, 6, 4],
    runden: [
      { bild: "bilder/tag9-1.jpg", ort: [49.4133197, 11.0777777], datum: "2025-12-12" },
      { bild: "bilder/tag9-2.jpg", ort: [49.4061920, 11.1713653], datum: "2025-10-11" },
      { bild: "bilder/tag9-3.jpg", ort: [49.4437112, 11.0933945], datum: "2025-07-31" },
      { bild: "bilder/tag9-4.jpg", ort: [49.4468147, 11.1180903], datum: "2025-07-15" },
    ],
    video: "videos/tag9.mp4",
    videobild: "bilder/tag9-video.jpg",
    videoEnde: "videos/tag9-ende.mp4",
    videobildEnde: "bilder/tag9-ende-video.jpg",
    buchstabe: "D",
  },

  10: {
    typ: "playlist",
    titel: "Laufschuhe an! 👟🎶",
    gruppe: "Laufen gehen",
    songDesTages: { titel: "Camilla", interpret: "YUNG SAINT PAUL", spotify: "4IgsV4j9x88UgXTiYSzMK5", cover: "11cbc2c7f2f2c44fcc9a4c11" },
    zwischentitel: "Dazu noch ein paar Songs für unsere Laufrunden:",
    songs: [
      { titel: "Don't Stop Me Now", interpret: "Queen", spotify: "5T8EDUDqKcs6OSOwEsfqG7", cover: "7c39dd133836c2c1c87e34d6" },
      { titel: "En nuit", interpret: "Videoclub", spotify: "2lrkXWzCJaXWJkAtBJB4Y1", cover: "3e96f255b298c63661bdb88e" },
      { titel: "Wolken am Abend", interpret: "Carlo5", spotify: "3XuQOQdOwgYbtLj1BI9kmv", cover: "b746cbbd1b534dfd8b9f5941" },
      { titel: "Angels Sippen Mashup", interpret: "Der Heimer, Symba, SDP", spotify: "2PY3iACMbiOw7r6tH9QjeP", cover: "67e31791c712349017c96e11" },
    ],
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    verweisTitel: "Deine Playlist",
    verweisText: `Die neuen Songs findest du auch unten auf der Startseite in „Unsere Playlist“. 🎶`,
    vorschaubild: "https://i.scdn.co/image/ab67616d00001e0211cbc2c7f2f2c44fcc9a4c11",
    video: "videos/tag10.mp4",
    videobild: "bilder/tag10-video.jpg",
    buchstabe: "A",
  },

  11: {
    typ: "wordle",
    titel: "Wordle",
    text: `Neues Wort, neues Glück 😉 Diesmal suchst du wieder ein Wort mit 6 Buchstaben. Die Farben kennst du ja schon.`,
    knopf: "Los geht's",
    loesung: "GELATO",
    tipps: [
      "Gibt's in ganz vielen Sorten.",
      "Am besten im Sommer, aber eigentlich geht's immer.",
      "Es ist italienisch. 🇮🇹",
    ],
    extraWorte: ["GELATO", "GELATI", "APEROL", "SPRITZ", "SALUTE"],
    richtigText: "Jaaa, Gelato! 💜 Buon appetito!",
    story: {
      titel: "Hier ein kleines Best-of:",
      sekunden: 5,
      bilder: ["bilder/tag11-1.jpg", "bilder/tag11-2.jpg", "bilder/tag11-3.jpg"],
    },
    video: "videos/tag11.mp4",
    videobild: "bilder/tag11-video.jpg",
    buchstabe: "T",
  },

  12: {
    typ: "gutschein",
    // Langes Video läuft beim Öffnen, danach kommt die Gutschein-Karte (landet auch in der Wallet)
    video: "videos/tag12.mp4",
    videobild: "bilder/tag12-video.jpg",
    vorschaubild: "bilder/tag12-video.jpg",
    // Kurzes Video nach „Weiter“, nennt den Buchstaben
    videoEnde: "videos/tag12-ende.mp4",
    videobildEnde: "bilder/tag12-ende-video.jpg",
    titel: "Ein Gelato mit mir",
    text: `Gestern gesucht, heute verschenkt: ein Gelato zusammen, wann und wo du willst. 🍨💜`,
    buchstabe: "E",
  },

  13: {
    typ: "playlist",
    titel: "Da waren wir aufm Konzert 🎤💜",
    gruppe: "Da waren wir aufm Konzert",
    songDesTages: { titel: "Paris Paris", interpret: "JBS", spotify: "5DCsBJ761OKZT9QAYljRB7", cover: "15f56c0e4fe0b6a28a399984" },
    zwischentitel: "Und dazu die Songs von unseren Konzerten:",
    konzerte: [
      {
        name: "Zartmann", datum: "Oktober 2024", ort: "Nürnberg Pop",
        bild: "bilder/tag14-zartmann.jpg", video: "videos/tag14-zartmann.mp4", videobild: "bilder/tag14-zartmann-video.jpg",
        songs: [
          { titel: "meinen die uns", interpret: "Zartmann, Kasi, Aaron, antonius", spotify: "3AB4Fi1stxmdaO3XWlMLbp", cover: "3ec55548762440e710e114b5" },
          { titel: "Rotkäppchen", interpret: "Zartmann, Drumla", spotify: "6JpaJctTqTob98rfmvHj3S", cover: "a07106edc53711ca519fd3ce" },
          { titel: "Ein Anruf entfernt", interpret: "Zartmann", spotify: "3P6AwmBOJiVgbvj3IWixNp", cover: "fd732adad0b7f1920be7a3a7" },
        ],
      },
      {
        name: "01099", datum: "13. Dezember 2025", ort: "Kia Metropol Arena",
        bild: "bilder/tag14-01099.jpg", video: "videos/tag14-01099.mp4", videobild: "bilder/tag14-01099-video.jpg",
        songs: [
          { titel: "25grad", interpret: "01099, Gustav, Kasi, antonius", spotify: "3WqXQTaG02tKFPxl5RZHI0", cover: "2fb9acc83d591b932e1fd2df" },
          { titel: "Durstlöscher", interpret: "01099, Gustav, Zachi", spotify: "66H9SpTz8GgyBls1TNdZL6", cover: "38ce584f7d74873bbda07c73" },
          { titel: "Leopard", interpret: "01099, Paul, Zachi", spotify: "66FCp1wKjmyMhe0j0U6zyy", cover: "d7663c4f0725ac4db47d848d" },
        ],
      },
      {
        name: "JBS", datum: "14. Mai 2026", ort: "Z-Bau",
        bild: "bilder/tag14-jbs.jpg", video: "videos/tag14-jbs.mp4", videobild: "bilder/tag14-jbs-video.jpg",
        songs: [
          { titel: "Mondschein", interpret: "MilleniumKid, JBS, Nike Helena, nasskalt.", spotify: "2SNyAzc1Oh7BXXWKxsdQu9", cover: "a3d6c595d1ecb2fbd5fac617" },
          { titel: "Unendlichkeit", interpret: "MilleniumKid, JBS", spotify: "5oUaUa8t6ld88QUCyYFb2H", cover: "b1416b0e4c26419e74bf386b" },
        ],
      },
    ],
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    verweisTitel: "Deine Playlist",
    verweisText: `Die neuen Songs findest du auch unten auf der Startseite in „Unsere Playlist“. 🎶`,
    vorschaubild: "https://i.scdn.co/image/ab67616d00001e0215f56c0e4fe0b6a28a399984",
    video: "videos/tag13.mp4",
    videobild: "bilder/tag13-video.jpg",
    buchstabe: "N",
  },

  14: {
    typ: "memory",
    titel: "Du bist mein(e) Lieblings-…",
    text: `Memory, Runde 2 😉 Diesmal mit noch mehr Karten: zwei Runden mit je 10 Paaren. Zu jedem Foto gehört ein Wort. Tipp zwei Karten an. Passen sie zusammen, bleiben sie offen. 💜`,
    knopf: "Los geht's",
    // Zwei Runden à 10 Paare: Foto + Wort (Karten werden je Runde gemischt)
    runden: [
      [
        { bild: "bilder/tag14-1.jpg", titel: "Videocall" },
        { bild: "bilder/tag14-2.jpg", titel: "Paraguay-Abenteurerin" },
        { bild: "bilder/tag14-3.jpg", titel: "Fahrradmaus" },
        { bild: "bilder/tag14-4.jpg", titel: "HIMYM-Supporterin" },
        { bild: "bilder/tag14-5.jpg", titel: "Mal-mehr-mal-weniger-Picky-Eaterin" },
        { bild: "bilder/tag14-6.jpg", titel: "Chauffeurin" },
        { bild: "bilder/tag14-7.jpg", titel: "London-Chaja" },
        { bild: "bilder/tag14-8.jpg", titel: "Fußball-Ignoriererin" },
        { bild: "bilder/tag14-9.jpg", titel: "Kerwa-Fränkin" },
        { bild: "bilder/tag14-10.jpg", titel: "Vegönerin" },
      ],
      [
        { bild: "bilder/tag14-11.jpg", titel: "Zimtschnecke" },
        { bild: "bilder/tag14-12.jpg", titel: "Rothsee-Date" },
        { bild: "bilder/tag14-13.jpg", titel: "Konzertpartnerin" },
        { bild: "bilder/tag14-14.jpg", titel: "Match" },
        { bild: "bilder/tag14-15.jpg", titel: "Beauty-Perle" },
        { bild: "bilder/tag14-16.jpg", titel: "After-Run-Hilde-Date" },
        { bild: "bilder/tag14-17.jpg", titel: "Beerpong-Teammate" },
        { bild: "bilder/tag14-18.jpg", titel: "Zukunftsmusik" },
        { bild: "bilder/tag14-19.jpg", titel: "Ice-Tigers-Ultra" },
        { bild: "bilder/tag14-20.jpg", titel: "Gelato-Perle" },
      ],
    ],
    zwischenText: "Runde 1 geschafft! 💜",
    richtigText: "Alles gefunden! 💜",
    uebersichtTitel: "Du bist mein(e) …",
    uebersichtVorsilbe: "Lieblings-",
    schlussText: "Dadurch hast du das Jahr zu meinem Lieblingsjahr gemacht 💜",
    vorschaubild: "bilder/tag14-vorschau.jpg",
    // Nur ein kurzes Begrüßungsvideo, danach direkt Hinweis 2
    video: "videos/tag14.mp4",
    videobild: "bilder/tag14-video.jpg",
    hinweis: `Am Ende steht kein Wer und kein Was, sondern ein Wo.`,
  },

  15: {
    typ: "playlist",
    titel: "Da waren wir aufm Konzert, Teil 2 🎤💜",
    gruppe: "Da waren wir aufm Konzert",
    songDesTages: { titel: "Friesenjung", interpret: "Ski Aggu, Joost, Otto Waalkes", spotify: "7b8Z1GU2plJy3aASZTiolF", cover: "1a3804c279594ebceecec4a2" },
    zwischentitel: "Und dazu die Songs von unseren Konzerten:",
    konzerte: [
      {
        name: "Ski Aggu",
        songs: [
          { titel: "Anders", interpret: "01099, Paul, Ski Aggu", spotify: "5TYmnScjaRecWuBqEaA7S5", cover: "856c63925f8df49af4c825ab" },
          { titel: "Party Sahne", interpret: "Ski Aggu, Endzone, Ericson", spotify: "47gFO4wiq9rLJo9vz0DP3q", cover: "e434ea78e7af24c8ace193e4" },
        ],
      },
      {
        name: "Ritter Lean",
        songs: [
          { titel: "Bienenstich", interpret: "Ritter Lean", spotify: "2SFW9XquZLYdRgQmuK8IWv", cover: "83f7314d5045ae6a6e473e37" },
          { titel: "Outfit Check", interpret: "Ritter Lean", spotify: "1SM6ss2QblSsTBJAyczfDN", cover: "9c0588ce8af3c3634d398483" },
          { titel: "Dua Lipa", interpret: "Ritter Lean", spotify: "5K4ihcq7sw3imhegdvz5gU", cover: "891d06688c26073cc0d293d8" },
        ],
      },
      {
        name: "Provinz",
        songs: [
          { titel: "Walzer", interpret: "Provinz", spotify: "1We3jgIztlD2Tkb0yOoX4b", cover: "2d1fe9f7311b6ae59aad645a" },
          { titel: "Fernweh", interpret: "Provinz", spotify: "1GxcjcnziJv8ewQrP1ojzU", cover: "4cd1bae322801731ad43abd9" },
          { titel: "Diego Maradona", interpret: "Provinz", spotify: "0vOGbYyA5ktPzHQwZL8Ig7", cover: "c542359968197142832bb885" },
        ],
      },
    ],
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    verweisTitel: "Deine Playlist",
    verweisText: `Die neuen Songs findest du auch unten auf der Startseite in „Unsere Playlist“. 🎶`,
    vorschaubild: "https://i.scdn.co/image/ab67616d00001e021a3804c279594ebceecec4a2",
    video: "videos/tag15.mp4",
    videobild: "bilder/tag15-video.jpg",
    buchstabe: "G",
  },

  16: {
    typ: "puzzle",
    titel: "Ride-Puzzle 🚲",
    text: `Puzzle, Runde 2 😉 Heute wartet ein Foto von einer unserer Fahrradtouren auf dich. Du weißt ja: Tipp zwei Teile an, um sie zu tauschen, oder zieh ein Teil direkt an seinen Platz. 💜`,
    knopf: "Los geht's",
    // Ein Foto im Querformat (16:9), 7 × 4 = 28 Teile
    puzzle: "bilder/tag16-puzzle.jpg",
    verhaeltnis: 1440 / 811,
    spalten: 7,
    zeilen: 4,
    hilfe: "Zwei Teile antippen = tauschen",
    richtigText: "Geschafft! 💜",
    vorschaubild: "bilder/tag16-vorschau.jpg",
    // Kurzes Video zur Begrüßung, langes Video am Ende
    video: "videos/tag16.mp4",
    videobild: "bilder/tag16-video.jpg",
    videoEnde: "videos/tag16-ende.mp4",
    videobildEnde: "bilder/tag16-ende-video.jpg",
    // Hinweis 3 für den Tresor
    hinweis: `Du wirst eine Tasche brauchen.`,
  },

  17: {
    typ: "emojiquiz",
    titel: "Emoji-Rätsel",
    text: `Emoji-Rätsel, Runde 2 😉 Die Emojis kennst du ja schon. Mal sehen, ob du draufkommst!`,
    knopf: "Los geht's",
    frage: "Was versteckt sich dahinter?",
    loesung: "Zoomania",
    // Was sonst noch als richtig zählt (Groß/klein und kleine Tippfehler sind sowieso egal)
    erlaubt: ["Zootopia", "Zoomania 2", "Zootopia 2", "Zoo Mania"],
    // Erst schwer, dann leichter, dann Tipps
    stufen: [
      { emojis: "🏙️🐾🚓" },
      { emojis: "🦥⏳📋", text: "Vielleicht jetzt?" },
      { emojis: "🐰👮‍♀️🤝🦊", text: "Und jetzt?" },
      { emojis: "🐰👮‍♀️🤝🦊", text: "Und jetzt?", tipp: "Kleiner Tipp: Es ist ein Animationsfilm." },
      { emojis: "🐰👮‍♀️🤝🦊", text: "Und jetzt?", tipp: "Noch ein Tipp: Ein Hase will Polizistin werden. 🐰" },
    ],
    auswahlText: "Okay, okay … welcher Film war's?",
    auswahl: ["Ice Age", "Zoomania", "Madagascar", "Der König der Löwen"],
    richtigText: "Jaaa, Zoomania! 💜",
    nachText: "Weißt du noch? Das war der erste Film, den wir zusammen geschaut haben!",
    vorschaubild: "bilder/tag17-video.jpg",
    video: "videos/tag17.mp4",
    videobild: "bilder/tag17-video.jpg",
    buchstabe: "T",
  },

  18: {
    typ: "galgen",
    titel: "Galgenmännchen",
    text: `Heute suchst du ein Wort mit 10 Buchstaben. Tipp einen Buchstaben nach dem anderen an. Aber Achtung: Mit jedem falschen wächst das Galgenmännchen. 💜`,
    knopf: "Los geht's",
    loesung: "FILMEABEND",
    loesungAnzeige: "Filmeabend",
    tipps: [
      "Geht am besten auf dem Sofa.",
      "Snacks sind Pflicht.",
      "Denk mal an das Türchen von gestern. 🐰",
    ],
    verlorenText: "Ups, das Männchen hängt! Von mir kriegst du aber noch eine Chance, und deine Buchstaben bleiben. 💜",
    richtigText: "Jaaa, Filmeabend! 💜",
    // Kurzes Video zur Begrüßung; nach dem Spiel erst die Karte, dann das Rutsch-Video
    video: "videos/tag18.mp4",
    videobild: "bilder/tag18-video.jpg",
    vorEndeText: "Weil sonst ja nicht so viel Spannendes im Kalender war: Hier ein Clem beim Rutschen",
    videoEnde: "videos/tag18-ende.mp4",
    videobildEnde: "bilder/tag18-ende-video.jpg",
    buchstabe: "H",
  },

  19: {
    typ: "gutschein",
    // Kurzes Video → Karte mit „zwischenText“ → langes Video → Gutschein → Buchstabe + Bonus-Video
    video: "videos/tag19.mp4",
    videobild: "bilder/tag19-video.jpg",
    vorschaubild: "bilder/tag19-video.jpg",
    zwischenText: "Trommelwirbel …",
    videoMitte: "videos/tag19-gutschein.mp4",
    videobildMitte: "bilder/tag19-gutschein-video.jpg",
    titel: "Ein Filmeabend mit mir",
    text: `Du sagst nur, welchen Film. Um Snacks und alles andere kümmer ich mich. 💜`,
    buchstabe: "D",
    bonusText: "Kleiner Bonus:",
    bonusVideo: "videos/tag19-bonus.mp4",
    bonusVideobild: "bilder/tag19-bonus-video.jpg",
  },

  20: {
    typ: "emojiquiz",
    titel: "Emoji-Rätsel",
    text: `Schönen 4. Advent! 💜 Emoji-Rätsel, Runde 3 😉 Du weißt ja, wie's geht.`,
    knopf: "Los geht's",
    frage: "Was versteckt sich dahinter?",
    loesung: "St. Johann",
    erlaubt: ["Sankt Johann", "Johann", "St. Johann im Pongau", "Alpendorf"],
    // \n = neue Zeile (zwei Emoji-Reihen untereinander)
    stufen: [
      { emojis: "⛪🤙🏼🐓" },
      { emojis: "⛪🤙🏼🐓\n✝️🪀🐓", text: "Vielleicht jetzt? Beide Reihen bedeuten dasselbe." },
      { emojis: "⛪🤙🏼🐓\n✝️🪀🐓", text: "Vielleicht jetzt? Beide Reihen bedeuten dasselbe.", tipp: "Kleiner Tipp: Es ist ein Ort." },
      { emojis: "⛪🤙🏼🐓\n✝️🪀🐓", text: "Vielleicht jetzt? Beide Reihen bedeuten dasselbe.", tipp: "Noch ein Tipp: Da gibt's Berge und ganz viel Schnee. ⛷️" },
    ],
    auswahlText: "Okay, okay … welcher Ort war's?",
    auswahl: ["Ischgl", "St. Johann", "Sölden", "Kitzbühel"],
    richtigText: "Jaaa, St. Johann! 💜",
    nachText: "Ach, Skifahren mit dir war einfach ein Traum! 💜",
    story: {
      titel: "Hier ein kleines Best-of:",
      sekunden: 5,
      bilder: ["bilder/tag20-1.jpg", "bilder/tag20-2.jpg", "bilder/tag20-3.jpg", "bilder/tag20-4.jpg", "bilder/tag20-5.jpg", "bilder/tag20-6.jpg", "bilder/tag20-7.jpg", "bilder/tag20-8.jpg", "bilder/tag20-9.jpg", "bilder/tag20-10.jpg", "bilder/tag20-11.jpg", "bilder/tag20-12.jpg", "bilder/tag20-13.jpg", "bilder/tag20-14.jpg", "bilder/tag20-15.jpg"],
    },
    vorschaubild: "bilder/tag20-video.jpg",
    video: "videos/tag20.mp4",
    videobild: "bilder/tag20-video.jpg",
    buchstabe: "B",
  },

  21: {
    typ: "playlist",
    titel: "Deutsche Banger 🎶💜",
    gruppe: "Deutsche Banger",
    songDesTages: { titel: "Küss mich", interpret: "Ivo Martin", spotify: "5cKOROElbZXQHLdKKlJ7eJ", cover: "91db7b9d942bc14b92f77f88" },
    zwischentitel: "Dazu noch ein paar deutsche Banger:",
    songs: [
      { titel: "Bella Napoli", interpret: "Roy Bianco & Die Abbrunzati Boys", spotify: "1W14FFFgsM0m6DUt3Tf6NP", cover: "0df83fcf9459f26c2e43e171" },
      { titel: "Sommerregen", interpret: "JORIS", spotify: "0Ih5FShXa04ow6yMjQwvwT", cover: "158fb3cf298c7e6f349fe18c" },
      { titel: "ZEIT, DASS SICH WAS DREHT", interpret: "$OHO BANI, Herbert Grönemeyer, Ericson", spotify: "1NifMX1JqCz9caJowG8dxq", cover: "0045eca48436bf6b19a4dcd0" },
    ],
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    verweisTitel: "Deine Playlist",
    verweisText: `Die neuen Songs findest du auch unten auf der Startseite in „Unsere Playlist“. 🎶`,
    vorschaubild: "https://i.scdn.co/image/ab67616d00001e0291db7b9d942bc14b92f77f88",
    video: "videos/tag21.mp4",
    videobild: "bilder/tag21-video.jpg",
    buchstabe: "U",
  },

  22: {
    typ: "playlist",
    // Fertige Playlist: zeigt alle Songs der Playlist-Türchen davor + Link zur ganzen Spotify-Playlist
    komplett: true,
    titel: "Unsere Playlist ist fertig! 🎶💜",
    text: `Heute hab ich sie noch mit ganz vielen anderen Songs aufgefüllt. Ab jetzt gibt's alles zusammen in einer Playlist.`,
    spotifyPlaylist: "https://open.spotify.com/playlist/6RmDqDe54nt0XDUWBnIcmX",
    spotifyKnopf: "In Spotify öffnen",
    zwischentitel: "Die Songs aus deinen Türchen:",
    tippText: "Tipp auf einen Song, dann geht er in Spotify auf.",
    vorschaubild: "bilder/tag22-video.jpg",
    video: "videos/tag22.mp4",
    videobild: "bilder/tag22-video.jpg",
    buchstabe: "P",
  },

  23: {
    typ: "hitster",
    titel: "Unsere Geschichte 💜",
    text: `Hitster, aber mit uns! Du siehst immer ein Bild und tippst dahin, wo es in unserer Geschichte hingehört.`,
    knopf: "Los geht's",
    // Karten in der richtigen Reihenfolge (älteste zuerst). Nur diese Reihenfolge zählt.
    karten: [
      { bild: "bilder/tag23-1.jpg", name: "USA", datum: "April 2024" },
      { bild: "bilder/tag23-2.jpg", name: "Die Freundesgruppe bildet sich", datum: "Sommer 2024" },
      { bild: "bilder/tag23-3.jpg", name: "Chillen bei/nach Christopher", datum: "15./16.04.25" },
      { bild: "bilder/tag23-4.jpg", name: "Eure Geburtstagsfeier", datum: "24.05.25" },
      { bild: "bilder/tag23-5.jpg", name: "Erstes Mal Laufen gehen", datum: "05.06.25" },
      { bild: "bilder/tag23-7.jpg", name: "Der Pulli...", datum: "04.07.25" },
      { bild: "bilder/tag23-8.jpg", name: "Die Nacht im Rathaus", datum: "11/12.07.25" },
      { bild: "bilder/tag23-9.jpg", name: "Eine Woche heimlich", datum: "13-20.07.25" },
      { bild: "bilder/tag23-10.jpg", name: "Luisengang", datum: "01/02.08.25" },
      { bild: "bilder/tag23-11.jpg", name: "Brühli", datum: "16-18.08.25" },
      { bild: "bilder/tag23-12.jpg", name: "Getrennter Sommer", datum: "August/September 25" },
      { bild: "bilder/tag23-13.jpg", name: "Sorrent", datum: "14-20.09.25" },
      { bild: "bilder/tag23-14.jpg", name: "Handball-Herbst/Winter", datum: "Oktober-Dezember 25" },
      { bild: "bilder/tag23-15.jpg", name: "Weihnachtszeit ist Family Zeit", datum: "Dezember 25" },
      { bild: "bilder/tag23-16.jpg", name: "Salzburg und Skifahren", datum: "01-05.01.26" },
      { bild: "bilder/tag23-17.jpg", name: "Abi-Frühjahr", datum: "März bis Juni 26" },
      { bild: "bilder/tag23-18.jpg", name: "Provinz plus Radeln", datum: "20-24.06.26" },
      { bild: "bilder/tag23-19.jpg", name: "Abi Verleihung", datum: "26.06.26" },
      { bild: "bilder/tag23-20.jpg", name: "London mit der Gang", datum: "27.06-02.07.26" },
      { bild: "bilder/tag23-21.jpg", name: "Eher so n LDR Ding", datum: "ab August 26" },
    ],
    richtigText: "Das sind wir! 💜",
    vorschaubild: "bilder/tag23-vorschau.jpg",
    video: "videos/tag23.mp4",
    videobild: "bilder/tag23-video.jpg",
    buchstabe: "I",
  },

  24: {
    // Finale: eigene Seite im Ordner finale/. Titel und Text stehen danach in der Wallet.
    typ: "finale",
    seite: "finale/",
    vorschaubild: "bilder/tag24-vorschau.jpg",
    titel: "Date-Night in Budapest",
    text: `Wir zwei, mit dem Interrail hin. 2 Plätze, nebeneinander. Datum: offen. Gepäck: 1 Tasche.`,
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
