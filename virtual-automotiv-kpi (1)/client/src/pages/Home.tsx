// ============================================================
// Virtual Automotiv KPI Dashboard — Lindsay-Style Layout
// Light card panels, dark section headers, circular gauges
// All original KPI data retained from initial prompt
// ============================================================

import { useEffect, useRef, useState } from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, Tooltip } from "recharts";

const VA_LOGO = "/manus-storage/VAutomotivLogo_d550c6cb.png";
const TSB_LOGO = "/manus-storage/TSBlogo_bebec49f.jpeg";

// ── Live date helpers ──────────────────────────────────────
function useDashDate() {
  const now = new Date();
  return {
    today: now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
    dayOfMonth: now.getDate(),
    daysInMonth: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
    month: now.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

// ── KPI Data ───────────────────────────────────────────────
const KPI = {
  overallGrade: "B+" as const,
  overallScore: 82,
  showroomClosing: 34,
  internetClosing: 18,
  phoneClosing: 22,
  todayAppts: 24,
  confirmedAppts: 18,
  confirmedPct: 75,
  apptClosingPct: 42,
  apptStar: { name: "Marcus Rivera", initials: "MR", rating: 4.9, appts: 8, closed: 5, closingPct: 62 },
  mtdNew: 187,
  newGoal: 350,
  mtdUsed: 94,
  usedGoal: 150,
  totalGoal: 500,
  topTotal: { name: "Jordan Kim", initials: "JK", total: 22, newSold: 14, usedSold: 8 },
  topUsed: { name: "Alexis Chen", initials: "AC", usedSold: 11 },
};

const totalMTD = KPI.mtdNew + KPI.mtdUsed;
const newPct = Math.round((KPI.mtdNew / KPI.newGoal) * 100);
const usedPct = Math.round((KPI.mtdUsed / KPI.usedGoal) * 100);
const totalPct = Math.round((totalMTD / KPI.totalGoal) * 100);

function gradeColor(g: string) {
  if (g === "A+" || g === "A") return "#16a34a";
  if (g === "B+" || g === "B") return "#d97706";
  if (g === "C") return "#f97316";
  return "#dc2626";
}

function pctColor(v: number) {
  if (v >= 75) return "#16a34a";
  if (v >= 50) return "#d97706";
  return "#dc2626";
}

function goalColor(actual: number, goal: number) {
  const r = actual / goal;
  if (r >= 1) return "#16a34a";
  if (r >= 0.75) return "#d97706";
  return "#dc2626";
}

// ── Animated counter ───────────────────────────────────────
function Counter({ to, suffix = "", prefix = "", duration = 1200, decimals = 0, style }: {
  to: number; suffix?: string; prefix?: string; duration?: number; decimals?: number; style?: React.CSSProperties;
}) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setVal(parseFloat((e * to).toFixed(decimals)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [to, duration, decimals]);
  return <span style={style}>{prefix}{val.toFixed(decimals)}{suffix}</span>;
}

// ── Horizontal bar ─────────────────────────────────────────
function HBar({ value, max, color, height = 10 }: { value: number; max: number; color: string; height?: number }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(Math.min((value / max) * 100, 100)), 150); return () => clearTimeout(t); }, [value, max]);
  return (
    <div style={{ background: "#e5e7eb", borderRadius: 3, height, overflow: "hidden", width: "100%" }}>
      <div style={{ height: "100%", width: `${w}%`, background: color, borderRadius: 3, transition: "width 1.4s cubic-bezier(0.4,0,0.2,1)", boxShadow: `0 0 6px ${color}60` }} />
    </div>
  );
}

// ── Circular gauge (SVG) ───────────────────────────────────
function CircGauge({ value, size = 100, stroke = 9, color, label }: {
  value: number; size?: number; stroke?: number; color?: string; label?: string;
}) {
  const [anim, setAnim] = useState(0);
  const c = color ?? pctColor(value);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (anim / 100) * circ;
  useEffect(() => {
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1300, 1);
      setAnim(Math.round((1 - Math.pow(1 - p, 3)) * value));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 3px ${c}80)` }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: size * 0.22, color: c, lineHeight: 1 }}>
            {anim}%
          </span>
        </div>
      </div>
      {label && <span style={{ fontSize: 10, color: "#6b7280", textAlign: "center", maxWidth: size, lineHeight: 1.3 }}>{label}</span>}
    </div>
  );
}

// ── Section card wrapper ───────────────────────────────────
function DashCard({ title, children, style }: { title: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="dash-card" style={style}>
      <div className="dash-card-header">{title}</div>
      <div className="dash-card-body">{children}</div>
    </div>
  );
}

// ── Stat row (label + value) ───────────────────────────────
function StatRow({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: "1px solid #f3f4f6" }}>
      <span style={{ fontSize: 12, color: "#4b5563" }}>{label}</span>
      <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 15, color: color ?? "#1e2330" }}>{value}</span>
    </div>
  );
}

// ── Player chip ────────────────────────────────────────────
function PlayerChip({ initials, name, sub, stat, color }: { initials: string; name: string; sub: string; stat: string | number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: "#f9fafb", borderRadius: 6, border: "1px solid #e5e7eb" }}>
      <div style={{ width: 38, height: 38, borderRadius: 4, background: `${color}18`, border: `2px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 14, color, flexShrink: 0 }}>
        {initials}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 14, color: "#1e2330" }}>{name}</div>
        <div style={{ fontSize: 11, color: "#9ca3af" }}>{sub}</div>
      </div>
      <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 24, color, lineHeight: 1 }}>{stat}</span>
    </div>
  );
}

// ── Grade legend row ───────────────────────────────────────
function GradeLegend({ dot, label }: { dot: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#4b5563" }}>
      <div style={{ width: 10, height: 10, borderRadius: "50%", background: dot, flexShrink: 0 }} />
      {label}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────
export default function Home() {
  const date = useDashDate();
  const gc = gradeColor(KPI.overallGrade);

  return (
    <div style={{ minHeight: "100vh", background: "#eef0f4", fontFamily: "'Inter',sans-serif" }}>

      {/* ── TOP HEADER BAR ──────────────────────────────── */}
      <header style={{ background: "#ffffff", borderBottom: "3px solid #3b82f6", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 80 }}>

          {/* Left logos */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <img src={VA_LOGO} alt="Virtual Automotiv" style={{ height: 56, width: "auto", maxWidth: 170, objectFit: "contain" }} />
            <div style={{ width: 1, height: 48, background: "#e5e7eb" }} />
            <img src={TSB_LOGO} alt="Toyota of San Bernardino" style={{ height: 48, width: "auto", maxWidth: 190, objectFit: "contain" }} />
            <div style={{ width: 1, height: 48, background: "#e5e7eb" }} />
            <div style={{ width: 80, height: 48, background: "#f9fafb", border: "1px dashed #d1d5db", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#9ca3af", fontFamily: "'Barlow Condensed',sans-serif", letterSpacing: "0.05em", textAlign: "center", lineHeight: 1.4 }}>
              GROUP<br />LOGO
            </div>
          </div>

          {/* Center title */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: "#3b82f6", marginBottom: 2 }}>
              Virtual Automotiv
            </div>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 26, fontWeight: 900, letterSpacing: "0.05em", textTransform: "uppercase", color: "#1e2330", lineHeight: 1 }}>
              KPI Dashboard
            </div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>Toyota of San Bernardino</div>
          </div>

          {/* Right date */}
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, fontWeight: 700, color: "#1e2330" }}>{date.today}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
              <div style={{ background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 4, padding: "3px 10px", display: "flex", gap: 4, alignItems: "center" }}>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>DAY</span>
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 16, color: "#3b82f6" }}>{date.dayOfMonth}</span>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>of</span>
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 16, color: "#374151" }}>{date.daysInMonth}</span>
              </div>
              <div style={{ background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 4, padding: "3px 10px" }}>
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 600, fontSize: 13, color: "#374151" }}>{date.month}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── DASHBOARD BODY ──────────────────────────────── */}
      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "16px 20px 24px" }}>

        {/* ── ROW 1: Grade | Sales KPI Performance | Appointment Excellence ── */}
        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr 1fr", gap: 14, marginBottom: 14 }}>

          {/* Overall Daily Grade */}
          <DashCard title="Overall Daily Grade">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingTop: 4 }}>
              {/* Grade circle */}
              <div style={{ position: "relative", width: 90, height: 90 }}>
                <div className="grade-circle" style={{ width: 90, height: 90, background: `${gc}18`, border: `4px solid ${gc}`, boxShadow: `0 0 18px ${gc}30` }}>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 38, color: gc, lineHeight: 1 }}>{KPI.overallGrade}</span>
                </div>
              </div>
              {/* Score */}
              <div style={{ textAlign: "center" }}>
                <Counter to={KPI.overallScore} suffix="%" style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 36, color: gc, lineHeight: 1 }} />
                <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>Performance Score</div>
              </div>
              <HBar value={KPI.overallScore} max={100} color={gc} height={8} />
              {/* Legend */}
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 4, paddingTop: 4, borderTop: "1px solid #f3f4f6" }}>
                <GradeLegend dot="#16a34a" label="Excellent (80–100)" />
                <GradeLegend dot="#d97706" label="Attention (60–79)" />
                <GradeLegend dot="#dc2626" label="Needs Improvement" />
              </div>
            </div>
          </DashCard>

          {/* Sales KPI Performance */}
          <DashCard title="Sales KPI Performance">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {/* Showroom Closing */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", textAlign: "center" }}>Showroom Closing %</div>
                <CircGauge value={KPI.showroomClosing} size={100} stroke={9} />
                <div style={{ width: "100%", textAlign: "center" }}>
                  <HBar value={KPI.showroomClosing} max={100} color={pctColor(KPI.showroomClosing)} height={6} />
                  <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 3 }}>Min target: 30%</div>
                </div>
              </div>
              {/* Internet Closing */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", textAlign: "center" }}>Internet Closing %</div>
                <CircGauge value={KPI.internetClosing} size={100} stroke={9} />
                <div style={{ width: "100%", textAlign: "center" }}>
                  <HBar value={KPI.internetClosing} max={100} color={pctColor(KPI.internetClosing)} height={6} />
                  <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 3 }}>Min target: 20%</div>
                </div>
              </div>
              {/* Phone Closing */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", textAlign: "center" }}>Phone Call Closing %</div>
                <CircGauge value={KPI.phoneClosing} size={100} stroke={9} />
                <div style={{ width: "100%", textAlign: "center" }}>
                  <HBar value={KPI.phoneClosing} max={100} color={pctColor(KPI.phoneClosing)} height={6} />
                  <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 3 }}>Min target: 25%</div>
                </div>
              </div>
            </div>
          </DashCard>

          {/* Appointment Excellence */}
          <DashCard title="Appointment Excellence">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
              {/* Volume */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "8px 6px", background: "#f9fafb", borderRadius: 6, border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: 10, color: "#6b7280", textAlign: "center", lineHeight: 1.3 }}>Today's<br />Appointments</div>
                <Counter to={KPI.todayAppts} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 40, color: "#3b82f6", lineHeight: 1 }} />
                <div style={{ fontSize: 10, color: "#9ca3af" }}>{KPI.confirmedAppts} confirmed</div>
              </div>
              {/* Confirmed % */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <CircGauge value={KPI.confirmedPct} size={88} stroke={8} label="Confirmed %" />
              </div>
              {/* Appt Closing */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <CircGauge value={KPI.apptClosingPct} size={88} stroke={8} label="Appt Closing %" />
              </div>
            </div>

            {/* Appointment Star */}
            <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: "'Barlow Condensed',sans-serif", color: "#d97706", letterSpacing: "0.06em", textTransform: "uppercase" }}>★ Appointment Star</span>
              </div>
              <PlayerChip
                initials={KPI.apptStar.initials}
                name={KPI.apptStar.name}
                sub={`${KPI.apptStar.appts} appts · ${KPI.apptStar.closed} closed`}
                stat={`${KPI.apptStar.rating}★`}
                color="#d97706"
              />
              <div style={{ marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 10, color: "#6b7280" }}>Closing Rate</span>
                  <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 13, color: "#d97706" }}>{KPI.apptStar.closingPct}%</span>
                </div>
                <HBar value={KPI.apptStar.closingPct} max={100} color="#d97706" height={6} />
              </div>
            </div>
          </DashCard>
        </div>

        {/* ── ROW 2: Sales Tracking (full width) ─────────── */}
        <DashCard title="Sales Tracking — MTD vs Goals">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.4fr 1fr 1fr", gap: 16, alignItems: "start" }}>

            {/* MTD New Sold */}
            <div>
              <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>MTD New Sold</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginBottom: 8 }}>
                <Counter to={KPI.mtdNew} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 52, color: goalColor(KPI.mtdNew, KPI.newGoal), lineHeight: 1 }} />
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, color: "#9ca3af", marginBottom: 6 }}>/ {KPI.newGoal}</span>
              </div>
              <HBar value={KPI.mtdNew} max={KPI.newGoal} color={goalColor(KPI.mtdNew, KPI.newGoal)} height={10} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>Goal: {KPI.newGoal}</span>
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 12, color: goalColor(KPI.mtdNew, KPI.newGoal) }}>{newPct}% to goal</span>
              </div>
            </div>

            {/* MTD Used Sold */}
            <div>
              <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>MTD Used Sold</div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginBottom: 8 }}>
                <Counter to={KPI.mtdUsed} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 52, color: goalColor(KPI.mtdUsed, KPI.usedGoal), lineHeight: 1 }} />
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, color: "#9ca3af", marginBottom: 6 }}>/ {KPI.usedGoal}</span>
              </div>
              <HBar value={KPI.mtdUsed} max={KPI.usedGoal} color={goalColor(KPI.mtdUsed, KPI.usedGoal)} height={10} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>Goal: {KPI.usedGoal}</span>
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: 12, color: goalColor(KPI.mtdUsed, KPI.usedGoal) }}>{usedPct}% to goal</span>
              </div>
            </div>

            {/* Total MTD — center highlight */}
            <div style={{ background: "#f9fafb", border: `2px solid ${goalColor(totalMTD, KPI.totalGoal)}`, borderRadius: 8, padding: "12px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Total MTD (New + Used)</div>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6, marginBottom: 8 }}>
                <Counter to={totalMTD} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 900, fontSize: 64, color: goalColor(totalMTD, KPI.totalGoal), lineHeight: 1 }} />
                <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, color: "#9ca3af", marginBottom: 8 }}>/ {KPI.totalGoal}</span>
              </div>
              <HBar value={totalMTD} max={KPI.totalGoal} color={goalColor(totalMTD, KPI.totalGoal)} height={12} />
              <div style={{ marginTop: 6 }}>
                <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 4, background: `${goalColor(totalMTD, KPI.totalGoal)}18`, border: `1px solid ${goalColor(totalMTD, KPI.totalGoal)}40`, fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: 16, color: goalColor(totalMTD, KPI.totalGoal) }}>
                  {totalPct}% to goal
                </span>
              </div>
            </div>

            {/* Top Total Sales */}
            <div>
              <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>🏆 Top Total Sales</div>
              <PlayerChip
                initials={KPI.topTotal.initials}
                name={KPI.topTotal.name}
                sub={`${KPI.topTotal.newSold} new · ${KPI.topTotal.usedSold} used`}
                stat={KPI.topTotal.total}
                color="#16a34a"
              />
              <div style={{ marginTop: 10 }}>
                <StatRow label="New Sold" value={KPI.topTotal.newSold} color="#3b82f6" />
                <StatRow label="Used Sold" value={KPI.topTotal.usedSold} color="#d97706" />
                <StatRow label="Total Units" value={KPI.topTotal.total} color="#16a34a" />
              </div>
            </div>

            {/* Top Used Sales */}
            <div>
              <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>🥇 Top Used Car Sales</div>
              <PlayerChip
                initials={KPI.topUsed.initials}
                name={KPI.topUsed.name}
                sub="Used vehicles sold MTD"
                stat={KPI.topUsed.usedSold}
                color="#7c3aed"
              />
              <div style={{ marginTop: 10 }}>
                <StatRow label="Used Goal" value={KPI.usedGoal} />
                <StatRow label="Units Sold" value={KPI.topUsed.usedSold} color="#7c3aed" />
                <StatRow label="% of Goal" value={`${Math.round((KPI.topUsed.usedSold / KPI.usedGoal) * 100)}%`} color={goalColor(KPI.topUsed.usedSold, KPI.usedGoal)} />
              </div>
            </div>

          </div>
        </DashCard>

        {/* ── FOOTER ────────────────────────────────────── */}
        <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "#9ca3af" }}>Virtual Automotiv KPI Dashboard · Toyota of San Bernardino</span>
          <span style={{ fontSize: 10, color: "#9ca3af" }}>© {new Date().getFullYear()} Virtual Automotiv · All rights reserved</span>
        </div>
      </main>
    </div>
  );
}
