# Design-System

Kompakter Design-Prompt (Stand v3.0) – auch nutzbar, um das Look & Feel in einer neuen Session oder einem anderen Tool nachzubauen.

```
Baue oder erweitere ein lokales Finanz-Dashboard für Finanzguru-Exporte („Haushaltsbuch"; Single-File-HTML ohne Build, läuft per file:// und als PWA). Chart.js, SheetJS und Schriften sind lokal gebündelt; nur die optionale Filter-Synchronisierung benötigt Firebase über HTTPS.

STIL
Ruhiges, dichtes Daten-Dashboard. Dark-Mode als Standard, Light-Toggle (Wahl in localStorage). Teal ist der Akzent: Teal = Einnahmen/positiv, Rot = Ausgaben/negativ, Blau = Saldo/Anzahl. Kleine Schrift (11–13 px); Labels und Kartentitel in Versalien mit leichtem Letter-Spacing. UI in DM Sans, alle Beträge und Daten in DM Mono, deutsch formatiert (de-DE, EUR).

FARBEN (CSS-Variablen auf :root, Light-Overrides in :root.light)
Dark: bg #060D1A · Header/Nav #0B1629 · Karten #0F172A · Inputs/Hover/Border #1E293B · Text #F1F5F9 · subtle #CBD5E1 · dim #94A3B8 · muted #64748B · Teal #2DD4BF · Rot #F43F5E · Blau #3B82F6 · Amber #F59E0B
Light: bg #F0F4F8 · Header/Karten #FFFFFF · Inputs #E8EDF2 · Border #D1D9E0 · Text #0F172A · Teal #0D9488 · Rot #DC2626 · Blau #2563EB
Kategorie-Palette: #2DD4BF #F59E0B #EF4444 #8B5CF6 #3B82F6 #10B981 #F97316 #EC4899 #6366F1 #84CC16 #14B8A6 #FBBF24 #F43F5E #A78BFA #60A5FA

LAYOUT
Startscreen: großer Titel mit Teal→Blau-Verlauf, Verlaufs-Button mit Teal-Glow, gestrichelte Drop-Zone. App: Header 52 px (Logo ⬡ in Teal, Titel 15 px/700, Versions-Badge in Mono, Buttons rechts) → Tab-Navigation (Emoji + Text; aktiv: Teal + 2-px-Unterstrich) → Filterleiste (Multi-Select-Dropdowns, Datumsfelder, Suche, gespeicherte Filter als Pill-Chips) → scrollender Hauptbereich.

KOMPONENTEN
Karten: Radius 14 px, 1 px Border, Padding ca. 20 px. KPI-Karten: 3-px-Farbbalken oben, Label 11 px versal, Wert 22 px/700 in Mono, in Statusfarbe.
Buttons/Inputs: Radius 8 px (Chips 20 px) auf Inputs-Farbe; Hover/aktiv = Teal-Rand + Teal-Text, aktiv zusätzlich Teal-Fläche (12 %).
Tabellen: 12 px, Sticky-Header, Hover-Zeile, Beträge rechtsbündig in Mono (Teal/Rot). Pivot-Matrix: sticky Spalten, fette Hauptkategorie-Zeilen, einklappbar, Zellen klickbar.
Details öffnen inline als Panel mit Teal-Rand — kein position:fixed, außer kleinen Bestätigungsdialogen.

CHARTS (Chart.js 4.6, responsive)
Raster/Ticks sehr dezent (Tick-Font 10 px); Tooltips in Kartenfarbe mit 1-px-Rand, Beträge in €. Säulen: Radius 3–4 px, 60–80 % Deckkraft (Einnahmen Teal, Ausgaben Rot, Saldo Blau). Linien: 2 px, tension ≈ .4, kleine Punkte, optional Flächenfüllung. Gestapelte Säulen: je Hauptkategorie eine Farbfamilie, Unterkategorien als Abstufungen dunkel→hell, dazu Pill-Legende unter dem Chart. Doughnuts ohne Rand, Legende rechts, bei mehr als acht Kategorien als Top 7 plus „Weitere“. Klick auf ein Segment öffnet den Kategorie-Drill-down. Monatsreihen zeigen auch Monate ohne Buchungen; gleitende 3-Monats-Mittelwerte erst ab drei vollständigen Monaten.

MOBIL (Safari/iPhone)
Bei schmalen Viewports horizontal scrollbare Tab-Leiste, kompakter zweispaltiger Filterbereich und einspaltige Chart-Karten. Eingaben mindestens 16 px (Safari verhindert so unerwünschtes Zoom beim Fokussieren); Touch-Ziele mindestens 38–44 px. Inhalte dürfen nicht die Viewportbreite sprengen, Tabellen und lange Monats-/Kategorieansichten dürfen horizontal scrollen. Safe-Area-Ränder und dynamische Viewport-Höhe berücksichtigen.
```
