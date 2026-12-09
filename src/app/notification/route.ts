
import { Router } from "express";
import { container } from "tsyringe";

import { TOKENS } from "../../lib/di/tokens";
import { authGuard } from "../../lib/auth/authGuard";
import { NotificationController } from "./controller/notification.controller";

export const notificationRouter = Router();

const notificationController = container.resolve<NotificationController>(
    TOKENS.NotificationController
);

// Firebase test endpoint
notificationRouter.post(
    "/test",
    notificationController.sendTestNotification
);

// Protected notification endpoints
notificationRouter.get(
    "/",
    authGuard,
    notificationController.getMyNotifications
);

notificationRouter.get(
    "/unread/count",
    authGuard,
    notificationController.countUnreadNotifications
);

notificationRouter.get(
    "/unread",
    authGuard,
    notificationController.getMyUnreadNotifications
);

notificationRouter.patch(
    "/:notificationId/read",
    authGuard,
    notificationController.markNotificationAsRead
);

notificationRouter.patch(
    "/read-all",
    authGuard,
    notificationController.markAllNotificationsAsRead
);

notificationRouter.delete(
    "/:notificationId",
    authGuard,
    notificationController.deleteNotification
);
