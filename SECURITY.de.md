# Sicherheit

[Français](SECURITY.md) · [English](SECURITY.en.md) · [Español](SECURITY.es.md) · [Deutsch](SECURITY.de.md)

## Unterstützte Versionen

Version 1.6.0 (`1.6.x`) ist in Vorbereitung. Verwenden Sie für bestehende Installationen das neueste Update aus dem Chrome Web Store.

Das [GitHub-Release v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) ist seit dem 14. Dezember 2026 veröffentlicht. Der [öffentliche Chrome-Web-Store-Eintrag](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) zeigte bei der Überprüfung am 23. Dezember 2026 Version 1.5.4, aktualisiert am 15. Dezember 2026.

Für ausnutzbare Schwachstellen kein öffentliches Issue öffnen. Nutzen Sie die [private GitHub-Meldung](https://github.com/ScioNos/Scionos-Capture/security/advisories/new) oder kontaktieren Sie `info@eyelo.ch` und nennen Sie Version, Auswirkung, Schritte und möglichst einen nicht destruktiven Nachweis.

Eine Bestätigung wird innerhalb von 3 Arbeitstagen, eine erste Bewertung innerhalb von 7 Arbeitstagen angestrebt. Koordinierte Offenlegung erfolgt nach Bereitstellung einer Korrektur.

Aufnahmen einschließlich Scrollbereich-Kacheln bleiben lokal. Es laufen keine externen Skripte und der neue Modus fügt keine Berechtigung hinzu. Verwaiste Aufnahmen laufen nach fünfzehn Minuten ab. Für Geheimnisse eine volle Abdeckung verwenden; Unschärfe ist keine kryptografische Löschung.

Native Aufnahmen liefern keine aus dem DOM abgeleitete Quelltextebene: Die API beweist deren Übereinstimmung mit den Pixeln nicht. Importierte Bilder und erneut geöffnete Projekte stellen keine zuverlässige Quelltextebene wieder her. Text in Benutzerannotationen wird als Pixel gerendert; Titel, Bildunterschriften sowie Kopf- und Fußzeilen können außerhalb des Modus „PDF nur als Bild“ durchsuchbar bleiben. Diese Option wird in den Projekteinstellungen gespeichert und rastert auch Kopf- und Fußzeilen. Das Bild bleibt erhalten; vertrauliche Pixel müssen deckend maskiert werden, da Unschärfe nur ein visueller Effekt ist.

Der direkte PDF-Export verwendet das mitgelieferte PDFKit und eine lokale Schrift. Die optionale OCR verarbeitet nur die endgültigen Bildpunkte nach deckender Maskierung und Zuschnitt in einem lokalen Worker mit WebAssembly (`wasm-unsafe-eval`). Erkannte Wörter lassen sich aus dem PDF extrahieren, werden aber weder im Projekt noch in der Bibliothek gespeichert. Prüfen Sie vor dem Teilen auch Titel, Dateinamen und URLs.
