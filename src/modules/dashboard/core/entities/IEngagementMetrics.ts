/** Respuesta de GET /admin/dashboard/metrics (backend: GetEngagementMetricsAction). */
export interface IEngagementCohort {
  /** Lunes de la semana de alta (YYYY-MM-DD). */
  cohort: string;
  size: number;
  d7: number | null;
  d7Pct: number | null;
  d30: number | null;
  d30Pct: number | null;
}

export interface IRaffleParticipationMonth {
  month: string;
  participants: number;
  mau: number | null;
  rate: number | null;
}

export interface IEngagementMetrics {
  generatedAt: string;
  timezone: string;
  today: string;
  /** Primer día con actividad registrada; null si todavía no hay datos. */
  trackingStart: string | null;
  active: {
    dauToday: number;
    dauYesterday: number;
    dauAvg7: number | null;
    wau: number;
    mau: number;
    stickiness: number | null;
    daily: Array<{ date: string; users: number }>;
    monthly: Array<{ month: string; users: number }>;
  };
  retention: {
    windows: { d7: { from: number; to: number }; d30: { from: number; to: number } };
    d7: number | null;
    d30: number | null;
    cohorts: IEngagementCohort[];
  };
  profile: {
    total: number;
    complete: number;
    completePct: number | null;
    activeComplete: number;
    activeCompletePct: number | null;
  };
  push: {
    withToken: number;
    withTokenPct: number | null;
    activeWithToken: number;
    activeWithTokenPct: number | null;
  };
  pro: {
    total: number;
    conversionPct: number | null;
    active: number;
    activeConversionPct: number | null;
  };
  raffles: {
    currentMonth: IRaffleParticipationMonth | undefined;
    byMonth: IRaffleParticipationMonth[];
  };
}
