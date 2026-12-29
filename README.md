# Haushaltsbuch

Persönliches Finanz-Dashboard für **Finanzguru-Exporte** – eine einzelne HTML-Datei, ohne Installation und ohne Server. Alle Daten bleiben lokal im Browser.

**Aktuelle Version:** v2.9

## Nutzung

1. `index.html` im Browser öffnen (Doppelklick genügt, funktioniert per `file://`; auch für Safari auf dem iPhone optimiert).
2. Finanzguru-Export (`.xlsx`, Blatt z. B. `20260530_Export_Alle_Buchungen`) auswählen; am Desktop geht auch Drag & Drop.
3. Zeitraum und Filter wählen – alles aktualisiert sich live.

Alle Bibliotheken und Schriften liegen in `vendor/`. Es werden **keine Daten hochgeladen**.

### Als App installieren

Über HTTPS (z. B. GitHub Pages) öffnen, am iPhone in Safari **Teilen → Zum Home-Bildschirm**, am Mac **Ablage → Zum Dock hinzufügen**.

## Funktionen

| Reiter | Inhalt |
|---|---|
| Dashboard | KPIs, Monatsübersicht, Torte nach Hauptkategorie |
| Zeitverlauf | Verlauf, Jahr-über-Jahr-Vergleich, 3-Monats-Trend |
| Kategorien | Monatsverlauf je Hauptkategorie (gestapelt nach Unterkategorien), Torten, Veränderung ggü. Vorperiode |
| Tags | Auswertung nach Tags |
| Konten | Kontostände je Konto und gesamt (täglich) |
| Buchungen | Tabelle inkl. Notizen, Ausschluss-Regeln |
| Matrix | Pivot Kategorie × Monat, einklappbar, Klick auf Zelle zeigt Einzelbuchungen |
| Ausschlüsse | Buchungen nach Begünstigtem + Unterkategorie ausschließen |

Außerdem: Multi-Select-Filter, gespeicherte Filter, Dark/Light-Mode, PDF-Report. Einstellungen liegen im `localStorage` des Browsers.

## Projektstruktur

```
index.html            Die App (HTML, CSS, JS inline)
docs/DESIGN.md        Design-System / Design-Prompt
archive/              Früher React-Prototyp (nicht mehr gepflegt)
CHANGELOG.md          Versionsverlauf
CLAUDE.md             Arbeitsregeln für die Weiterentwicklung mit Claude
```

## Datenschutz

Finanzdaten gehören nicht ins Repository: `*.xlsx`, `*.xls` und `*.csv` sind per `.gitignore` ausgeschlossen.

## Entwicklung

Kein Build-Schritt. Syntaxcheck des Skripts: Script-Block extrahieren und `node --check` ausführen. Regeln siehe [CLAUDE.md](CLAUDE.md).
