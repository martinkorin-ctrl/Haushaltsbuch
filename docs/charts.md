# Diagrammkonzepte

Die folgenden Spezifikationen beschreiben Zweck, benötigte Daten und mögliche Darstellung der Diagramme. Sie bilden die fachliche Grundlage für spätere Anpassungen im Tool; die konkrete technische Umsetzung bleibt offen.

## 1. Monatsüberblick: Einnahmen und Ausgaben

- **Ziel:** Monatlichen Cashflow und Netto-Überschuss auf einen Blick erfassen.
- **Daten:** Einnahmen und Ausgaben je Monat.
- **Kennzahlen:** Netto-Überschuss in Euro = Einnahmen − Ausgaben. Sparquote in Prozent = (Einnahmen − Ausgaben) / Einnahmen. Bei Einnahmen von null keine Sparquote berechnen. Zusätzlich durchschnittliche Ausgaben pro Monat im gewählten Zeitraum.
- **Darstellung:** Gruppierte Balken für Einnahmen und Ausgaben. Optional Ausgaben nach Kategorien stapeln und Netto-Überschuss oder Sparquote als Linie ergänzen.
- **Ergänzung:** KPI-Karten oberhalb des Diagramms für Netto-Überschuss und Sparquote.

## 2. Ausgabenverteilung nach Kategorien

- **Ziel:** Größte Kostentreiber und ihren Anteil an den Ausgaben im gewählten Zeitraum erkennen.
- **Daten:** Ausgaben nach Haupt- und Unterkategorien.
- **Darstellung:** Donut-Diagramm für höchstens 6–8 Segmente; weitere Kategorien zu „Weitere“ zusammenfassen. Bei vielen Unterkategorien horizontales Balkendiagramm verwenden.
- **Interaktion:** Segment-Klick öffnet Drill-down zur Kategorie; Unterkategorien, Händler oder Buchungen zeigen.

## 3. Fixkosten und variable Kosten

- **Ziel:** Monatliche Fixkosten und den durch variable Ausgaben beeinflussbaren Anteil vergleichen.
- **Daten:** Monatliche Ausgaben, eingeordnet als Fixkosten (z. B. Miete, Strom, Abos, Versicherungen) oder variable Kosten (z. B. Shopping, Restaurant, Urlaub).
- **Darstellung:** Gestapeltes Balkendiagramm oder zwei gegenüberliegende Fortschrittsbalken (Bullet Chart).
- **Vergleich:** Für beide Kostenarten denselben Zeitraum und dieselbe Währung verwenden. Nur umsetzen, wenn die Daten eine belastbare Fix/Variabel-Klassifizierung liefern.

## 4. Vermögens- und Kontostandsentwicklung

- **Ziel:** Langfristige Entwicklung des Gesamtguthabens und mögliche saisonale Veränderungen erkennen.
- **Daten:** Kontostände über die Zeit, standardmäßig für die letzten 12 Monate; längere Zeiträume bei Bedarf. Mögliche Konten: Girokonto, Tagesgeld und Depot.
- **Darstellung:** Linien- oder Flächendiagramm für das Gesamtguthaben. Bei mehreren Konten gestapeltes Flächendiagramm zur Darstellung der Aufteilung.

## 5. Geldfluss: Einnahmequellen und Verwendung

- **Ziel:** Den Weg des Geldes von den Einnahmequellen zu den Verwendungsbereichen nachvollziehen.
- **Daten:** Beträge je Einnahmequelle (z. B. Gehalt, Zinsen, Nebenjob) und Verwendungsbereich (Fixkosten, variable Ausgaben, Sparraten).
- **Darstellung:** Sankey-Diagramm mit Einnahmequellen links und Verwendungsbereichen rechts. Die Breite jedes Stroms entspricht dem Euro-Betrag.

## 6. Kategorien-Trend im Zeitverlauf

- **Ziel:** Veränderungen und Ausreißer bei den Ausgaben einzelner Kategorien erkennen.
- **Daten:** Monatliche Ausgaben je Kategorie für den gewählten Zeitraum; optional ein monatliches Budget-Limit.
- **Darstellung:** Liniendiagramm für ausgewählte Kategorien oder Heatmap mit Monaten auf der X-Achse, Kategorien auf der Y-Achse und Beträgen als Farbintensität.
- **Ergänzungen:** Optional den gleitenden Durchschnitt (z. B. 3 Monate) und das monatliche Budget-Limit als gestrichelte Linie darstellen.
- Fehlende Kalendermonate werden als Nullwerte aufgefüllt; ein 3-Monats-Mittelwert wird erst nach drei vollständigen Monaten angezeigt.
- **Beispiele:** „Auswärts essen“ und „Online-Shopping“ als Kategorien; Autoreparaturen oder Weihnachtsgeschenke als mögliche Ursachen einzelner Ausreißer.