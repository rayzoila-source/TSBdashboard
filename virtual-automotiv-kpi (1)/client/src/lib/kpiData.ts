// ============================================================
// KPI Data — Virtual Automotiv Dashboard
// Design: Military-Grade Data Terminal
// All values are editable demo data
// ============================================================

export const getDashboardDate = () => {
  const now = new Date();
  return {
    today: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    daysInMonth: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
    dayOfMonth: now.getDate(),
    month: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };
};

export type GradeLevel = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export const getGradeColor = (grade: GradeLevel): string => {
  const map: Record<GradeLevel, string> = {
    'A+': '#10b981',
    'A': '#10b981',
    'B+': '#22c55e',
    'B': '#f59e0b',
    'C': '#f97316',
    'D': '#ef4444',
    'F': '#dc2626',
  };
  return map[grade];
};

export const getPercentColor = (pct: number): string => {
  if (pct >= 75) return '#10b981';
  if (pct >= 50) return '#f59e0b';
  return '#ef4444';
};

export const getGoalColor = (actual: number, goal: number): string => {
  const ratio = actual / goal;
  if (ratio >= 1.0) return '#10b981';
  if (ratio >= 0.75) return '#f59e0b';
  return '#ef4444';
};

// ── Sales KPI Performance ──────────────────────────────────
export const salesKPIData = {
  overallDailyGrade: 'B+' as GradeLevel,
  overallScore: 82,
  showroomClosing: 34,
  internetClosing: 18,
  phoneCallClosing: 22,
};

// ── Appointment Excellence ─────────────────────────────────
export const appointmentData = {
  todayAppointments: 24,
  confirmedAppointments: 18,
  confirmedPct: 75,
  appointmentClosingPct: 42,
  appointmentStar: {
    name: 'Marcus Rivera',
    rating: 4.9,
    appointments: 8,
    closed: 5,
    closingPct: 62,
    initials: 'MR',
  },
};

// ── Sales Tracking ─────────────────────────────────────────
export const salesTrackingData = {
  mtdNewSold: 187,
  newGoal: 350,
  mtdUsedSold: 94,
  usedGoal: 150,
  totalGoal: 500,
  topTotalSalesPerson: {
    name: 'Jordan Kim',
    totalSold: 22,
    newSold: 14,
    usedSold: 8,
    initials: 'JK',
  },
  topUsedSalesPerson: {
    name: 'Alexis Chen',
    usedSold: 11,
    initials: 'AC',
  },
};

// Derived totals
export const totalMTDSold =
  salesTrackingData.mtdNewSold + salesTrackingData.mtdUsedSold;

export const newPacePct = Math.round(
  (salesTrackingData.mtdNewSold / salesTrackingData.newGoal) * 100
);
export const usedPacePct = Math.round(
  (salesTrackingData.mtdUsedSold / salesTrackingData.usedGoal) * 100
);
export const totalPacePct = Math.round(
  (totalMTDSold / salesTrackingData.totalGoal) * 100
);
