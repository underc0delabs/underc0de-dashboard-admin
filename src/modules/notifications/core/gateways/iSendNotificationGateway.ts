import { ISendNotificationInput, ISendNotificationResult } from "../entities/iNotification";

export interface ISendNotificationGateway {
  sendNotification(input: ISendNotificationInput): Promise<ISendNotificationResult>;
}
