import { ISendNotificationInput, ISendNotificationResult } from "../entities/iNotification";
import { ISendNotificationGateway } from "../gateways/iSendNotificationGateway";

export interface ISendNotificationAction {
  execute(input: ISendNotificationInput): Promise<ISendNotificationResult>;
}

export const sendNotificationAction = (
  sendNotificationGateway: ISendNotificationGateway
): ISendNotificationAction => {
  return {
    execute: async (input: ISendNotificationInput) => {
      return await sendNotificationGateway.sendNotification(input);
    },
  };
};
