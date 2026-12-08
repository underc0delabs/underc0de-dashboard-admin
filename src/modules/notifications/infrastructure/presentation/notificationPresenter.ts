import { ISendNotificationInput } from "../../core/entities/iNotification";
import { INotificationPresenter } from "../../core/presentation/iNotificationPresenter";
import { IGetNotificationAction } from "../../core/actions/getNotificationAction";
import { ISendNotificationAction } from "../../core/actions/sendNotificationAction";
import { INotificationViews } from "../../core/views/iNotificationViews";

export const NotificationPresenter = (
  getNotificationAction: IGetNotificationAction,
  sendNotificationAction: ISendNotificationAction,
  viewHandlers: INotificationViews
): INotificationPresenter => {
  return {
    getNotifications: async (page: number, pageCount: number) => {
      getNotificationAction
        .execute(page, pageCount)
        .then(viewHandlers.getNotificationsSuccess)
        .catch(viewHandlers.getNotificationsError);
    },
    sendNotification: async (input: ISendNotificationInput) => {
      sendNotificationAction
        .execute(input)
        .then(viewHandlers.sendNotificationSuccess)
        .catch(viewHandlers.sendNotificationError);
    },
  };
};
