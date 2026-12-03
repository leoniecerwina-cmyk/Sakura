# Sakura & Jade WorkFlow – Installation

Die App ist eine PWA: Sie läuft komplett offline, speichert alles im Gerätespeicher (IndexedDB) und lässt sich wie eine App installieren.

## Variante A – Schnell testen (Laptop)
    cd sakura-jade
    python -m http.server 8080
Dann http://localhost:8080 im Chrome/Edge öffnen. In der Adressleiste erscheint „Installieren“.

## Variante B – Aufs Handy (empfohlen)
1. Den Ordner kostenlos hosten (GitHub Pages, Netlify Drop oder Cloudflare Pages – einfach den Ordner hochladen).
2. Die Adresse einmal am Handy öffnen (HTTPS nötig, nur für den ersten Aufruf).
3. iPhone: Safari -> Teilen -> „Zum Home-Bildschirm“. Android: Chrome -> Menü -> „App installieren“.
Danach funktioniert alles ohne Internet. Die Daten bleiben auf dem Gerät.

## Backups
NEU: Backups werden standardmäßig mit einem Passwort verschlüsselt (AES-256-GCM, Schlüssel per PBKDF2 mit 600.000 Runden aus deinem Passwort, komplett offline).
- Beim ersten Backup fragt die App nach dem Passwort (zweimal). Es wird nirgends gespeichert, nur bis zum Schließen/Sperren der App gemerkt.
- Beim Importieren erkennt die App verschlüsselte Backups und fragt nach dem Passwort. Alte, unverschlüsselte Backups funktionieren weiterhin.
- Passwort vergessen = Backup nicht wiederherstellbar. Am besten im Passwort-Manager notieren.
- Abschaltbar unter Einstellungen -> Backup & Gerätewechsel. Die verknüpfte Datei am Laptop wird ebenfalls verschlüsselt (einmal „Jetzt speichern“ und Passwort eingeben).
- Die automatischen Tages-Sicherungen bleiben unverschlüsselt im Gerätespeicher – dort, wo auch deine normalen Daten liegen.
Einstellungen -> Backup (.json) exportieren / teilen / importieren (Zusammenführen für Handy <-> Laptop).
Zusätzlich legt die App automatisch Tages-Sicherungen der letzten 3 Tage im Gerätespeicher an.

## Neu: Arbeit, Ausgaben, PIN, Android-App
- Work Space: Schichten planen, einstempeln, abhaken, Stundenzettel (CSV); fließt in die Balance (工) ein.
- Ausgaben: Monatsbudget, Kategorien, monatliche Fixkosten, Verdienst aus Arbeitszeit (mit Stundenlohn), CSV-Export.
- Einstellungen -> App-Sperre: PIN (4-6 Ziffern), automatische Sperre, Wartezeit nach Fehlversuchen.
- Einstellungen -> Darstellung & Farben: 6 Farbwelten oder eigene Farben, Hintergrundton, Größe, Name.
- Einstellungen -> Menü & Startseite: Bereiche aus-/einblenden, sortieren, Startseiten-Karten wählen.
- Einstellungen -> Autopilot: automatische Funktionen einzeln an-/abschalten (standardmäßig alles an).
- Wochenplan: Vorlesungen sind pro Semester fix (Einstellungen -> Semester: Start/Ende, Kopieren ins neue Semester). Arbeitstermine trägst du ~2 Wochen vorher ein; die App erinnert dich daran (einstellbar, „Autopilot“). Der Plan-Assistent verteilt Lernblöcke in freie Zeiten, ohne Fixtermine zu verschieben, und meldet Überschneidungen.
- Wochenziele: Lernen, Arbeit, Training, Sprachen, Ausgaben-Limit – bearbeitbar im Wochenplan, mit Fortschrittsbalken.
- Jahresrückblick: Seite „Rückblick“ -> als Bild (1080x1350) teilen oder speichern; Geldbeträge stehen bewusst nicht im Bild.
- Einstellungen -> Training: Gym pausieren. Pro Gym-Tag (Mo/Mi/Fr/So) wählbar: Gym, Zuhause (eigene Übungen ohne Geräte), Wushu-Training oder Ruhetag. Plan, Heute-Seite, Workout und Wochenziele passen sich an.
- Nur Android-App: Fingerabdruck/Gesicht statt PIN (Einstellungen -> App-Sperre, PIN bleibt Ersatz) und Homescreen-Widget (Streak, Lernzeit, nächster Termin, offene Aufgaben).
- Android-App (APK) kostenlos über GitHub bauen: siehe native/ANLEITUNG-APK.md

## Neu: Karteikarten erzeugen, Probetests, Lerngarten (study-plus.js)
- Study Hub -> Karteikarten: Filter pro Modul, Suche, Wiederholung nur für ein Modul. „✨ Karten erzeugen“:
  ① automatisch aus einer Notiz oder eingefügtem Skript-Text (erkennt „Begriff: Erklärung“, „X ist …“, Formeln, **fett**, Überschrift + Stichpunkte, „Frage? / Antwort“),
  ② fertige Liste einfügen (eine Zeile pro Eintrag, Felder mit „|“). Optional (eingeklappt) gibt es eine Vorlage zum Kopieren für einen externen Chat – die App selbst geht dafür nie online.
  Alle Vorschläge werden vor dem Übernehmen angezeigt und dem gewählten Modul zugeordnet.
- Study Hub -> Tests & Aufgaben: Probetest pro Modul (Multiple Choice, Wahr/Falsch, Antwort eingeben, offene Probeaufgaben mit Musterlösung), optional mit Zeitlimit, oder „Klausur-Simulation“ (20 Fragen, 40 Min). Ergebnis mit Prozent, Note, Auswertung; falsche Karten werden automatisch wieder fällig. Eigene Probeaufgaben anlegen oder per KI importieren.
  Import-Format (eine Zeile pro Eintrag): KARTE | Frage | Antwort · MC | Frage | richtig | falsch | falsch | falsch · WF | Aussage | wahr/falsch | Begründung · AUFGABE | Aufgabe | Musterlösung
- Study Hub -> Lerngarten: Münzen aus echter Lernzeit (1 Min = 1), Karten (2), Tests (3 pro Punkt) und Tagesquests. Pflanzen wachsen nur mit Lernpunkten nach dem Pflanzen, reife Pflanzen ernten (+50 %). Haustier (Koi, Drache, Panda, Fuchs, Katze, Hase) schlüpft nach ~30 Min Lernen, wächst bis „Meister“ und wird traurig, wenn du ein paar Tage nicht lernst. Auch als Karte auf der Startseite (Einstellungen -> Menü & Startseite).
- Jahreszeiten: Der Garten folgt dem Kalender (Frühling: Kirschblüte, Sommer: Pfirsiche, Herbst: roter Ahorn, Winter: Schnee). Saison-Stars ⭐ ernten doppelt, dazu gibt es Deko, die es nur in der jeweiligen Jahreszeit zu kaufen gibt.
- Prüfungs-Boss: An den Puffertagen vor einer Klausur (Puffertage des Moduls, sonst 3 Tage) erscheint ein Prüfungsdrache für das Modul (100–250 HP). Jeder richtige Testpunkt in diesem Modul macht 10 Schaden; besiegt = +100 Münzen und das Siegel 屠龙.
- Wochen-Challenge: An allen 7 Tagen einer Woche aktiv (10 Min lernen, 10 Karten oder 1 Probetest) = eine seltene Pflanze (💎 im Shop). Jede Woche gibt es eine andere.
- Fokus-Timer: Dein Haustier sitzt neben der Uhr und lernt mit. Brichst du eine Pomodoro-Session ab, schläft es ein, bis du die nächste startest.
- Alles läuft komplett offline auf dem Gerät – es gibt keine Internet- oder KI-Verbindung in der App.

## Neu: Bibliothek 书房 (library.js)
- Menü -> Bibliothek: Bücherregal mit Buchrücken (Dicke = Seitenzahl), Filter (Lese ich / Wunschliste / Gelesen / Abgebrochen), Suche, Sortierung.
- Lesefortschritt: „+10 S.“, „+25 S.“ oder „Seite eintragen“ (Hörbücher in %), voraussichtliches Ende nach deinem Lesetempo.
- Lese-Challenge (Bücher pro Jahr), Tagesziel Seiten, Lese-Serie 🔥, Lesen zählt automatisch im Habit-Grid (⚙️ in der Bibliothek).
- Buch beenden mit Sternen und Fazit, Zitate sammeln (mit „Zitat des Tages“), Statistik (Seiten, Monate, Genres, Lieblingsbuch).
- Auch als Karte auf der Startseite (Einstellungen -> Menü & Startseite). 5 neue Siegel.
- Lese-Timer: Im Fokus-Timer im Auswahlfeld ein Buch (📖) statt eines Moduls wählen. Die Zeit landet im Lese-Tagebuch (nicht als Lernzeit), danach fragt die App, bis zu welcher Seite du gekommen bist. Dein Haustier liest mit.
- Bücher im Garten: Jedes ausgelesene Buch schaltet eine Lese-Deko frei (📚 🦉 📜 🕯️ 🖋️ 🪑, im Shop unter „Lese-Belohnungen“). Lesezeit lässt dein Haustier wachsen.
- Rückblick: Wochenrückblick zeigt gelesene Seiten und ausgelesene Bücher, der Jahresrückblick ein „Lesejahr“ und im Bild die Zahl der gelesenen Bücher.

## Neu: Webtoons in der Bibliothek
- Beim Anlegen Format „🌀 Webtoon“ wählen: gezählt wird in Folgen, „Folgen gesamt“ leer lassen = laufende Serie. Optional Erscheinungstag und Plattform.
- „+1 Folge“ / „+3“, „⏳ Aufgeholt“ wenn du auf neue Folgen wartest. Am Erscheinungstag zeigt die Startseite „🆕 Heute neue Folge“.
- Webtoons stehen als schmale, gestreifte Rücken im Regal (Filter „🌀 Webtoons“), zählen nicht zur Bücher-Challenge, aber zur Lese-Serie und zum Tagesziel (1 Folge = 5 Seiten). Auch der Lese-Timer funktioniert mit Webtoons.

## Neu: Stimmungs-Tagebuch
- Startseite -> „Wie war dein Tag?“: ein Gesicht antippen, optional ein Satz. 14 Punkte zeigen den Verlauf.
- Ab ein paar Einträgen zeigt die App, was dir guttut (z. B. „An Tagen, an denen du gelesen hast: Ø 4,5 · sonst Ø 2,2“). Auch im Wochen- und Jahresrückblick.

## Neu: Schwachstellen, Tagesabschluss, Gedanken-Parkplatz, Sparziele (alltag.js)
- Study Hub -> Tests & Aufgaben -> „🎯 Deine Schwachstellen“: die 5 Fragen/Karten, die am häufigsten danebengehen (vergessene Karten + falsche Testantworten), pro Modul. „Gezielt üben“ startet einen Test nur damit.
- Tagesabschluss: ab 18 Uhr auf der Startseite (oder jederzeit über „🌙 Tag abschließen“ in der Stimmungs-Karte): Tagesrückblick, Stimmung und 3 Punkte für morgen, die als Aufgaben mit Fälligkeit morgen gespeichert werden.
- Gedanken-Parkplatz: Während einer Fokus-Session erscheint „💭 Gedanke parken“. Eintippen, Enter – nach der Session landen alle geparkten Gedanken in deinen Aufgaben.
- Ausgaben -> „🐷 Sparziele“: Ziel mit Betrag, optionalem Datum (zeigt, wie viel du pro Monat zurücklegen musst), Einzahlen/Entnehmen, Verlauf. Getrennt von deinen Ausgaben.

## Neu: Zen-Garten 2.0 (garden2.js)
- Haustiere sind jetzt eigene Zeichnungen mit Mini-Animationen (Blinzeln, Atmen, Schwanz, Flügel, Ohrenzucken). Jede Art sieht in jeder Stufe anders aus – der Drache ist schon als Baby ein kleiner chinesischer Drache, der Koi wird als Meister zum goldenen Drachen.
- Streicheln = Freudensprung, „🎾 Spielen“ = zufälliger Trick. Nachts (21–5 Uhr) schläft dein Haustier, bei Traurigkeit sitzt es mit Träne still. Entwicklungs-Leiste zeigt alle Stufen.
- Lebendige Szene: Himmel je Tageszeit (Morgen, Tag, Abend, Nacht mit Sternen), Berge je Jahreszeit, Laternen leuchten abends, dein Haustier spaziert über den Steinweg.
- Shop mit Reitern: neue Pflanzen (Gemüsebeet, Palme, Mandarinenbaum …), Deko (Brunnen, Teehütte, Berg Fuji …), Gartenbewohner, die sich bewegen (Frosch, Ente, Schildkröte …), Leckerli (jedes Haustier hat ein geheimes Lieblingsessen: +10 Lernpunkte pro Tag), Kleidung für Kopf/Gesicht/Hals (an- und ausziehen), Gartenstile (Zen-Kies, Kirschhain, Bambushain, Mondgarten).
- Gegenstände verschieben oder tauschen: belegtes Feld antippen -> „↔ Verschieben“.

## Sicherheit
- Die App baut keinerlei Internetverbindung auf. Eine Content-Security-Policy in index.html verbietet technisch jedes Nachladen von außen und jedes Senden von Daten.
- Importierte Backups (.json) werden vor dem Übernehmen bereinigt (gefährliche Zeichen, Farben, manipulierte Schlüssel). Trotzdem: nur Backups von dir selbst oder Personen, denen du vertraust, zusammenführen.
- Die PIN ist eine Sperre der Oberfläche, keine Verschlüsselung. Wer das entsperrte Gerät bzw. den Browser-Speicher hat, kann die Daten lesen – Geräte-Sperre des Handys aktiv lassen.
- Android: Die APK wird mit deinem eigenen Signaturschlüssel signiert (GitHub-Secrets, siehe native/ANLEITUNG-APK.md). Den Ordner „signaturschluessel“ nie hochladen und gut aufbewahren.
- Das Homescreen-Widget zeigt Streak, Lernzeit, nächsten Termin und offene Aufgaben auch ohne PIN – bei Bedarf Widget nicht verwenden.

## Dateien
index.html, style.css, app.js, study-plus.js, library.js, secure-backup.js, alltag.js, garden2.js, wushu-data.js – App
sw.js, manifest.webmanifest – Offline & Installation
native/, .github/ – Android-App (APK) per GitHub Actions
fonts/, icons/ – Schrift und Symbole
