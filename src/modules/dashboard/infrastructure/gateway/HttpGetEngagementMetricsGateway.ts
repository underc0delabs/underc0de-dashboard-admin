import { IHttpClient } from "@/modules/httpClient/interfaces";
import { IGetEngagementMetricsGateway } from "../../core/gateways/IGetEngagementMetricsGateway";

export const HttpGetEngagementMetricsGateway = (
  httpClient: IHttpClient
): IGetEngagementMetricsGateway => ({
  getEngagementMetrics: async (options) => {
    const response = await httpClient.get(
      "/admin/dashboard/metrics",
      options?.fresh ? { fresh: 1 } : undefined
    );
    if (!response.status) {
      throw new Error(response.error?.message ?? "No se pudieron cargar las métricas");
    }
    return response.data;
  },
});
