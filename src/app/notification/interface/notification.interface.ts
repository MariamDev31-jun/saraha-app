
import { Types } from "mongoose";

export enum NotificationType {
    LIKE = "like",
    COMMENT = "comment",
    FOLLOW = "follow"
}

export interface INotification {
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: NotificationType;
    target_id: Types.ObjectId;
    is_read: boolean;
    created_at?: Date;
}

export interface INotificationEntity extends INotification {
    _id: Types.ObjectId;
}
