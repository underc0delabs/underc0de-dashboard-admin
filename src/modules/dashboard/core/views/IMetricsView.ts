import { IEngagementMetrics } from "../entities/IEngagementMetrics";

export interface IMetricsView {
  getMetrics: (metrics: IEngagementMetrics) => void;
  getMetricsError: (error: Error) => void;
}
