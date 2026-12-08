import { IEngagementMetrics } from "../entities/IEngagementMetrics";
import { IGetEngagementMetricsGateway } from "../gateways/IGetEngagementMetricsGateway";

export interface IGetEngagementMetricsAction {
  getEngagementMetrics: (options?: { fresh?: boolean }) => Promise<IEngagementMetrics>;
}

export const GetEngagementMetricsAction = (
  gateway: IGetEngagementMetricsGateway
): IGetEngagementMetricsAction => ({
  getEngagementMetrics: (options) => gateway.getEngagementMetrics(options),
});
