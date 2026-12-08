import { INotificationPage } from "../entities/iNotification";

export interface IGetNotificationGateway {
  /** page desde 0. */
  getNotifications(page: number, pageCount: number): Promise<INotificationPage>;
}
