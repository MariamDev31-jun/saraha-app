
import { INotificationProvider } from "./notification.interface";

export class NotificationService {
    constructor(
        private readonly mailjetProvider: INotificationProvider,
        private readonly nodemailerProvider: INotificationProvider,
        private readonly firebaseProvider: INotificationProvider
    ) {}

    async sendEmailWithMailjet(
        to: string,
        title: string,
        body: string
    ): Promise<void> {
        await this.mailjetProvider.send(to, title, body);
    }

    async sendEmailWithNodemailer(
        to: string,
        title: string,
        body: string
    ): Promise<void> {
        await this.nodemailerProvider.send(to, title, body);
    }

    async sendPushNotification(
        deviceToken: string,
        title: string,
        body: string
    ): Promise<void> {
        await this.firebaseProvider.send(deviceToken, title, body);
    }
}
