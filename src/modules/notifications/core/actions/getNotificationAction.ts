import { INotificationPage } from "../entities/iNotification";
import { IGetNotificationGateway } from "../gateways/iGetNotificationGateway";

export interface IGetNotificationAction {
  execute(page: number, pageCount: number): Promise<INotificationPage>;
}

export const getNotificationAction = (
  getNotificationGateway: IGetNotificationGateway
): IGetNotificationAction => {
  return {
    execute: async (page: number, pageCount: number) => {
      return await getNotificationGateway.getNotifications(page, pageCount);
    },
  };
};
