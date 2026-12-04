
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import serviceAccount from "../../lib/config/firebase-service-account.json";
import { INotificationProvider } from "./notification.interface";

export class FirebaseProvider implements INotificationProvider {
    constructor() {
        if (!getApps().length) {
            initializeApp({
                credential: cert({
                    projectId: serviceAccount.project_id,
                    clientEmail: serviceAccount.client_email,
                    privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
                }),
            });
        }
    }


    async send(
        to: string,
        title: string,
        body: string
    ): Promise<void> {
        try {
            const messageId = await getMessaging().send({
                token: to,
                notification: {
                    title,
                    body,
                },
            });

            console.log("FCM Notification sent:", messageId);

        } catch (error) {
            console.error("Firebase Send Error:", error);
            throw error;
        }
    }

}
