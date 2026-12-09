
import { inject, injectable } from "tsyringe";
import { Types } from "mongoose";

import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";
import { NotificationRepository } from "../repository/notification.repository";
import {
    NotificationType,
    INotification
} from "../interface/notification.interface";

@injectable()
export class NotificationManagementService {
    constructor(
        @inject(TOKENS.NotificationRepository)
        private readonly notificationRepository: NotificationRepository
    ) {}

    async createNotification(data: {
        recipient_id: string;
        sender_id: string;
        type: NotificationType;
        target_id: string;
    }) {
        if (
            !Types.ObjectId.isValid(data.recipient_id) ||
            !Types.ObjectId.isValid(data.sender_id) ||
            !Types.ObjectId.isValid(data.target_id)
        ) {
            throw new AppError("Invalid notification ID", 400);
        }

        const notification: INotification = {
            recipient_id: new Types.ObjectId(data.recipient_id),
            sender_id: new Types.ObjectId(data.sender_id),
            type: data.type,
            target_id: new Types.ObjectId(data.target_id),
            is_read: false
        };

        return this.notificationRepository.create(notification);
    }

    async getMyNotifications(userId: string) {
        return this.notificationRepository.findByRecipientId(userId);
    }

    async getMyUnreadNotifications(userId: string) {
        return this.notificationRepository.findUnreadByRecipientId(userId);
    }

    async markNotificationAsRead(
        notificationId: string,
        userId: string
    ) {
        if (!Types.ObjectId.isValid(notificationId)) {
            throw new AppError("Invalid notification ID", 400);
        }

        const notification = await this.notificationRepository.markAsRead(
            notificationId,
            userId
        );

        if (!notification) {
            throw new AppError("Notification not found", 404);
        }

        return notification;
    }

    async markAllNotificationsAsRead(userId: string) {
        await this.notificationRepository.markAllAsRead(userId);

        return {
            message: "All notifications marked as read"
        };
    }

    async countUnreadNotifications(userId: string) {
        return this.notificationRepository.countUnread(userId);
    }

    // Delete one notification
    async deleteNotification(
        notificationId: string,
        userId: string
    ) {
        if (
            !Types.ObjectId.isValid(notificationId) ||
            !Types.ObjectId.isValid(userId)
        ) {
            throw new AppError("Invalid notification ID", 400);
        }

        const deleted = await this.notificationRepository.deleteByIdAndRecipient(
            notificationId,
            userId
        );

        if (!deleted) {
            throw new AppError("Notification not found", 404);
        }

        return {
            message: "Notification deleted successfully"
        };
    }
}
