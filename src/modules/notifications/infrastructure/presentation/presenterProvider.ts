/* eslint-disable react-hooks/rules-of-hooks */
import { useDependency } from "@/hooks/useDependency";
import { IPresenterProvider } from "@/utils/IPresenterProvider";
import { IGetNotificationAction } from "../../core/actions/getNotificationAction";
import { ISendNotificationAction } from "../../core/actions/sendNotificationAction";
import { INotificationViews } from "../../core/views/iNotificationViews";
import { INotificationPresenter } from "../../core/presentation/iNotificationPresenter";
import { NotificationPresenter } from "./notificationPresenter";

export const notificationPresenterProvider = (): IPresenterProvider<
  INotificationViews,
  INotificationPresenter
> => {
  const getNotificationAction = useDependency(
    "getNotificationAction"
  ) as IGetNotificationAction;
  const sendNotificationAction = useDependency(
    "sendNotificationAction"
  ) as ISendNotificationAction;

  return {
    getPresenter: (viewHandlers: INotificationViews) =>
      NotificationPresenter(getNotificationAction, sendNotificationAction, viewHandlers),
  };
};
