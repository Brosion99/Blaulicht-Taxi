# Blaulicht-Taxi

3D-Polizeistreife durch ganz Münster, zum Lernen der Straßennamen. Die Leitstelle nennt per Funk eine Adresse, du fährst ohne Navi hin. Du holst Kollegen ab und bringst sie zu ihren Einsätzen. Läuft im Browser am PC und auf dem Handy.

**Spielen:** über die GitHub-Pages-Seite dieses Repositorys. Auf dem Handy im Browser-Menü „Zum Startbildschirm hinzufügen“ bzw. „App installieren“ wählen, dann startet das Spiel mit eigenem Symbol im Vollbild und quer.

**Android-App:** auf der Seite `app.html` (Link im Startdialog auf Android-Handys) gibt es die APK zum Herunterladen. Die App lädt das Spiel von der GitHub-Pages-Seite, Neuerungen kommen dadurch ohne Neuinstallation an. Die Funkstimme läuft in der App über die Android-Sprachausgabe (`app-bridge.js`). Quelltext unter `android/`, gebaut ohne Gradle mit `android/build.sh`.

**Einzelspieler:** In der Kampagne sammelst du Punkte und XP, der Stand wird gespeichert, Hilfe und Unfälle kosten Punkte. Im Freien Lernen fährst du nur Einsätze, ohne Punkte, mit freier Hilfe, Teleport und Überspringen.

**Leben am Straßenrand:** Je nach Gegend laufen zufällige Szenen ohne Einsatz: Lieferwagen, Paketboten, Umzüge, Müllabfuhr, Gespräche, Warteschlangen, Straßenmusik und mehr (`szenen.js`).

**Steuerung am PC:** W A S D fahren, Leertaste Handbremse, H Martinshorn, T Hilfe, F Funk wiederholen, M Karte, C Kamera, R zurück auf die Straße, B Rückblick, X neuer Einsatz (Freies Lernen) oder halten für Pause (Kampagne), Esc Menü. Auf dem Handy gibt es Touch-Knöpfe.

## Daten und Lizenzen

- Kartendaten © OpenStreetMap-Mitwirkende, [ODbL](https://opendatacommons.org/licenses/odbl/)
- Städtische Bäume: Baumkataster der Stadt Münster (geo.stadt-muenster.de)
- Gebäude (LoD2), Adressen, Luftbilder, Höhenmodell, Bäume und Landbedeckung: Geobasis NRW, [Datenlizenz Deutschland – Zero – Version 2.0](https://www.govdata.de/dl-de/zero-2-0)
- [three.js](https://threejs.org) (MIT-Lizenz), siehe Kopf von `lib/three.module.js`
- Schriften Barlow und Barlow Condensed (SIL Open Font License 1.1), siehe `fonts/OFL.txt`; sie werden von hier ausgeliefert, nicht von Google
- Martinshorn: eigene Aufnahme (Standard) und im Browser erzeugte Varianten; Motor wird im Browser erzeugt
- Musik im Hauptmenü (`sound/menue.mp3`): „Life on Earth“ (Ausschnitt), Musik von M4-Beats ([youtube.com/@m4beats](https://www.youtube.com/@m4beats)), frei nutzbar mit Namensnennung
- „Aua“ (`sound/aua.txt`): künstliche Stimmen aus Kokoro-82M (Apache 2.0); Fahrradklingel (`sound/rad.txt`): selbst berechnet

Das Spiel ist ein privates Lernprojekt. Türen ohne Angabe in den Daten sind geschätzt.
