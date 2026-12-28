<p align="center">
  <img src="images/icon128.png" width="88" height="88" alt="Scionos-Capture-Logo">
</p>

<h1 align="center">Scionos Capture</h1>

<p align="center"><strong>Seite aufnehmen. Dokument gestalten.<br>Ihre Daten bleiben auf Ihrem Gerät.</strong></p>

<p align="center">Bildschirmaufnahmen in Chrome kommentieren, zusammenstellen und teilen.</p>

[Français](README.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![Version](https://img.shields.io/badge/version-1.6.0-blue)](RELEASE_NOTES.md) [![Prüfungen](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml/badge.svg)](https://github.com/ScioNos/Scionos-Capture/actions/workflows/ci.yml) [![MIT-Lizenz](https://img.shields.io/badge/licence-MIT-green)](LICENSE) ![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-4285F4)

<!-- source-version --> **1.6.0 — in Vorbereitung, unveröffentlicht.**

**[Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe)** · **[Quellcode](https://github.com/ScioNos/Scionos-Capture)** · **[Hilfe erhalten](https://github.com/ScioNos/Scionos-Capture/issues)**

![Scionos-Capture-Editor 1.5.4: Bildannotation und Vorschau einer horizontalen Komposition](store-assets/screenshot-real-1-composition-v1.5.4.png)

*Die Abbildungen in dieser Anleitung zeigen Version 1.5.4 mit lokalen Beispielinhalten.*

## Von der Webseite zum Dokument

Um ein Problem zu melden, nehmen Sie die einzelnen Schritte auf, nummerieren Sie die Bilder und exportieren Sie alles als ein Dokument. Speichern Sie das Projekt, um es später zu ergänzen.

| Präzise aufnehmen | Erklären und gestalten | Arbeit wiederfinden |
| --- | --- | --- |
| Ganze Seite, sichtbaren Bereich, Auswahl, Scrollbereich oder einzelnes Element aufnehmen. | Text, Pfeile und Masken hinzufügen. Bilder mit Titeln und Bildunterschriften kombinieren. | Projekt als Datei exportieren oder in der lokalen Bibliothek wiederfinden. |

**Ohne Konto, Telemetrie oder Verarbeitungsserver.** Bilder und Metadaten bleiben auf Ihrem Gerät. Sie entscheiden, was Sie speichern und teilen.

## Über den Chrome Web Store installieren

Die Erweiterung und ihre Updates werden offiziell ausschließlich über den [Chrome Web Store](https://chromewebstore.google.com/detail/modfkdhgnhbfilpfanjginilabajchbe) verteilt. Auf [GitHub](https://github.com/ScioNos/Scionos-Capture) finden Sie den Quellcode und die Dokumentation.

1. Öffnen Sie den Eintrag in Chrome, prüfen Sie die angebotene Version und bestätigen Sie das Hinzufügen der Erweiterung.
2. Heften Sie Scionos Capture an die Symbolleiste an und öffnen Sie eine normale Webseite.

**Kompatibilität.** Version 1.6.0 erfordert Chrome 145 oder höher. Halten Sie Ihren Browser aktuell. Microsoft Edge wird weiterhin nachrangig unterstützt.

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
| Eine PDF-Datei oder ein Ausdruck | PDF direkt herunterladen oder über den Browser ohne OCR drucken. |
| Später weiterarbeiten | Ein portables `.scionos`-Projekt im Format v2 exportieren. Auch v1-Projekte lassen sich öffnen. Ihre Anmerkungen sind in die Bilder eingebettet. |

Übernehmen oder verwerfen Sie ausstehende Änderungen vor dem Export. Solange die Datei erstellt wird, können Sie den Export mit **Abbrechen** oder der Taste **Esc** stoppen.

#### Welcher PDF-Modus passt?

Unter **Exportieren → PDF** wählen Sie Papierformat (A4 oder Letter), Ausrichtung, Ränder, Skalierung sowie Kopf- und Fußzeilen. **PDF herunterladen** erstellt die Datei direkt auf Ihrem Gerät, ohne den Druckdialog zu öffnen.

- **Standard-PDF**: Der Text der aufgenommenen Seite und Ihrer Anmerkungen bleibt Teil des Bildes. Titel, Bildunterschriften sowie Kopf- und Fußzeilen können durchsuchbar bleiben. Angezeigte Quellen können anklickbar sein.
- **PDF mit OCR**: Aktivieren Sie **Lokale Texterkennung (OCR)** und wählen Sie eine Sprache (Französisch, Englisch, Deutsch oder Spanisch). Die Erweiterung kann eine durchsuchbare Textebene hinzufügen. Dazu nutzt sie nur die endgültigen Bildpixel nach dem Maskieren und Zuschneiden.
- **PDF nur als Bild**: Auch Titel, Bildunterschriften sowie Kopf- und Fußzeilen werden zu Pixeln, ohne Textebene oder aktive Links. Diese Einstellung deaktiviert die OCR und wird im Projekt gespeichert.

**Drucken (ohne OCR)** öffnet stattdessen den Druckdialog des Browsers, auch bei aktivierter OCR. Ziel und Ausgabe hängen vom Browser und den Druckeinstellungen ab.

Scionos Capture übernimmt nie eine Textebene aus der Webseite (DOM). Bei jedem Öffnen des Dialogs ist die OCR ausgeschaltet. Das Projekt speichert weder die OCR-Auswahl noch die Erkennungssprache oder die Ergebnisse. **Ein Bild-PDF verdeckt nichts**: Decken Sie vertrauliche Angaben mit einer undurchsichtigen Maske ab und prüfen Sie auch Titel und Quellen.

<details>
<summary>Export- und Layouteinstellungen ansehen</summary>

![Exportdialog: PDF-Layout, Ränder, Ausrichtung und Seitennummerierung](store-assets/screenshot-real-3-export-v1.5.4.png)

</details>

### 3. Projekte speichern und wiederfinden

Die Bibliothek bewahrt Projekte **nach ausdrücklichem Speichern** über das Schließen des Editors hinaus auf. Durchsuchen Sie die Vorschaubilder, suchen Sie nach Titel oder Quelle und öffnen, benennen, duplizieren, exportieren oder löschen Sie ein Projekt. Warten Sie vor dem Schließen des Editors auf die Speicherbestätigung. Erzwungenes Schließen kann den Speichervorgang unterbrechen.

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
- **PDF und Druck**: maximal 200 Seiten, 32 Millionen gerenderte Pixel und insgesamt 128 MiB an PNG-Bildern. Auch die direkt erzeugte PDF-Datei darf höchstens 128 MiB groß sein. Bei nicht unterstützten Zeichen oder zu langen Kopf- und Fußzeilen kürzen Sie den Text, wählen Sie den Bildmodus oder drucken Sie über den Browser.
- **OCR**: pro Seitenausschnitt höchstens 6 Millionen Pixel und 12.000 px je Kante. Die Grenzen liegen bei 10.000 Wörtern pro Seite, 50.000 pro Dokument und geschätzt 4 MiB an Wortdaten. Verkleinern Sie bei einem Fehler die Zusammenstellung oder versuchen Sie es ohne OCR.
- Bei strukturierten Hintergründen kann die Erkennung lange dauern. Sie kann Wörter auslassen, vermeintliche Wörter erkennen oder gar keinen Text finden. Prüfen Sie die Sprache und vergleichen Sie den Text mit dem Bild. Lesereihenfolge, Auswahl und Kopieren können je nach Layout und PDF-Programm variieren.

## Entwickeln und beitragen

Oberfläche und Hilfe sind auf **Französisch, Englisch, Deutsch und Spanisch** verfügbar. Das Projekt nutzt Manifest V3. Die Erweiterung enthält PDFKit, die Schriftart Noto Sans, Tesseract (WebAssembly) und alle vier Sprachmodelle.

Lizenzen der mitgelieferten Komponenten: [PDFKit](vendor/THIRD-PARTY-NOTICES.txt) · [Noto Sans](vendor/NotoSans-LICENSE.txt) · [Tesseract.js / tessdata_fast](vendor/ocr/THIRD-PARTY-NOTICES.txt) · [WebAssembly](vendor/ocr/NATIVE-NOTICES.txt).

Für Entwicklung und Tests benötigen Sie **Node.js `^22.24.0 || >=24.24.0`**. Wir empfehlen **Node.js 24.24 oder neuer**.

```bash
npm ci
npx playwright install chromium
npm run verify
```

`verify` prüft Syntax, Lint, HTML, Unit-Tests, Übersetzungen, Paket und Browser-/Barrierefreiheitsregressionen. `npm run test:native` testet die fünf Modi in installiertem Chrome und Edge mit echten Aufnahmen und temporären Profilen, ohne persönliche Profile zu nutzen. `npm run package` erzeugt das Archiv und seine Prüfsumme in `dist/`.

`npm run test:performance:tiling` misst Bitmap-Aufrufe und die Dauer des direkten PDF-Exports mit synthetischen Bildern ohne privaten Datensatz.

<!-- local-package --> Lokales Archiv: `scionos-capture-v1.6.0.zip` · SHA-256: `scionos-capture-v1.6.0.zip.sha256`.

<details><summary>Rückblick auf Version 1.5.4</summary>

GitHub-Release veröffentlicht: `scionos-capture-v1.5.4.zip` · SHA-256: `9b55bdc64ff717afbe8992fc61a410786d56e3b53975b934875e1d19f632856d`. Version 1.5.4 ist außerdem im Chrome Web Store veröffentlicht (Eintrag aktualisiert am 15. Dezember 2026).

</details>

[Beitragen](CONTRIBUTING.de.md) · [Änderungen](CHANGELOG.de.md) · [Versionshinweise](RELEASE_NOTES.md) · [Problem melden](https://github.com/ScioNos/Scionos-Capture/issues) · [Sicherheitslücke melden](SECURITY.de.md)

---

Entwickelt von **eyelo SA, Schweiz**, unter der Marke **ScioNos**. [Website](https://scionos.ch) · [Kontakt](mailto:info@eyelo.ch) · [MIT-Lizenz](LICENSE)
