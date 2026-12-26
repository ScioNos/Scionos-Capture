# Datenschutzerklärung für Scionos Capture

[Français](PRIVACY.md) · [English](PRIVACY.en.md) · [Español](PRIVACY.es.md) · [Deutsch](PRIVACY.de.md)

**1.6.0 — in Vorbereitung, unveröffentlicht.**

Die Erweiterung und ihre Updates werden offiziell ausschließlich über den [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) verteilt. Auf [GitHub](https://github.com/ScioNos/Scionos-Capture) finden Sie den Quellcode und die Dokumentation.

**Scionos Capture verarbeitet Ihre Daten auf Ihrem Gerät.** Die Erweiterung sendet weder Aufnahmen noch Projekte, URLs oder Browserdaten an eyelo SA, ScioNos oder Dritte. Sie benötigt kein Konto und verwendet weder Werbung noch Telemetrie oder extern geladene Bibliotheken.

## Welche Daten die Erweiterung nutzt

Sie starten jede Aufnahme des aktiven Tabs selbst und können den Countdown abbrechen. Die Erweiterung nutzt die sichtbaren Pixel und das Seitenlayout, um den gewählten Bereich zu bestimmen und beim Scrollen mehrere Ansichten zusammenzusetzen. Sie erfasst zu Beginn der Aufnahme den Seitentitel und die URL und speichert Datum und Uhrzeit der Aufnahme.

Weder das Projekt noch die PDF-Datei enthalten eine Textebene aus der Dokumentstruktur (DOM) der aufgenommenen Seite. Auch bei älteren Projekten verwendet die Erweiterung frühere Textblöcke nicht erneut.

Die optische Zeichenerkennung (OCR) ist optional und bei jedem Öffnen des Exportdialogs deaktiviert. Sie läuft mit der integrierten Software und den mitgelieferten Sprachmodellen vollständig auf Ihrem Gerät. Die OCR erhält nur die endgültigen Pixel der Zusammenstellung nach dem Maskieren und Zuschneiden, nie das ursprüngliche Bild vor diesen Änderungen. Die Erweiterung verarbeitet Wörter und ihre Positionen im Arbeitsspeicher ausschließlich für die angeforderte PDF-Datei. Sie überträgt weder Bilder noch erkannten Text und speichert keine separate Kopie des Ergebnisses.

Der Editor verarbeitet Bilder, die Sie importieren oder einfügen, die von Ihnen geöffneten Projekte und die Inhalte Ihres Dokuments. Dazu gehören Anmerkungen, Titel, Bildunterschriften, Schritte, Quellen und Datumsangaben. Nur auf Ihren Wunsch kopiert der Editor ein Bild in die Zwischenablage.

Die lokale Diagnose ist standardmäßig deaktiviert. Wenn Sie sie ausdrücklich aktivieren, erfasst sie im Arbeitsspeicher technische Angaben wie Verarbeitungsschritte, Laufzeiten, Abmessungen und Datenmengen. Sie zeichnet keine Seiteninhalte, Bilder oder URLs auf und versendet keine Berichte.

## Speicherung und Aufbewahrungsdauer

Der Browser speichert temporäre Aufnahmen und die Bibliothek in seiner lokalen Datenbank (IndexedDB).

- Die Erweiterung löscht die **einzelnen Teile einer Aufnahme** nach dem Zusammensetzen oder nach 15 Minuten Inaktivität.
- **Die Aufnahme und ihre Metadaten** bleiben verfügbar, solange ein zugehöriger Editor-Tab geöffnet ist, auch nach dem Neuladen oder nach mehr als 15 Minuten. Die Erweiterung löscht sie beim Schließen des letzten zugehörigen Tabs. Eine Aufnahme ohne Editor kann ab 15 Minuten nach ihrer Erstellung gelöscht werden.
- **Projekte in der Bibliothek** speichern Sie selbst, einschließlich Bildern, Anmerkungen, Einstellungen, Metadaten und Vorschaubildern. Standardmäßig gibt es kein Ablaufdatum (0 Tage). Sie können auch 7, 30 oder 90 Tage wählen. Die neue Frist gilt für künftige Speicherungen und Aktualisierungen. Bestehende Ablaufdaten bleiben unverändert. Die Erweiterung löscht abgelaufene Projekte automatisch. Das Speicherlimit liegt standardmäßig bei 256 MiB und lässt sich von 64 bis 1.024 MiB einstellen.
- **Die Bibliothekseinstellungen** liegen in IndexedDB. Sprache und Aufnahmeverzögerung (0, 3, 5 oder 10 Sekunden) speichert die Erweiterung in `chrome.storage.local`. Die Zuordnung zwischen Editor-Tab und Aufnahme gilt nur für die jeweilige Browsersitzung (`chrome.storage.session`).

Im Ruhezustand des Browsers kann sich die Bereinigung bis zum nächsten Aufwachen verzögern. Bei der Wiederaufnahme und beim Neustart prüft die Erweiterung die geöffneten Tabs und die Ablaufdaten erneut.

## Projekte und Exporte

Im Bereich **Dokument** gilt die Einstellung **Gespeicherte Quellen und Links** für Projekte und Exporte. Die URL der temporären Aufnahme bleibt unverändert. Das Projekt speichert diese Auswahl und die PDF-Layoutoptionen einschließlich des Bildmodus, nicht aber die OCR-Auswahl, die Erkennungssprache oder die Ergebnisse.

- `sanitized` (Standard) entfernt die Abfrageparameter und das Fragment der URL.
- `none` lässt Quellen und Links weg.
- `full` behält Abfrageparameter und Fragment bei.

Die Erweiterung übernimmt nur HTTP(S)-URLs und entfernt daraus immer eingebettete Benutzernamen und Passwörter. Direkte Exporte aus der Bibliothek verwenden immer `sanitized`. Ein Wechsel der Einstellung stellt keine aus einem gespeicherten Projekt entfernten Informationen wieder her und ändert keine früheren Kopien.

Übernehmen Sie vor dem Speichern oder Exportieren ausstehende Änderungen oder brechen Sie sie ab.

**Verdecken Sie vertrauliche Informationen mit einer undurchsichtigen Maske.** Weichzeichnen ist ein rein optischer Effekt. Beim Speichern in der Bibliothek oder in einer `.scionos`-Datei werden Maskierungen und Zuschnitte in der gespeicherten Kopie endgültig. Eine Maske entfernt frühere Anmerkungen, die sie auch nur teilweise überdeckt. Beim Zuschneiden werden frühere Anmerkungen ins Bild eingebettet. Andere Anmerkungen können bearbeitbar bleiben.

### PDF und Druck

- **Standard-PDF**: Der Text von Aufnahmen und Anmerkungen bleibt Teil des Bildes. Titel, Bildunterschriften sowie Kopf- und Fußzeilen können durchsuchbar bleiben. Der Dokumenttitel steht auch in den Metadaten. Angezeigte Quellen können aktive Links sein.
- **PDF mit OCR**: Die direkt erzeugte PDF-Datei kann zusätzlich eine unsichtbare, durchsuchbare und extrahierbare Textebene enthalten. Sie kann auch bei `none` vertrauliche Angaben aus den sichtbaren Bildinhalten enthalten und fehlerhaft oder unvollständig sein. Wer die Datei erhält, erhält auch diese Textebene.
- **PDF nur als Bild**: Auch Titel, Bildunterschriften sowie Kopf- und Fußzeilen werden zu Pixeln. Die Erweiterung deaktiviert die OCR und fügt der direkt erzeugten PDF-Datei weder eine Textebene noch aktive Links oder den Dokumenttitel als Metadatum hinzu. Sichtbare Angaben bleiben lesbar. Der Dateiname kann den Titel enthalten.
- **Drucken (ohne OCR)**: Die Erweiterung öffnet den Druckdialog des Browsers ohne Texterkennung. Prüfen Sie das gewählte Ziel und mögliche Ergänzungen durch den Browser oder den Druckdienst.

Prüfen Sie Bilder, URL-Pfade, Titel, Bildunterschriften und Datumsangaben, bevor Sie ein Projekt, einen Export (PNG, JPEG, WebP, HTML, Markdown/ZIP oder PDF) oder einen Ausdruck weitergeben. Auch ohne Links können diese Angaben personenbezogene Daten preisgeben.

## Löschen und Sichern

Sie können einzelne Projekte löschen oder die Bibliothek leeren. Um die Daten der Erweiterung zu entfernen, verwenden Sie die Erweiterungsverwaltung Ihres Browsers oder deinstallieren Sie Scionos Capture.

Für eine Sicherungskopie exportieren Sie das Projekt als `.scionos`-Datei und prüfen Sie, ob der Download abgeschlossen ist. Bei der Bereinigung und der Deinstallation bleiben separat gespeicherte Dateien erhalten. Sie entscheiden, wo Sie die Dateien aufbewahren, mit wem Sie sie teilen und wann Sie die einzelnen Kopien löschen.

## Herausgeber und Kontakt

**eyelo SA** (UID CHE-108.174.302), Kanton Waadt, Schweiz, gibt Scionos Capture unter der Marke [ScioNos](https://scionos.ch) heraus.

Bei Fragen zum Datenschutz schreiben Sie an [info@eyelo.ch](mailto:info@eyelo.ch). Um eine Schwachstelle zu melden, nutzen Sie ausschließlich das [Meldeverfahren](SECURITY.de.md).

*Rückblick auf 1.5.4 — Am 14. Dezember 2026 auf GitHub veröffentlicht; Version 1.5.4 im Chrome-Web-Store-Eintrag angezeigt, aktualisiert am 15. Dezember 2026.*
