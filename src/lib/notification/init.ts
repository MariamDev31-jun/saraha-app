
import "../config/env";

import { MailjetProvider } from "../../pkg/notification/mailjet";
import { NodemailerProvider } from "../../pkg/notification/nodemailer";
import { FirebaseProvider } from "../../pkg/notification/firebase";
import { NotificationService } from "../../pkg/notification/notification.service";

export const mailjetProvider = new MailjetProvider();

export const nodemailerProvider = new NodemailerProvider();

export const firebaseProvider = new FirebaseProvider();

export const notificationService = new NotificationService(
    mailjetProvider,
    nodemailerProvider,
    firebaseProvider
);
