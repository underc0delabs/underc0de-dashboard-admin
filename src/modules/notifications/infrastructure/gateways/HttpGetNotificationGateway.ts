import { IHttpClient } from "@/modules/httpClient/interfaces";
import { format } from "date-fns";
import { IGetNotificationGateway } from "../../core/gateways/iGetNotificationGateway";
import { INotification } from "../../core/entities/iNotification";
import { toError } from "./toError";

const toNotification = (item: any): INotification => ({
  id: String(item.id),
  title: item.title ?? "",
  body: item.body ?? "",
  type: item.type ?? "generic",
  targetId: item.targetId ?? null,
  audience: item.audience ?? "",
  audienceUserIds: Array.isArray(item.audienceUserIds) ? item.audienceUserIds : null,
  source: item.source === "auto" ? "auto" : "manual",
  status: item.status ?? "",
  recipientCount: Number(item.recipientCount ?? 0),
  pushSentCount: Number(item.pushSentCount ?? 0),
  pushFailedCount: Number(item.pushFailedCount ?? 0),
  invalidTokensRemoved: Number(item.invalidTokensRemoved ?? 0),
  createdAt: item.createdAt ? format(new Date(item.createdAt), "dd/MM/yyyy HH:mm") : "",
  createdBy: item.createdBy?.name ?? null,
});

export const HttpGetNotificationGateway = (
  httpClient: IHttpClient
): IGetNotificationGateway => {
  return {
    getNotifications: async (page: number, pageCount: number) => {
      try {
        const response = await httpClient.get("/admin/notifications", {
          page,
          page_count: pageCount,
        });
        if (!response.status) {
          return Promise.reject(new Error(response.error.message));
        }
        const data = response.data ?? {};
        return {
          items: Array.isArray(data.items) ? data.items.map(toNotification) : [],
          total: Number(data.total ?? 0),
        };
      } catch (error) {
        return Promise.reject(toError(error));
      }
    },
  };
};
