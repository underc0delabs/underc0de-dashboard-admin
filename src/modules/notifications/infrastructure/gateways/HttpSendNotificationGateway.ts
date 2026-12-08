import { IHttpClient } from "@/modules/httpClient/interfaces";
import { ISendNotificationGateway } from "../../core/gateways/iSendNotificationGateway";
import { ISendNotificationInput } from "../../core/entities/iNotification";
import { toError } from "./toError";

export const HttpSendNotificationGateway = (
  httpClient: IHttpClient
): ISendNotificationGateway => {
  return {
    sendNotification: async (input: ISendNotificationInput) => {
      try {
        const response = await httpClient.post("/admin/notifications/send", {
          title: input.title,
          body: input.body,
          type: input.type ?? "generic",
          targetId: input.targetId || null,
          audience: input.audience,
        });
        if (!response.status) {
          return Promise.reject(new Error(response.error.message));
        }
        return response.data;
      } catch (error) {
        return Promise.reject(toError(error));
      }
    },
  };
};
