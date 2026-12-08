import { DependencyManager } from "@/app.imports";
import { IHttpClient } from "../httpClient/interfaces";
import { HttpGetNotificationGateway } from "./infrastructure/gateways/HttpGetNotificationGateway";
import { HttpSendNotificationGateway } from "./infrastructure/gateways/HttpSendNotificationGateway";
import { getNotificationAction } from "./core/actions/getNotificationAction";
import { sendNotificationAction } from "./core/actions/sendNotificationAction";

export const notificationsModuleInitialize = (dependencyManager: DependencyManager) => {
  const httpClient = dependencyManager.resolve("httpClient") as IHttpClient;
  dependencyManager.register(
    "getNotificationAction",
    getNotificationAction(HttpGetNotificationGateway(httpClient))
  );
  dependencyManager.register(
    "sendNotificationAction",
    sendNotificationAction(HttpSendNotificationGateway(httpClient))
  );
};
