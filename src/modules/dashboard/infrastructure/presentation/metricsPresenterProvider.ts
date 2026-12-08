/* eslint-disable react-hooks/rules-of-hooks */
import { useDependency } from "@/hooks/useDependency";
import { IPresenterProvider } from "@/utils/IPresenterProvider";
import { IGetEngagementMetricsAction } from "../../core/actions/GetEngagementMetricsAction";
import { IMetricsPresenter } from "../../core/presentation/IMetricsPresenter";
import { IMetricsView } from "../../core/views/IMetricsView";
import { MetricsPresenter } from "./MetricsPresenter";

export const metricsPresenterProvider = (): IPresenterProvider<IMetricsView, IMetricsPresenter> => {
  const action = useDependency("getEngagementMetricsAction") as IGetEngagementMetricsAction;
  return {
    getPresenter(viewHandlers: IMetricsView) {
      return MetricsPresenter(action, viewHandlers);
    },
  };
};
