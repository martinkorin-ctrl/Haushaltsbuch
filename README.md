# Haushaltsbuch

Persönliches Finanz-Dashboard für **Finanzguru-Exporte** – ohne Installation und ohne eigenen Server. Finanzdaten bleiben lokal; Filter können optional synchronisiert werden.

**Aktuelle Version:** v3.0

## Nutzung

1. `index.html` im Browser öffnen (Doppelklick genügt für lokale Nutzung; auch für Safari auf dem iPhone optimiert).
2. Finanzguru-Export (`.xlsx`, Blatt z. B. `20260530_Export_Alle_Buchungen`) auswählen; am Desktop geht auch Drag & Drop.
3. Zeitraum und Filter wählen – alles aktualisiert sich live.

Chart.js, SheetJS und die Schriften liegen lokal in `vendor/`; die App kann damit auch offline genutzt werden. Die optionale Firebase-Synchronisierung wird nur über HTTPS und asynchron geladen, blockiert den Offline-Start nicht und synchronisiert ausschließlich Filtereinstellungen – nie Buchungen oder Kontostände.

### Als App installieren

Für die PWA-Installation die App zunächst über HTTPS (z. B. GitHub Pages) öffnen; am iPhone in Safari **Teilen → Zum Home-Bildschirm**, am Mac **Ablage → Zum Dock hinzufügen**. Die optionale Filter-Synchronisierung benötigt Internetzugang und ein persönliches Firebase-Konto; eine öffentliche Registrierung gibt es nicht.

## Funktionen

| Reiter | Inhalt |
|---|---|
| Dashboard | KPIs inkl. Sparquote und durchschnittlicher Monatsausgaben, Monatsübersicht, klickbarer Donut mit maximal 8 Kategorien |
| Zeitverlauf | Verlauf mit lückenlosen Monaten, Jahr-über-Jahr-Vergleich bis zum gleichen Kalendertag, 3-Monats-Trend |
| Kategorien | Monatsverlauf je Hauptkategorie (gestapelt nach Unterkategorien), begrenzte Donuts, Veränderung ggü. Vorperiode |
| Tags | Auswertung nach Tags |
| Konten | Kontostände je Konto und gesamt (täglich) |
| Buchungen | Tabelle inkl. Notizen, Ausschluss-Regeln; Umbuchungen standardmäßig ausgeblendet und optional einblendbar |
| Matrix | Pivot Kategorie × Monat, einklappbar, Klick auf Zelle zeigt Einzelbuchungen |
| Ausschlüsse | Buchungen nach Begünstigtem + Unterkategorie ausschließen |

Außerdem: Multi-Select-Filter, gespeicherte Filter, Dark/Light-Mode, PDF-Report. Ohne Anmeldung liegen Filtereinstellungen im `localStorage`; mit Firebase-Anmeldung werden Filter-Presets und der aktive Filter zusätzlich nutzerbezogen synchronisiert.

## Projektstruktur

```
index.html            Die App (HTML, CSS, JS inline)
vendor/               Lokal gebündelte Bibliotheken und Schriften
sw.js                 Offline-Cache für die PWA
manifest.webmanifest  PWA-Metadaten
docs/DESIGN.md        Design-System / Design-Prompt
archive/              Früher React-Prototyp (nicht mehr gepflegt)
CHANGELOG.md          Versionsverlauf
CLAUDE.md             Arbeitsregeln für die Weiterentwicklung mit Claude
```

## Datenschutz

Finanzdaten gehören nicht ins Repository: `*.xlsx`, `*.xls` und `*.csv` sind per `.gitignore` ausgeschlossen.

## Entwicklung

Kein Build-Schritt. Syntaxcheck des Skripts: Script-Block extrahieren und `node --check` ausführen. Regeln siehe [CLAUDE.md](CLAUDE.md).
