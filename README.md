# Haushaltsbuch

Persönliches Finanz-Dashboard für **Finanzguru-Exporte** – eine einzelne HTML-Datei, ohne Installation und ohne eigenen Server. Finanzdaten bleiben lokal; Filter können optional synchronisiert werden.

**Aktuelle Version:** v2.9

## Nutzung

1. `index.html` im Browser öffnen (Doppelklick genügt für lokale Nutzung; auch für Safari auf dem iPhone optimiert).
2. Finanzguru-Export (`.xlsx`, Blatt z. B. `20260530_Export_Alle_Buchungen`) auswählen; am Desktop geht auch Drag & Drop.
3. Zeitraum und Filter wählen – alles aktualisiert sich live.

pwa-v2.9
Alle Bibliotheken und Schriften liegen in `vendor/`. Es werden **keine Daten hochgeladen**.

### Als App installieren

Über HTTPS (z. B. GitHub Pages) öffnen, am iPhone in Safari **Teilen → Zum Home-Bildschirm**, am Mac **Ablage → Zum Dock hinzufügen**.
=======
Internet wird für Bibliotheken und Schriften per CDN benötigt. Die Finanzdaten werden lokal im Browser verarbeitet und nicht hochgeladen. Optional können Filter-Presets und der zuletzt aktive Filter nach Anmeldung über Firebase synchronisiert werden; dafür muss die App über HTTPS (z. B. GitHub Pages) geöffnet werden. Das persönliche Firebase-Konto wird in der Firebase Console angelegt; die App bietet keine öffentliche Registrierung.
main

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

Außerdem: Multi-Select-Filter, gespeicherte Filter, Dark/Light-Mode, PDF-Report. Ohne Anmeldung liegen Filtereinstellungen im `localStorage`; mit Firebase-Anmeldung werden Filter-Presets und der aktive Filter zusätzlich nutzerbezogen synchronisiert.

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
