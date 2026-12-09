
import { inject, injectable } from "tsyringe";
import type { NextFunction, Request, Response } from "express";

import { TOKENS } from "../../../lib/di/tokens";
import { NotificationService } from "../../../pkg/notification/notification.service";
import { NotificationManagementService } from "../service/notification-management.service";

@injectable()
export class NotificationController {
    constructor(
        @inject(TOKENS.NotificationService)
        private readonly notificationService: NotificationService,

        @inject(TOKENS.NotificationManagementService)
        private readonly notificationManagementService: NotificationManagementService
    ) {}

    // Test Firebase push notification
    sendTestNotification = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const { token, title, body } = req.body;

            if (
                typeof token !== "string" || !token.trim() ||
                typeof title !== "string" || !title.trim() ||
                typeof body !== "string" || !body.trim()
            ) {
                return res.status(400).json({
                    message: "Token, title, and body are required",
                    success: false
                });
            }

            await this.notificationService.sendPushNotification(
                token,
                title,
                body
            );

            return res.status(200).json({
                message: "Notification sent successfully",
                success: true
            });
        } catch (error) {
            next(error);
        }
    };

    // Get all notifications
    getMyNotifications = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const notifications =
                await this.notificationManagementService.getMyNotifications(user.id);

            return res.status(200).json({
                success: true,
                message: "Notifications retrieved successfully",
                data: notifications
            });
        } catch (error) {
            next(error);
        }
    };

    // Get unread notifications
    getMyUnreadNotifications = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const notifications =
                await this.notificationManagementService.getMyUnreadNotifications(user.id);

            return res.status(200).json({
                success: true,
                message: "Unread notifications retrieved successfully",
                data: notifications
            });
        } catch (error) {
            next(error);
        }
    };

    // Count unread notifications
    countUnreadNotifications = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const count =
                await this.notificationManagementService.countUnreadNotifications(user.id);

            return res.status(200).json({
                success: true,
                message: "Unread notifications count retrieved successfully",
                data: { count }
            });
        } catch (error) {
            next(error);
        }
    };

    // Mark one notification as read
    markNotificationAsRead = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const notificationId = req.params.notificationId;

            if (typeof notificationId !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification ID"
                });
            }

            const notification =
                await this.notificationManagementService.markNotificationAsRead(
                    notificationId,
                    user.id
                );

            return res.status(200).json({
                success: true,
                message: "Notification marked as read",
                data: notification
            });
        } catch (error) {
            next(error);
        }
    };

    // Mark all notifications as read
    markAllNotificationsAsRead = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const result =
                await this.notificationManagementService.markAllNotificationsAsRead(user.id);

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };

    // Delete one notification
    deleteNotification = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = req.user;

            if (!user?.id) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const notificationId = req.params.notificationId;

            if (typeof notificationId !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid notification ID"
                });
            }

            const result =
                await this.notificationManagementService.deleteNotification(
                    notificationId,
                    user.id
                );

            return res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    };
}
