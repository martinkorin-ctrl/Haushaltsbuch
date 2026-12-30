# Changelog

## v3.0
- Aktualisiert: Chart.js 4.6.4 und SheetJS 0.20.3 lokal gebündelt sowie Firebase Compat SDK 13.5.1 für die optionale Synchronisierung.
- Import findet das Tabellenblatt anhand benötigter Spalten, validiert Buchungen und meldet Lese-/Formatfehler sichtbar, auch beim Dateiwechsel.
- Importierte Texte werden in Tabellen, Dialogen und PDF-Ausgabe escaped; Aktionen verwenden keine datenabhängigen Inline-Handler mehr.
- Umbuchungen sind standardmäßig aus Auswertungen ausgeschlossen und können per Filter einbezogen werden; Einstellung wird mit Filtern gespeichert/synchronisiert.
- Monatsreihen ergänzen fehlende Monate; 3-Monats-Trend beginnt erst mit drei vollständigen Monaten; Jahresvergleich zeigt nur Monate bis zum gleichen Kalendertag.
- Dashboard zeigt Sparquote und durchschnittliche Monatsausgaben; Kategorie-Donuts begrenzen Segmente auf acht und unterstützen Drill-down.
- PWA-Cache auf v3.0 erhöht; README und Design-Dokumentation aktualisiert.
- Firebase wird für die optionale Synchronisierung nur über HTTPS und asynchron geladen, damit der Offline-Start nicht auf externe Skripte wartet.

## v2.9
- PWA: installierbar (Manifest, Icons), startet offline (Service Worker).
- Chart.js, xlsx.js und Schriften liegen lokal in `vendor/` statt auf CDNs.


## v2.8
- Smartphone-Layout für Safari: responsive Navigation, kompakte Filter, einspaltige Diagramme und Safe-Area-Abstände.

## v2.7.1
- Fix: Monatsverlauf-Diagramm in „Kategorien" blieb leer (falscher Property-Key `m.key` statt `m.k`).

## v2.7
- Kategorien: Balkendiagramme „Ausgaben nach Haupt-/Unterkategorie" ersetzt durch Säulendiagramm „Ausgaben nach Hauptkategorie – Monatsverlauf" (gruppiert; bei Auswahl gestapelt nach Unterkategorien).

## v2.6
- Matrix: Hauptkategorien einklappbar (inkl. „Alle ein-/ausklappen"); „Einnahmen" immer zuerst, danach alphabetisch (de).

## Frühere Versionen (Kurzüberblick)
- Filter (Multi-Select, Zeitraum-Presets), gespeicherte Filter, Ausschluss-Regeln
- Matrix/Pivot mit Detail-Panel, PDF-Report, Jahr-über-Jahr-Vergleich, 3-Monats-Trend
- Veränderung ggü. Vorperiode, Kontostände (täglich, Gesamtsumme), Notiz-Spalte
- Dark/Light-Mode
