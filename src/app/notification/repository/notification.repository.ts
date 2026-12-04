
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
                new: true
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
}

export default new NotificationRepository();
