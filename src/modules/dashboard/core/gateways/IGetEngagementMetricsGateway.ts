import { IEngagementMetrics } from "../entities/IEngagementMetrics";

export interface IGetEngagementMetricsGateway {
  getEngagementMetrics: (options?: { fresh?: boolean }) => Promise<IEngagementMetrics>;
}
