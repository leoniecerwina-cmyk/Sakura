# Sakura & Jade als echte Android-App (APK)

Die APK ist dieselbe App, nur in einer Android-Hülle (Capacitor). Vorteile gegenüber der Browser-Installation:
- lässt sich wie jede App installieren (kein Chrome-„App installieren“ nötig)
- **echte Erinnerungen** vor Terminen und Schichten, auch wenn die App zu ist
- Backups und CSV-Dateien gehen über das normale Android-Teilen-Menü (Dateien, Drive, Mail …)

Gebaut wird die APK kostenlos bei GitHub – du brauchst weder Android Studio noch einen PC mit Programmen.

## Eigener Signaturschlüssel (einmalig einrichten)
Jede APK wird mit **deinem eigenen Schlüssel** signiert. Nur Updates mit genau diesem Schlüssel akzeptiert Android – niemand sonst kann eine „gefälschte“ Version über deine App installieren.
Der Schlüssel liegt **nicht** in diesem Ordner, sondern im separaten Ordner `signaturschluessel` (eigene ZIP). **Niemals ins Repository hochladen.**

1. Im GitHub-Repository: **Settings → Secrets and variables → Actions → New repository secret**.
2. Secret Nr. 1: Name `SIGNING_KEYSTORE_BASE64`, Wert = kompletter Inhalt von `KEYSTORE_BASE64.txt` (alles markieren, kopieren, einfügen).
3. Secret Nr. 2: Name `SIGNING_PASSWORD`, Wert = Inhalt von `PASSWORT.txt`.
4. Den alten Debug-Schlüssel aus dem Repository löschen: Datei `native/debug.keystore` öffnen → Mülleimer-Symbol → „Commit changes“.
5. Den Ordner `signaturschluessel` sicher aufbewahren (z. B. Passwort-Manager oder USB-Stick). **Geht er verloren, kannst du keine Updates mehr über die installierte App spielen** (dann: Backup → deinstallieren → neu installieren).

Fehlen die Secrets oder passt das Passwort nicht, bricht der Bau mit einer klaren Meldung ab – es wird nie mehr mit einem unsicheren Schlüssel gebaut.

### ⚠️ Einmaliger Umstieg (nur wenn die alte Version schon auf dem Handy ist)
Die alte APK war mit dem Debug-Schlüssel signiert. Android lässt die neue deshalb **nicht** einfach darüber installieren („App nicht installiert“/„Paket kollidiert“). So geht es ohne Datenverlust:
1. In der **alten** App: Einstellungen → **Backup (.json) exportieren/teilen** und die Datei sicher speichern (z. B. Drive oder an dich selbst schicken). Kurz prüfen, dass die Datei da ist!
2. Alte App **deinstallieren**.
3. Neue `Sakura-Jade.apk` installieren.
4. In der neuen App: Einstellungen → **Importieren** → *Ersetzen* → Backup-Datei wählen.
Ab dann gehen alle Updates wieder ganz normal „drüber“.

## Schritt für Schritt

1. **Alles hochladen.** ZIP entpacken, den *Inhalt* des Ordners `sakura-jade` in dein GitHub-Repository laden (Add file → Upload files, alles hineinziehen und überschreiben).
   Wichtig: auch die Ordner `native` und `.github` müssen mit hoch. Falls `.github` sich nicht hochladen lässt (versteckter Ordner):
   *Add file → Create new file*, als Namen `.github/workflows/android-apk.yml` eintippen und den Inhalt der Datei `native/android-apk.yml` hineinkopieren.
2. **Bauen starten.** Im Repository oben auf **Actions** → links **„Android-APK bauen“** → rechts **Run workflow** → grüner Knopf.
   (Falls GitHub fragt, ob Workflows erlaubt sind: „I understand my workflows, enable them“.) Das dauert etwa 5–10 Minuten, bis ein grüner Haken erscheint.
3. **APK herunterladen.** Im Repository rechts auf **Releases** → neuester Eintrag → **Sakura-Jade.apk** antippen (am besten direkt am Handy).
4. **Installieren.** Datei öffnen. Android fragt einmalig nach „Installation aus dieser Quelle erlauben“ – zulassen. Meldet Google Play Protect eine unbekannte App, „Trotzdem installieren“ wählen (die App ist nicht im Play Store).
5. **Erinnerungen einschalten.** In der App: Einstellungen → „Android-App“ → Haken bei Erinnerung → Benachrichtigungen erlauben.

## Daten aus der Browser-Version übernehmen
Browser-Version und APK haben **getrennte Speicher**. Also: in der Browser-Version Einstellungen → „Backup (.json)“, die Datei aufs Handy schicken, in der APK Einstellungen → „Importieren“ → *Ersetzen*.

## Updates
Neue App-Dateien hochladen → Workflow erneut starten → neue `Sakura-Jade.apk` **über die alte installieren** (nicht vorher deinstallieren!). Deine Daten bleiben erhalten, weil jede Version mit deinem eigenen Schlüssel signiert wird (GitHub-Secrets).
Deinstallierst du die App, sind die Daten weg – mach vorher ein Backup.

## APK aufs Handy bekommen – ohne Browser
Die APK entsteht auf GitHub (Reiter „Releases“). Wenn dein Browser nicht mitspielt, gibt es diese Wege:
1. **GitHub-App** (Play Store, „GitHub“): Repository öffnen → Releases → neuestes Release → `Sakura-Jade.apk` antippen. Der Download läuft über die App, danach in „Dateien“ → Downloads antippen.
2. **Über den Laptop:** Auf dem Laptop das Release öffnen, `Sakura-Jade.apk` herunterladen und per USB-Kabel (Datei-Übertragung), Nearby Share, Telegram/WhatsApp „Gespeicherte Nachrichten“ oder Google Drive aufs Handy schicken. Dort in „Dateien“ antippen und installieren.
3. **Anderer Browser:** Firefox oder Samsung Internet statt Chrome nutzen (Download funktioniert gleich).
Beim ersten Mal fragt Android nach „Installation aus unbekannten Quellen“ → für die Dateien-App oder den Messenger erlauben.

## Fingerabdruck & Widget
- Fingerabdruck: Einstellungen → App-Sperre → „Mit Fingerabdruck entsperren“ (erst PIN festlegen, am Handy muss ein Fingerabdruck eingerichtet sein).
- Widget: Homescreen lange antippen → Widgets → „Sakura & Jade“. Die App muss einmal geöffnet worden sein, damit Daten erscheinen.
- Falls der Bau mit diesen Extras scheitert, baut der Workflow automatisch eine Notfall-Variante ohne sie. Im Release-Text steht, welche Variante es wurde.

## Gut zu wissen
- **iPhone:** Eine echte iOS-App braucht einen Mac und einen Apple-Developer-Account (99 $/Jahr). Auf dem iPhone bleibt es bei Safari → „Zum Home-Bildschirm“.
- Die „Datei-Verknüpfung“ (automatisches Speichern in eine Datei) gibt es nur im Browser am Laptop, nicht in der Android-App. Nutze dort das Backup über das Teilen-Menü.
- Die APK ist ein Release-Build mit deinem Schlüssel (nicht im Play Store). Anders als der frühere Debug-Build lassen sich die App-Daten nicht per USB-Debugging auslesen. Ist dein Repository öffentlich, kann jeder die APK laden – sie enthält aber keine persönlichen Daten (die liegen nur auf deinem Handy), und den Schlüssel bekommt niemand.
- Wird der Lauf rot: auf den Lauf klicken, die rot markierte Zeile kopieren und mir schicken.
