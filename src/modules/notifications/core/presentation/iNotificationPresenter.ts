import { ISendNotificationInput } from "../entities/iNotification";

export interface INotificationPresenter {
  getNotifications(page: number, pageCount: number): void;
  sendNotification(input: ISendNotificationInput): void;
}
