<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Scionos-Capture-Logo">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Seite aufnehmen. Dokument gestalten.<br>Ihre Daten bleiben auf Ihrem Gerät.</strong></p>

<p align="center">Bildschirmaufnahmen in Chrome und Microsoft Edge kommentieren, zusammenstellen und teilen.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.5.4-blue)](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) [![Prüfungen](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![MIT-Lizenz](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome und Edge](https://img.shields.io/badge/Chrome_%26_Edge-Manifest_V3-4285F4)

**[Version 1.5.4 herunterladen](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4)** · 14. Dezember 2026 · **[Chrome-Web-Store-Eintrag ansehen](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Hilfe erhalten](https://github.com/ScioNos/Scionos-Capture/issues)**

![Scionos-Capture-Editor 1.5.4: Bildannotation und Vorschau einer horizontalen Komposition](store-assets/screenshot-real-1-composition-v1.5.4.png)

*Die Abbildungen in dieser Anleitung zeigen Version 1.5.4 mit lokalen Beispielinhalten.*

## Von der Webseite zum Dokument

Um ein Problem zu melden, nehmen Sie die einzelnen Schritte auf, nummerieren Sie die Bilder und exportieren Sie alles als ein Dokument. Speichern Sie das Projekt, um es später zu ergänzen.

| Präzise aufnehmen | Erklären und gestalten | Arbeit wiederfinden |
| --- | --- | --- |
| Ganze Seite, sichtbaren Bereich, Auswahl, Scrollbereich oder einzelnes Element aufnehmen. | Text, Pfeile und Masken hinzufügen. Bilder mit Titeln und Bildunterschriften kombinieren. | Projekt als Datei exportieren oder in der lokalen Bibliothek wiederfinden. |

**Ohne Konto, Telemetrie oder Verarbeitungsserver.** Bilder und Metadaten bleiben auf Ihrem Gerät. Sie entscheiden, was Sie speichern und teilen.

## Über GitHub installieren

**Mindestversion** — Google Chrome 106 oder Microsoft Edge 106.

1. Laden Sie [`scionos-capture-v1.5.4.zip`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip) und [`scionos-capture-v1.5.4.zip.sha256`](https://github.com/ScioNos/Scionos-Capture/releases/download/v1.5.4/scionos-capture-v1.5.4.zip.sha256) aus dem [Release v1.5.4](https://github.com/ScioNos/Scionos-Capture/releases/tag/v1.5.4) herunter.
2. Vergleichen Sie die SHA-256-Prüfsumme der ZIP-Datei mit dem Wert in der Datei `.sha256`. Stimmen beide überein, entpacken Sie das Archiv in einen dauerhaften Ordner.
3. Öffnen Sie `chrome://extensions` oder `edge://extensions` und aktivieren Sie den **Entwicklermodus**.
4. Klicken Sie auf **Entpackte Erweiterung laden** und wählen Sie den Ordner mit `manifest.json` aus.
5. Heften Sie Scionos Capture an die Symbolleiste an und öffnen Sie eine normale Webseite.

## In drei Schritten von der Aufnahme zum Projekt

### 1. Den richtigen Bereich aufnehmen

Wählen Sie einen der fünf Modi, passen Sie die Auswahl mit Griffen oder Koordinaten an und bestätigen Sie. Bei der Elementauswahl können Sie zum über- oder untergeordneten Element wechseln. Eine Verzögerung von **3, 5 oder 10 Sekunden**, mit **Escape** abbrechbar, lässt Zeit, ein Menü oder einen vorübergehenden Zustand vorzubereiten.

Ein Scrollbereich lässt sich mit zwei Punkten oder per Tastatur festlegen. Er behält die gewählte sichtbare Breite bei und setzt die unterstützten Abschnitte vertikal zusammen.

<details>
<summary>Auswahl und Einstellungen ansehen</summary>

![Anpassbare Auswahl: Griffe, Koordinaten und Bestätigung vor der Aufnahme](store-assets/screenshot-real-4-selection-v1.5.4.png)

</details>

### 2. Annotieren und gestalten

Importieren Sie mehrere Bilder oder fügen Sie sie aus der Zwischenablage ein. Ändern Sie ihre Reihenfolge und wählen Sie eine vertikale oder horizontale Anordnung. Ergänzen Sie Titel, Bildunterschriften und nummerierte Schritte. Passen Sie Abstände, Ränder und Hintergrund an.

Zeichnen oder markieren Sie Bereiche und fügen Sie Pfeile, Formen, Text oder nummerierte Markierungen hinzu. Vergrößern Sie die Ansicht, um Details zu bearbeiten. Änderungen können Sie rückgängig machen und wiederholen.

| Gewünschtes Ergebnis | Möglichkeiten |
| --- | --- |
| Ein Bild zum Teilen | Als PNG, JPEG oder WebP exportieren oder das Bild in die Zwischenablage kopieren. |
| Ein Dokument zum Lesen | Eigenständiger HTML-Bericht oder Markdown samt Bildern in einer ZIP-Datei. |
| Eine gedruckte Fassung | Drucken/PDF mit Rändern, Ausrichtung, Skalierung und Kopf-/Fußzeilen. |
| Später weiterarbeiten | Ein portables `.scionos`-Projekt im Format v2 exportieren. Auch v1-Projekte lassen sich öffnen. Ihre Anmerkungen sind in die Bilder eingebettet. |

Übernehmen oder verwerfen Sie ausstehende Änderungen vor dem Export. Solange die Datei erstellt wird, können Sie den Export mit **Abbrechen** oder der Taste **Esc** stoppen.

#### Welcher Text ist im PDF durchsuchbar?

Der Text der aufgenommenen Seite und Ihrer Anmerkungen ist Teil des Bildes. Scionos Capture übernimmt keine Textebene aus der Webseite (DOM) und führt keine Texterkennung (OCR) durch. Auch importierte Bilder und erneut geöffnete Projekte liefern keine Textebene der Quellseite.

- **Standardmäßig** können die von Ihnen hinzugefügten Titel und Bildunterschriften sowie Kopf- und Fußzeilen durchsuchbar bleiben.
- Wählen Sie unter **Exportieren → PDF** die Option **PDF nur als Bild**, um auch diese Elemente in Bilder umzuwandeln. Das Projekt speichert diese Einstellung. Sichtbare Inhalte bleiben lesbar. Verdecken Sie vertrauliche Angaben vor dem Export mit einer deckenden Maske.

<details>
<summary>Export- und Layouteinstellungen ansehen</summary>

![Exportdialog: PDF-Layout, Ränder, Ausrichtung und Seitennummerierung](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Projekte speichern und wiederfinden

Die Bibliothek bewahrt Projekte **nach ausdrücklichem Speichern** über das Schließen des Editors hinaus auf. Durchsuchen Sie die Vorschaubilder, suchen Sie nach Titel oder Quelle und öffnen, benennen, duplizieren, exportieren oder löschen Sie ein Projekt.

Wählen Sie eine Aufbewahrungsdauer von **0, 7, 30 oder 90 Tagen** und ein Kontingent von **64 bis 1.024 MiB** — standardmäßig **256 MiB**. **0 Tage** bedeutet keine automatische Löschung nach Ablauf einer Frist. Mit einer portablen Datei behalten Sie eine separate Kopie außerhalb der Bibliothek.

![Lokale Bibliothek: gespeicherte Projekte, Aktionen und Aufbewahrungseinstellungen](store-assets/screenshot-real-2-bibliotheque-v1.5.4.png)

## Datenschutz und Kontrolle über Ihre Daten

- **Lokale Verarbeitung.** Die Erweiterung überträgt keine Aufnahmen, URLs oder Browserdaten an ScioNos oder Dritte. Es wird kein Code aus entfernten Quellen ausgeführt.
- **Aufbewahrung.** Die gewählte Frist gilt für Projekte in der Bibliothek. Separat exportierte Kopien verwalten Sie selbst.
- **Vertrauliche Daten.** Unschärfe ist ein visueller Effekt. Beim Speichern eines Projekts werden deckende Masken und Zuschnitte dauerhaft angewendet. Die Erweiterung entfernt vorsorglich Anmerkungen, die eine maskierte Fläche berühren. Nach einem Zuschnitt bettet sie frühere Anmerkungen ins Bild ein, um Darstellung und Reihenfolge zu erhalten.
- **Quellen.** Im Bereich **Dokument** entfernt `sanitized` standardmäßig URL-Abfrageparameter und Fragmente. Wählen Sie `none`, um Quellen wegzulassen, oder `full`, um sie beizubehalten. In HTTP(S)-URLs eingebettete Zugangsdaten werden immer entfernt. Die Einstellung gilt für Projekte und Exporte. Beim Speichern entfernte Quellen lassen sich nicht wiederherstellen. Exporte aus der Bibliothek verwenden immer `sanitized`, auch für ältere Projekte.
- **Vor dem Teilen prüfen.** URL-Pfade, Bilder, Titel, Bildunterschriften und Datumsangaben können weiterhin vertraulich sein. Die Diagnose ist lokal und wird ausdrücklich aktiviert, ohne Telemetrie.

Lesen Sie die [Datenschutzerklärung](PRIVACY.de.md) und das [Sicherheitsmodell](SECURITY.de.md).

<details>
<summary>Berechtigungen und temporären Speicher verstehen</summary>

| Berechtigung | Zweck |
| --- | --- |
| `activeTab` und `scripting` | Gewählten Tab aufnehmen und Werkzeuge nach einer ausdrücklichen Aktion injizieren. |
| `storage` | Sprache, Verzögerung und temporäre Zuordnungen speichern. |
| `unlimitedStorage` | Große Bilder und Projekte lokal speichern. Die Speichergrenze der Bibliothek gilt weiterhin. |
| `alarms` | Abgelaufene temporäre Daten und Projekte nach Ende ihrer Aufbewahrungsdauer bereinigen. |

Die Erweiterung speichert die einzelnen Bildabschnitte lokal in IndexedDB und löscht sie nach dem Zusammensetzen oder nach fünfzehn Minuten Inaktivität. Die fertige Aufnahme bleibt verfügbar, solange ein zugehöriger Editor geöffnet ist, auch nach einem Neuladen. Beim Schließen des letzten Editors wird sie gelöscht. Ohne geöffneten Editor kann die Aufnahme fünfzehn Minuten nach ihrer Erstellung gelöscht werden. Der Ruhezustand des Browsers kann die Bereinigung verzögern.

</details>

## Was Sie wissen sollten

- Interne Browserseiten und Erweiterungs-Stores sind gegen das Injizieren von Code geschützt.
- Animierte, virtualisierte oder endlose Inhalte können unvollständig bleiben. Manche festen oder `sticky`-Elemente können zwischen den Abschnitten variieren.
- Die Auswahl durchsucht weder iframe-Inhalte noch geschlossene Shadow Roots.
- PNG-, JPEG- und WebP-Importe über **16 Millionen Pixel** oder **16.384 px pro Seite** werden vor dem Dekodieren abgelehnt statt verkleinert. Das Gesamtlimit der Komposition bleibt bei **32 Millionen Pixel**. Nicht unterstützte Drehungen, Scherungen und perspektivische Transformationen werden ausdrücklich abgelehnt.

## Entwickeln und beitragen

Oberfläche und Hilfe sind auf **Französisch, Englisch, Deutsch und Spanisch** verfügbar. Das Projekt nutzt Manifest V3 und hat keine externen JavaScript-Laufzeitabhängigkeiten.

Für Entwicklung und Tests benötigen Sie **Node.js `^22.22.0 || >=24.8.0`**. Wir empfehlen **Node.js 24.8 oder neuer**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` prüft Syntax, Lint, HTML, Unit-Tests, Übersetzungen, Paket und Browser-/Barrierefreiheitsregressionen. `npm run test:native` testet die fünf Modi in installiertem Chrome und Edge mit echten Aufnahmen und temporären Profilen, ohne persönliche Profile zu nutzen. `npm run package` erzeugt das Archiv und seine Prüfsumme in `dist/`.

<!-- local-package --> Lokales Archiv: `scionos-capture-v1.5.4.zip` · SHA-256: `scionos-capture-v1.5.4.zip.sha256`.

[Beitragen](CONTRIBUTING.de.md) · [Änderungen](CHANGELOG.de.md) · [Versionshinweise](RELEASE_NOTES.md) · [Problem melden](https://github.com/ScioNos/Scionos-Capture/issues) · [Sicherheitslücke melden](SECURITY.de.md)

---

Entwickelt von **eyelo SA, Schweiz**, unter der Marke **ScioNos**. [Website](https://scionos.ch) · [Kontakt](mailto:info@eyelo.ch) · [MIT-Lizenz](LICENSE)
