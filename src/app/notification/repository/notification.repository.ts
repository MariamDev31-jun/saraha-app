
import { Types } from "mongoose";

import { Notification } from "../model/notification.model";
import type { NotificationDocument } from "../model/notification.model";

import { AbstractRepository } from "../../../lib/db/abstract.repository";
import type { INotification } from "../interface/notification.interface";

export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }

    // Get all notifications for a specific user
    async findByRecipientId(
        recipientId: string
    ): Promise<NotificationDocument[]> {
        return Notification.find({
            recipient_id: recipientId
        }).sort({ created_at: -1 });
    }

    // Get unread notifications
    async findUnreadByRecipientId(
        recipientId: string
    ): Promise<NotificationDocument[]> {
        return Notification.find({
            recipient_id: recipientId,
            is_read: false
        }).sort({ created_at: -1 });
    }

    // Mark one notification as read
    async markAsRead(
        notificationId: string,
        recipientId: string
    ): Promise<NotificationDocument | null> {
        return Notification.findOneAndUpdate(
            {
                _id: notificationId,
                recipient_id: recipientId
            },
            {
                $set: { is_read: true }
            },
            {
                returnDocument: "after"
            }
        );
    }

    // Mark all notifications as read
    async markAllAsRead(recipientId: string): Promise<void> {
        await Notification.updateMany(
            {
                recipient_id: recipientId,
                is_read: false
            },
            {
                $set: { is_read: true }
            }
        );
    }

    // Count unread notifications
    async countUnread(recipientId: string): Promise<number> {
        return Notification.countDocuments({
            recipient_id: recipientId,
            is_read: false
        });
    }

    // Delete one notification belonging to a specific user
    async deleteByIdAndRecipient(
        notificationId: string,
        recipientId: string
    ): Promise<boolean> {
        const result = await Notification.deleteOne({
            _id: new Types.ObjectId(notificationId),
            recipient_id: new Types.ObjectId(recipientId)
        });

        return result.deletedCount > 0;
    }

    // Delete notifications related to comments or replies
    async deleteByTargetIds(targetIds: string[]): Promise<number> {
        if (targetIds.length === 0) {
            return 0;
        }

        const result = await Notification.deleteMany({
            target_id: {
                $in: targetIds.map(
                    (id) => new Types.ObjectId(id)
                )
            }
        });

        return result.deletedCount;
    }
}

export default new NotificationRepository();
