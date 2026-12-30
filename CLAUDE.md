# Haushaltsbuch – Projektregeln

Single-File-Dashboard (`index.html`, HTML + CSS + JS inline) für Finanzguru-XLSX-Exporte. Kein Build-Schritt, Daten bleiben lokal im Browser.

- Vor jeder Änderung die betroffenen Zeilenbereiche ansehen (Datei ist >2400 Zeilen groß).
- Nach jeder Änderung JS-Syntax prüfen: Script-Block extrahieren und `node --check` ausführen.
- Versions-Badge bei jeder Änderung erhöhen – im `<title>` und im Header-`<span>`.
- Kein `position:fixed` für Detail-Ansichten/Tooltips (Safari + file://); stattdessen Inline-Panels. Nur kleine Bestätigungsdialoge dürfen fixed sein.
- Design siehe `docs/DESIGN.md` (Farben, Schriften, Komponenten).
- Bei jeder neuen Version auch den Cache-Namen in `sw.js` erhöhen; neue Dateien dort in `FILES` eintragen.
- Speicher- und Cache-Namen mit Präfix `hb-` (GitHub-Pages-Apps teilen sich den Ursprung).
- Keine echten Finanzdaten (XLSX/CSV) committen.
