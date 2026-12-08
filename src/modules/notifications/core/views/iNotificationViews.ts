import { INotificationPage, ISendNotificationResult } from "../entities/iNotification";

export interface INotificationViews {
  getNotificationsSuccess(page: INotificationPage): void;
  getNotificationsError(error: Error): void;
  sendNotificationSuccess(result: ISendNotificationResult): void;
  sendNotificationError(error: Error): void;
}
