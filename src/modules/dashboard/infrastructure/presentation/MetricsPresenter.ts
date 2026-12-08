import { IGetEngagementMetricsAction } from "../../core/actions/GetEngagementMetricsAction";
import { IMetricsPresenter } from "../../core/presentation/IMetricsPresenter";
import { IMetricsView } from "../../core/views/IMetricsView";

export const MetricsPresenter = (
  action: IGetEngagementMetricsAction,
  viewHandlers: IMetricsView
): IMetricsPresenter => ({
  getMetrics: (options) => {
    action
      .getEngagementMetrics(options)
      .then((metrics) => viewHandlers.getMetrics(metrics))
      .catch((error) =>
        viewHandlers.getMetricsError(error instanceof Error ? error : new Error(String(error?.error?.message ?? error)))
      );
  },
});
