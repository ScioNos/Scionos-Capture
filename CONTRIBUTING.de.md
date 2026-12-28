# Zu Scionos Capture beitragen

[Français](CONTRIBUTING.md) · [English](CONTRIBUTING.en.md) · [Español](CONTRIBUTING.es.md) · [Deutsch](CONTRIBUTING.de.md)

Keine Screenshots mit persönlichen Daten, Zugangsdaten oder Geheimnissen anhängen.

1. Branch `fix/...`, `feat/...` oder `docs/...` erstellen.
2. Node.js 24.24+ verwenden und `npm ci` ausführen.
3. Keine npm-Abhängigkeiten zur Laufzeit laden. Herkunft, Lizenzen und Prüfsummen mitgelieferter Komponenten dokumentieren und Entwicklungsabhängigkeiten begründen.
4. Vor dem Pull Request `npm run verify` ausführen.
5. Chrome und Edge manuell testen.

Alle fünf Modi prüfen, besonders die zwei Punkte, das Scrollen, Teilabschnitte und Geometriefelder des Scrollbereichs. Auch hohe/breite Seiten, DPR, Tabwechsel, Rückgängig/Wiederholen, Zuschnitt, Abdeckung, Kopieren, PNG/PDF, Zoom, Tastatur und vier Sprachen abdecken. Neue Texte in alle `_locales/*/messages.json` aufnehmen. Manifest-Berechtigungen minimal, dokumentiert und validiert halten.

Entwicklungs- und Testabhängigkeiten benötigen Node.js `^22.24.0 || >=24.24.0`; Node.js 24.24+ wird empfohlen. PDF.js 6.5.438 wird nur für PDF-Textextraktionstests verwendet. Die CI prüft Node.js 22.24.0, 24.24.0 und 26.15.1. Unter Node.js 24.24.0 schlägt die CI bei Sicherheitsmeldungen der Stufen „hoch“ oder „kritisch“ durch `npm audit --audit-level=high` fehl. Dies gilt auch für Entwicklungsabhängigkeiten.

Verwenden Sie Node.js 24.24.0 mit npm 11.21.3, um die Sperrdateien neu zu erzeugen. Der [OCR-Build](scripts/ocr-src/BUILD.md) ist von der Hauptinstallation getrennt. Prüfen Sie die Unterstützung für Node.js 22 vor dem geplanten Supportende im April 2027.

Lokale Versionsvorbereitung: `npm run version:sync -- 1.6.0 --unreleased`; in PowerShell: `npm.cmd run version:sync -- 1.6.0 --unreleased`. Dieser Befehl ändert auch Paketversionsdateien; nur im Rahmen ihrer abgestimmten Aktualisierung ausführen.

Ausstehende Änderungen vor jedem Export übernehmen oder verwerfen. Unschärfe bleibt ein visueller Effekt; Geheimnisse deckend maskieren. Verschobene und skalierte Aufnahmecontainer werden unterstützt. Nicht unterstützte Drehungen, Scherungen und Perspektiven führen zu einer ausdrücklichen Fehlermeldung.

`npm run test:native` prüft alle fünf Modi in installiertem Chrome und Edge mit echten Aufnahmen und temporären Profilen. Die Erweiterungsaktion gewährt `activeTab`; persönliche Profile werden nicht verwendet.

Führen Sie vor der Veröffentlichung `npm run verify:release` unter Windows mit installiertem Chrome, Edge und PowerShell 7 aus. Dies ergänzt die CI um Tests für Aufnahmen und deren Unterbrechung in beiden Browsern sowie um Leistungs-, PDF- und Speichermessungen. Protokollieren Sie die Browserversionen und die Ergebnisse für das geprüfte Paket.
