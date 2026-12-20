import { useState, useMemo, useCallback, useRef } from "react";
import * as XLSX from "xlsx";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from "recharts";

// ── Palette ──────────────────────────────────────────────────────────────────
const COLORS = [
  "#2DD4BF","#F59E0B","#EF4444","#8B5CF6","#3B82F6",
  "#10B981","#F97316","#EC4899","#6366F1","#84CC16",
  "#14B8A6","#FBBF24","#F43F5E","#A78BFA","#60A5FA",
];

const INCOME_COLOR = "#2DD4BF";
const EXPENSE_COLOR = "#F43F5E";
const NEUTRAL_COLOR = "#94A3B8";

// ── Helpers ───────────────────────────────────────────────────────────────────
function parseGermanNumber(val) {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return val;
  return parseFloat(String(val).replace(/\./g, "").replace(",", ".")) || 0;
}

function parseDate(val) {
  if (!val) return null;
  if (val instanceof Date) return val;
  // Excel serial number
  if (typeof val === "number") {
    const d = XLSX.SSF.parse_date_code(val);
    if (d) return new Date(d.y, d.m - 1, d.d);
  }
  // DD.MM.YYYY
  const m = String(val).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  const d = new Date(val);
  return isNaN(d) ? null : d;
}

function fmt(n) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
}

const MONTHS_DE = ["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];

// ── Main App ──────────────────────────────────────────────────────────────────
export default function Haushaltsbuch() {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("dashboard"); // dashboard | kategorien | zeitverlauf | tags | buchungen
  const [chartType, setChartType] = useState("bar");
  const fileRef = useRef();

  // Filters
  const [filterYear, setFilterYear] = useState("alle");
  const [filterMonth, setFilterMonth] = useState("alle");
  const [filterHaupt, setFilterHaupt] = useState("alle");
  const [filterUnter, setFilterUnter] = useState("alle");
  const [filterTag, setFilterTag] = useState("alle");
  const [filterUmsatzart, setFilterUmsatzart] = useState("alle");
  const [filterKonto, setFilterKonto] = useState("alle");
  const [searchText, setSearchText] = useState("");

  // ── File import ──────────────────────────────────────────────────────────
  const handleFile = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(ev.target.result, { type: "array", cellDates: false });
        const sheetName = wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];
        const raw = XLSX.utils.sheet_to_json(ws, { defval: "" });

        const parsed = raw.map((r, i) => {
          const date = parseDate(r["Buchungstag"]);
          const betrag = parseGermanNumber(r["Betrag"]);
          const analyseBetrag = parseGermanNumber(r["Analyse-Betrag"]);
          const tags = r["Tags"]
            ? String(r["Tags"]).split(/[,;|]/).map(t => t.trim()).filter(Boolean)
            : [];
          return {
            id: i,
            date,
            year: date ? date.getFullYear() : null,
            month: date ? date.getMonth() : null,
            konto: String(r["Name Referenzkonto"] || ""),
            referenzkonto: String(r["Referenzkonto"] || ""),
            betrag,
            analyseBetrag: analyseBetrag || betrag,
            waehrung: String(r["Waehrung"] || "EUR"),
            beguenstigter: String(r["Beguenstigter/Auftraggeber"] || ""),
            verwendungszweck: String(r["Verwendungszweck"] || ""),
            hauptkat: String(r["Analyse-Hauptkategorie"] || "—"),
            unterkat: String(r["Analyse-Unterkategorie"] || "—"),
            vertrag: String(r["Analyse-Vertrag"] || ""),
            umbuchung: String(r["Analyse-Umbuchung"] || ""),
            umsatzart: String(r["Analyse-Umsatzart"] || ""),
            woche: r["Analyse-Woche"],
            quartal: r["Analyse-Quartal"],
            tags,
            notiz: String(r["Notiz"] || ""),
          };
        }).filter(r => r.date);

        setRows(parsed);
        setFileName(file.name);
        setLoading(false);
        // reset filters
        setFilterYear("alle"); setFilterMonth("alle");
        setFilterHaupt("alle"); setFilterUnter("alle");
        setFilterTag("alle"); setFilterUmsatzart("alle");
        setFilterKonto("alle"); setSearchText("");
      } catch (ex) {
        setError("Fehler beim Lesen der Datei: " + ex.message);
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  }, []);

  // ── Derived meta ──────────────────────────────────────────────────────────
  const years = useMemo(() => [...new Set(rows.map(r => r.year))].filter(Boolean).sort((a,b)=>a-b), [rows]);
  const konten = useMemo(() => [...new Set(rows.map(r => r.konto))].filter(Boolean).sort(), [rows]);
  const hauptkats = useMemo(() => [...new Set(rows.map(r => r.hauptkat))].filter(k=>k&&k!=="—").sort(), [rows]);
  const unterkats = useMemo(() => {
    const src = filterHaupt === "alle" ? rows : rows.filter(r => r.hauptkat === filterHaupt);
    return [...new Set(src.map(r => r.unterkat))].filter(k=>k&&k!=="—").sort();
  }, [rows, filterHaupt]);
  const allTags = useMemo(() => {
    const s = new Set();
    rows.forEach(r => r.tags.forEach(t => s.add(t)));
    return [...s].sort();
  }, [rows]);
  const umsatzarten = useMemo(() => [...new Set(rows.map(r => r.umsatzart))].filter(Boolean).sort(), [rows]);

  // ── Filtered rows ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => rows.filter(r => {
    if (filterYear !== "alle" && r.year !== +filterYear) return false;
    if (filterMonth !== "alle" && r.month !== +filterMonth) return false;
    if (filterKonto !== "alle" && r.konto !== filterKonto) return false;
    if (filterHaupt !== "alle" && r.hauptkat !== filterHaupt) return false;
    if (filterUnter !== "alle" && r.unterkat !== filterUnter) return false;
    if (filterTag !== "alle" && !r.tags.includes(filterTag)) return false;
    if (filterUmsatzart !== "alle" && r.umsatzart !== filterUmsatzart) return false;
    if (searchText) {
      const q = searchText.toLowerCase();
      if (!r.beguenstigter.toLowerCase().includes(q) &&
          !r.verwendungszweck.toLowerCase().includes(q) &&
          !r.notiz.toLowerCase().includes(q)) return false;
    }
    return true;
  }), [rows, filterYear, filterMonth, filterKonto, filterHaupt, filterUnter, filterTag, filterUmsatzart, searchText]);

  // ── Aggregations ──────────────────────────────────────────────────────────
  const totals = useMemo(() => {
    const einnahmen = filtered.filter(r => r.analyseBetrag > 0).reduce((s,r) => s + r.analyseBetrag, 0);
    const ausgaben = filtered.filter(r => r.analyseBetrag < 0).reduce((s,r) => s + r.analyseBetrag, 0);
    return { einnahmen, ausgaben, saldo: einnahmen + ausgaben };
  }, [filtered]);

  const byHauptkat = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      const k = r.hauptkat || "—";
      if (!map[k]) map[k] = { name: k, einnahmen: 0, ausgaben: 0, gesamt: 0 };
      if (r.analyseBetrag > 0) map[k].einnahmen += r.analyseBetrag;
      else map[k].ausgaben += r.analyseBetrag;
      map[k].gesamt += r.analyseBetrag;
    });
    return Object.values(map).sort((a,b) => a.ausgaben - b.ausgaben);
  }, [filtered]);

  const byUnterkat = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      const k = r.unterkat || "—";
      if (!map[k]) map[k] = { name: k, haupt: r.hauptkat, einnahmen: 0, ausgaben: 0, gesamt: 0 };
      if (r.analyseBetrag > 0) map[k].einnahmen += r.analyseBetrag;
      else map[k].ausgaben += r.analyseBetrag;
      map[k].gesamt += r.analyseBetrag;
    });
    return Object.values(map).sort((a,b) => a.ausgaben - b.ausgaben);
  }, [filtered]);

  const byTag = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      r.tags.forEach(t => {
        if (!map[t]) map[t] = { name: t, einnahmen: 0, ausgaben: 0, gesamt: 0, count: 0 };
        if (r.analyseBetrag > 0) map[t].einnahmen += r.analyseBetrag;
        else map[t].ausgaben += r.analyseBetrag;
        map[t].gesamt += r.analyseBetrag;
        map[t].count++;
      });
    });
    return Object.values(map).sort((a,b) => a.ausgaben - b.ausgaben);
  }, [filtered]);

  const byMonth = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      if (r.year === null || r.month === null) return;
      const key = `${r.year}-${String(r.month+1).padStart(2,"0")}`;
      if (!map[key]) map[key] = { key, label: `${MONTHS_DE[r.month]} ${r.year}`, year: r.year, month: r.month, einnahmen: 0, ausgaben: 0, saldo: 0 };
      if (r.analyseBetrag > 0) map[key].einnahmen += r.analyseBetrag;
      else map[key].ausgaben += r.analyseBetrag;
      map[key].saldo += r.analyseBetrag;
    });
    return Object.values(map).sort((a,b) => a.key.localeCompare(b.key));
  }, [filtered]);

  const byYear = useMemo(() => {
    const map = {};
    filtered.forEach(r => {
      const k = String(r.year);
      if (!map[k]) map[k] = { key: k, label: k, einnahmen: 0, ausgaben: 0, saldo: 0 };
      if (r.analyseBetrag > 0) map[k].einnahmen += r.analyseBetrag;
      else map[k].ausgaben += r.analyseBetrag;
      map[k].saldo += r.analyseBetrag;
    });
    return Object.values(map).sort((a,b) => a.key.localeCompare(b.key));
  }, [filtered]);

  const pieAusgaben = useMemo(() =>
    byHauptkat.filter(d => d.ausgaben < 0).map(d => ({ name: d.name, value: Math.abs(d.ausgaben) }))
  , [byHauptkat]);

  // ── Tooltip formatters ────────────────────────────────────────────────────
  const euroTip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 8, padding: "10px 14px", fontSize: 13 }}>
        <p style={{ color: "#94A3B8", marginBottom: 6, fontWeight: 600 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, margin: "2px 0" }}>{p.name}: {fmt(p.value)}</p>
        ))}
      </div>
    );
  };

  // ── Empty state ───────────────────────────────────────────────────────────
  if (!rows.length) {
    return (
      <div style={{ minHeight: "100vh", background: "#060D1A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", color: "#F8FAFC" }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <div style={{ textAlign: "center", maxWidth: 480, padding: "0 24px" }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>📊</div>
          <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: -1, marginBottom: 8, background: "linear-gradient(135deg, #2DD4BF, #3B82F6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Haushaltsbuch
          </h1>
          <p style={{ color: "#64748B", fontSize: 15, marginBottom: 40, lineHeight: 1.6 }}>
            Lade deine Finanzguru-Exportdatei (.xlsx) hoch und analysiere deine Finanzen interaktiv.
          </p>
          <button
            onClick={() => fileRef.current?.click()}
            style={{ background: "linear-gradient(135deg, #2DD4BF, #0EA5E9)", border: "none", borderRadius: 12, color: "#fff", padding: "16px 36px", fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 0 32px rgba(45,212,191,0.25)" }}
          >
            {loading ? "Lade…" : "XLSX-Datei importieren"}
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: "none" }} onChange={handleFile} />
          {error && <p style={{ color: "#F43F5E", marginTop: 16, fontSize: 13 }}>{error}</p>}
          <p style={{ color: "#334155", fontSize: 12, marginTop: 32 }}>
            Alle Daten bleiben lokal in deinem Browser — nichts wird hochgeladen.
          </p>
        </div>
      </div>
    );
  }

  // ── Main layout ───────────────────────────────────────────────────────────
  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: "⬡" },
    { id: "zeitverlauf", label: "Zeitverlauf", icon: "📈" },
    { id: "kategorien", label: "Kategorien", icon: "🏷️" },
    { id: "tags", label: "Tags", icon: "🔖" },
    { id: "buchungen", label: "Buchungen", icon: "📋" },
  ];

  const resetFilters = () => {
    setFilterYear("alle"); setFilterMonth("alle"); setFilterHaupt("alle");
    setFilterUnter("alle"); setFilterTag("alle"); setFilterUmsatzart("alle");
    setFilterKonto("alle"); setSearchText("");
  };

  const activeFilters = [filterYear, filterMonth, filterHaupt, filterUnter, filterTag, filterUmsatzart, filterKonto, searchText].filter(f => f !== "alle" && f !== "").length;

  return (
    <div style={{ minHeight: "100vh", background: "#060D1A", color: "#F1F5F9", fontFamily: "'DM Sans', sans-serif", display: "flex", flexDirection: "column" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <header style={{ background: "#0B1629", borderBottom: "1px solid #1E293B", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20, color: "#2DD4BF" }}>⬡</span>
          <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: -0.3 }}>Haushaltsbuch</span>
          <span style={{ color: "#334155", fontSize: 12, marginLeft: 4 }}>{fileName}</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => fileRef.current?.click()} style={{ background: "#1E293B", border: "none", borderRadius: 8, color: "#94A3B8", padding: "6px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
            Neue Datei
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: "none" }} onChange={handleFile} />
        </div>
      </header>

      {/* Nav */}
      <nav style={{ background: "#0B1629", borderBottom: "1px solid #1E293B", display: "flex", gap: 2, padding: "0 16px", flexShrink: 0, overflowX: "auto" }}>
        {NAV.map(n => (
          <button key={n.id} onClick={() => setView(n.id)} style={{
            background: "none", border: "none", borderBottom: view === n.id ? "2px solid #2DD4BF" : "2px solid transparent",
            color: view === n.id ? "#2DD4BF" : "#64748B", padding: "12px 16px", fontSize: 13, fontWeight: 500,
            cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", transition: "color .2s"
          }}>
            {n.icon} {n.label}
          </button>
        ))}
      </nav>

      {/* Filters bar */}
      <div style={{ background: "#0F172A", borderBottom: "1px solid #1E293B", padding: "10px 16px", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Select label="Jahr" value={filterYear} onChange={setFilterYear} options={["alle", ...years.map(String)]} />
        <Select label="Monat" value={filterMonth} onChange={v => setFilterMonth(v === "alle" ? "alle" : +v)}
          options={["alle", ...Array.from({length:12},(_,i)=>({value:String(i),label:MONTHS_DE[i]}))]}
          getLabel={o => typeof o === "object" ? o.label : o}
          getValue={o => typeof o === "object" ? o.value : o}
        />
        <Select label="Konto" value={filterKonto} onChange={setFilterKonto} options={["alle", ...konten]} />
        <Select label="Hauptkat." value={filterHaupt} onChange={v => { setFilterHaupt(v); setFilterUnter("alle"); }} options={["alle", ...hauptkats]} />
        <Select label="Unterkat." value={filterUnter} onChange={setFilterUnter} options={["alle", ...unterkats]} />
        <Select label="Tag" value={filterTag} onChange={setFilterTag} options={["alle", ...allTags]} />
        <Select label="Umsatzart" value={filterUmsatzart} onChange={setFilterUmsatzart} options={["alle", ...umsatzarten]} />
        <input
          value={searchText} onChange={e => setSearchText(e.target.value)}
          placeholder="Suche…"
          style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#F1F5F9", padding: "5px 10px", fontSize: 12, fontFamily: "inherit", minWidth: 120 }}
        />
        {activeFilters > 0 && (
          <button onClick={resetFilters} style={{ background: "#F43F5E22", border: "1px solid #F43F5E55", borderRadius: 8, color: "#F43F5E", padding: "5px 10px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
            ✕ Filter ({activeFilters})
          </button>
        )}
        <span style={{ marginLeft: "auto", color: "#475569", fontSize: 12 }}>{filtered.length} Buchungen</span>
      </div>

      {/* Content */}
      <main style={{ flex: 1, padding: "24px 20px", overflowY: "auto" }}>

        {/* ── DASHBOARD ── */}
        {view === "dashboard" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
              <StatCard label="Einnahmen" value={totals.einnahmen} color={INCOME_COLOR} />
              <StatCard label="Ausgaben" value={totals.ausgaben} color={EXPENSE_COLOR} />
              <StatCard label="Saldo" value={totals.saldo} color={totals.saldo >= 0 ? INCOME_COLOR : EXPENSE_COLOR} />
              <StatCard label="Transaktionen" value={filtered.length} color="#3B82F6" isCount />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <ChartCard title="Monatlicher Verlauf">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byMonth} margin={{top:4,right:4,left:4,bottom:4}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:10}} />
                    <YAxis tickFormatter={v=>v/1000+"k"} tick={{fill:"#64748B",fontSize:10}} />
                    <Tooltip content={euroTip} />
                    <Bar dataKey="einnahmen" name="Einnahmen" fill={INCOME_COLOR} radius={[3,3,0,0]} />
                    <Bar dataKey="ausgaben" name="Ausgaben" fill={EXPENSE_COLOR} radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Ausgaben nach Hauptkategorie">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieAusgaben} cx="50%" cy="50%" outerRadius={85} dataKey="value" nameKey="name" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                      {pieAusgaben.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v=>fmt(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Saldo-Verlauf">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={byMonth} margin={{top:4,right:4,left:4,bottom:4}}>
                    <defs>
                      <linearGradient id="saldoGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:10}} />
                    <YAxis tickFormatter={v=>v/1000+"k"} tick={{fill:"#64748B",fontSize:10}} />
                    <Tooltip content={euroTip} />
                    <Area type="monotone" dataKey="saldo" name="Saldo" stroke="#2DD4BF" fill="url(#saldoGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Top Ausgabenkategorien">
                <div style={{ overflowY: "auto", maxHeight: 200 }}>
                  {byHauptkat.filter(d=>d.ausgaben<0).slice(0,8).map((d,i) => (
                    <div key={d.name} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #1E293B", fontSize: 13 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i%COLORS.length], flexShrink: 0 }} />
                        <span style={{ color: "#CBD5E1" }}>{d.name}</span>
                      </div>
                      <span style={{ color: EXPENSE_COLOR, fontFamily: "'DM Mono'" }}>{fmt(d.ausgaben)}</span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          </div>
        )}

        {/* ── ZEITVERLAUF ── */}
        {view === "zeitverlauf" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {["bar","line","area"].map(t => (
                <button key={t} onClick={() => setChartType(t)} style={{
                  background: chartType===t ? "#2DD4BF22" : "#1E293B", border: chartType===t ? "1px solid #2DD4BF" : "1px solid #334155",
                  borderRadius: 8, color: chartType===t ? "#2DD4BF" : "#94A3B8", padding: "6px 16px", fontSize: 12, cursor: "pointer", fontFamily: "inherit"
                }}>
                  {t === "bar" ? "Balken" : t === "line" ? "Linie" : "Fläche"}
                </button>
              ))}
            </div>

            <ChartCard title="Einnahmen & Ausgaben pro Monat" style={{ marginBottom: 20 }}>
              <ResponsiveContainer width="100%" height={280}>
                {chartType === "bar" ? (
                  <BarChart data={byMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:11}} />
                    <YAxis tickFormatter={v=>fmt(v)} tick={{fill:"#64748B",fontSize:10}} width={80} />
                    <Tooltip content={euroTip} />
                    <Legend />
                    <Bar dataKey="einnahmen" name="Einnahmen" fill={INCOME_COLOR} radius={[3,3,0,0]} />
                    <Bar dataKey="ausgaben" name="Ausgaben" fill={EXPENSE_COLOR} radius={[3,3,0,0]} />
                  </BarChart>
                ) : chartType === "line" ? (
                  <LineChart data={byMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:11}} />
                    <YAxis tickFormatter={v=>fmt(v)} tick={{fill:"#64748B",fontSize:10}} width={80} />
                    <Tooltip content={euroTip} />
                    <Legend />
                    <Line dataKey="einnahmen" name="Einnahmen" stroke={INCOME_COLOR} strokeWidth={2} dot={false} />
                    <Line dataKey="ausgaben" name="Ausgaben" stroke={EXPENSE_COLOR} strokeWidth={2} dot={false} />
                    <Line dataKey="saldo" name="Saldo" stroke="#3B82F6" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                  </LineChart>
                ) : (
                  <AreaChart data={byMonth}>
                    <defs>
                      <linearGradient id="eG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={INCOME_COLOR} stopOpacity={0.3}/><stop offset="95%" stopColor={INCOME_COLOR} stopOpacity={0}/></linearGradient>
                      <linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={EXPENSE_COLOR} stopOpacity={0.3}/><stop offset="95%" stopColor={EXPENSE_COLOR} stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:11}} />
                    <YAxis tickFormatter={v=>fmt(v)} tick={{fill:"#64748B",fontSize:10}} width={80} />
                    <Tooltip content={euroTip} />
                    <Legend />
                    <Area type="monotone" dataKey="einnahmen" name="Einnahmen" stroke={INCOME_COLOR} fill="url(#eG)" strokeWidth={2} />
                    <Area type="monotone" dataKey="ausgaben" name="Ausgaben" stroke={EXPENSE_COLOR} fill="url(#aG)" strokeWidth={2} />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Jahresvergleich">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={byYear}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="label" tick={{fill:"#64748B",fontSize:12}} />
                  <YAxis tickFormatter={v=>fmt(v)} tick={{fill:"#64748B",fontSize:10}} width={80} />
                  <Tooltip content={euroTip} />
                  <Legend />
                  <Bar dataKey="einnahmen" name="Einnahmen" fill={INCOME_COLOR} radius={[4,4,0,0]} />
                  <Bar dataKey="ausgaben" name="Ausgaben" fill={EXPENSE_COLOR} radius={[4,4,0,0]} />
                  <Bar dataKey="saldo" name="Saldo" fill="#3B82F6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        )}

        {/* ── KATEGORIEN ── */}
        {view === "kategorien" && (
          <div style={{ display: "grid", gap: 20 }}>
            <ChartCard title="Ausgaben nach Hauptkategorie">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byHauptkat.filter(d=>d.ausgaben<0)} layout="vertical" margin={{left:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                  <XAxis type="number" tickFormatter={v=>fmt(Math.abs(v))} tick={{fill:"#64748B",fontSize:10}} />
                  <YAxis type="category" dataKey="name" tick={{fill:"#CBD5E1",fontSize:11}} width={130} />
                  <Tooltip content={euroTip} />
                  <Bar dataKey="ausgaben" name="Ausgaben" radius={[0,4,4,0]}>
                    {byHauptkat.filter(d=>d.ausgaben<0).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Unterkategorien">
              <ResponsiveContainer width="100%" height={Math.max(200, byUnterkat.filter(d=>d.ausgaben<0).length * 28)}>
                <BarChart data={byUnterkat.filter(d=>d.ausgaben<0)} layout="vertical" margin={{left:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                  <XAxis type="number" tickFormatter={v=>fmt(Math.abs(v))} tick={{fill:"#64748B",fontSize:10}} />
                  <YAxis type="category" dataKey="name" tick={{fill:"#CBD5E1",fontSize:10}} width={150} />
                  <Tooltip content={euroTip} />
                  <Bar dataKey="ausgaben" name="Ausgaben" radius={[0,4,4,0]}>
                    {byUnterkat.filter(d=>d.ausgaben<0).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <ChartCard title="Hauptkategorien — Torte (Ausgaben)">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieAusgaben} cx="50%" cy="50%" outerRadius={100} innerRadius={40} dataKey="value" nameKey="name">
                      {pieAusgaben.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v=>fmt(v)} />
                    <Legend iconSize={10} wrapperStyle={{fontSize:11}} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Einnahmen nach Hauptkategorie">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={byHauptkat.filter(d=>d.einnahmen>0).map(d=>({name:d.name,value:d.einnahmen}))} cx="50%" cy="50%" outerRadius={100} innerRadius={40} dataKey="value" nameKey="name">
                      {byHauptkat.filter(d=>d.einnahmen>0).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v=>fmt(v)} />
                    <Legend iconSize={10} wrapperStyle={{fontSize:11}} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          </div>
        )}

        {/* ── TAGS ── */}
        {view === "tags" && (
          <div style={{ display: "grid", gap: 20 }}>
            {byTag.length === 0 ? (
              <div style={{ textAlign: "center", color: "#475569", padding: 60 }}>
                Keine Tags in den gefilterten Buchungen vorhanden.
              </div>
            ) : (
              <>
                <ChartCard title="Ausgaben nach Tags">
                  <ResponsiveContainer width="100%" height={Math.max(180, byTag.filter(d=>d.ausgaben<0).length*32)}>
                    <BarChart data={byTag.filter(d=>d.ausgaben<0)} layout="vertical" margin={{left:10}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                      <XAxis type="number" tickFormatter={v=>fmt(Math.abs(v))} tick={{fill:"#64748B",fontSize:10}} />
                      <YAxis type="category" dataKey="name" tick={{fill:"#CBD5E1",fontSize:11}} width={120} />
                      <Tooltip content={euroTip} />
                      <Bar dataKey="ausgaben" name="Ausgaben" radius={[0,4,4,0]}>
                        {byTag.filter(d=>d.ausgaben<0).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
                  {byTag.map((t,i) => (
                    <div key={t.name} style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 12, padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i%COLORS.length] }} />
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{t.name}</span>
                        <span style={{ marginLeft: "auto", color: "#475569", fontSize: 11 }}>{t.count}×</span>
                      </div>
                      {t.ausgaben < 0 && <div style={{ display:"flex", justifyContent:"space-between", fontSize:12 }}><span style={{color:"#64748B"}}>Ausgaben</span><span style={{color:EXPENSE_COLOR,fontFamily:"'DM Mono'"}}>{fmt(t.ausgaben)}</span></div>}
                      {t.einnahmen > 0 && <div style={{ display:"flex", justifyContent:"space-between", fontSize:12 }}><span style={{color:"#64748B"}}>Einnahmen</span><span style={{color:INCOME_COLOR,fontFamily:"'DM Mono'"}}>{fmt(t.einnahmen)}</span></div>}
                      <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginTop:4, paddingTop:4, borderTop:"1px solid #1E293B" }}>
                        <span style={{color:"#64748B"}}>Gesamt</span>
                        <span style={{color: t.gesamt>=0?INCOME_COLOR:EXPENSE_COLOR, fontFamily:"'DM Mono'"}}>{fmt(t.gesamt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── BUCHUNGEN ── */}
        {view === "buchungen" && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#0F172A" }}>
                  {["Datum","Konto","Begünstigter","Hauptkat.","Unterkat.","Tags","Betrag"].map(h => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#64748B", fontWeight: 600, borderBottom: "1px solid #1E293B", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0,500).map(r => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #1E293B" }} onMouseEnter={e=>e.currentTarget.style.background="#0F172A"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                    <td style={{ padding: "8px 12px", color: "#94A3B8", whiteSpace: "nowrap", fontFamily: "'DM Mono'", fontSize: 11 }}>
                      {r.date?.toLocaleDateString("de-DE")}
                    </td>
                    <td style={{ padding: "8px 12px", color: "#CBD5E1", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.konto}</td>
                    <td style={{ padding: "8px 12px", color: "#CBD5E1", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.beguenstigter}>{r.beguenstigter || r.verwendungszweck}</td>
                    <td style={{ padding: "8px 12px", color: "#94A3B8" }}>{r.hauptkat}</td>
                    <td style={{ padding: "8px 12px", color: "#94A3B8" }}>{r.unterkat}</td>
                    <td style={{ padding: "8px 12px" }}>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {r.tags.map(t => (
                          <span key={t} style={{ background: "#1E293B", borderRadius: 4, padding: "2px 6px", fontSize: 10, color: "#94A3B8" }}>{t}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "8px 12px", textAlign: "right", fontFamily: "'DM Mono'", fontWeight: 600, color: r.analyseBetrag >= 0 ? INCOME_COLOR : EXPENSE_COLOR, whiteSpace: "nowrap" }}>
                      {fmt(r.analyseBetrag)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 500 && (
              <p style={{ textAlign: "center", color: "#475569", padding: "16px 0", fontSize: 12 }}>
                Zeige 500 von {filtered.length} Buchungen — nutze Filter um einzugrenzen.
              </p>
            )}
          </div>
        )}

      </main>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function StatCard({ label, value, color, isCount }) {
  return (
    <div style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 14, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color }} />
      <p style={{ color: "#64748B", fontSize: 11, fontWeight: 600, letterSpacing: 0.5, marginBottom: 8 }}>{label.toUpperCase()}</p>
      <p style={{ fontSize: 22, fontWeight: 700, color, fontFamily: isCount ? "inherit" : "'DM Mono'" }}>
        {isCount ? value : new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value)}
      </p>
    </div>
  );
}

function ChartCard({ title, children, style }) {
  return (
    <div style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 14, padding: "20px 16px", ...style }}>
      <h3 style={{ color: "#94A3B8", fontSize: 12, fontWeight: 600, letterSpacing: 0.5, marginBottom: 16 }}>{title.toUpperCase()}</h3>
      {children}
    </div>
  );
}

function Select({ label, value, onChange, options, getLabel, getValue }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ color: "#475569", fontSize: 11 }}>{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#F1F5F9", padding: "5px 8px", fontSize: 12, fontFamily: "inherit", cursor: "pointer" }}
      >
        {options.map((o, i) => {
          const v = getValue ? getValue(o) : o;
          const l = getLabel ? getLabel(o) : o;
          return <option key={i} value={v}>{l}</option>;
        })}
      </select>
    </div>
  );
}
