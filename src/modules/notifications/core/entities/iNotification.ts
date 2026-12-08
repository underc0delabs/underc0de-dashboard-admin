export type NotificationType =
  | "raffle_new"
  | "raffle_closing"
  | "raffle_result"
  | "benefit_new"
  | "event_reminder"
  | "forum_reply"
  | "generic";

export type NotificationAudience = "all" | "pro" | "free" | { userIds: number[] };

/** Un envío del historial (manual desde el panel o automático). */
export interface INotification {
  id?: string;
  title: string;
  body: string;
  type: NotificationType;
  targetId: string | null;
  audience: string;
  audienceUserIds: number[] | null;
  source: "manual" | "auto";
  status: string;
  recipientCount: number;
  pushSentCount: number;
  pushFailedCount: number;
  invalidTokensRemoved: number;
  createdAt: string;
  createdBy: string | null;
}

export interface INotificationPage {
  items: INotification[];
  total: number;
}

export interface ISendNotificationInput {
  title: string;
  body: string;
  type?: NotificationType;
  targetId?: string | null;
  audience: NotificationAudience;
}

export interface ISendNotificationResult {
  campaignId: number | null;
  status: string;
  audience: string;
  recipientCount: number;
  pushSentCount: number;
  pushFailedCount: number;
  invalidTokensRemoved: number;
}
