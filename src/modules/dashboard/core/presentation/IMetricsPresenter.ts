export interface IMetricsPresenter {
  getMetrics: (options?: { fresh?: boolean }) => void;
}
