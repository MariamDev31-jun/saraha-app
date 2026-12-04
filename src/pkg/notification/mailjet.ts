
import { INotificationProvider } from "./notification.interface";
import { env } from "../../lib/config/env";

export class MailjetProvider implements INotificationProvider {
    async send(
        to: string,
        title: string,
        body: string
    ): Promise<void> {
        const credentials = Buffer.from(
            `${env.mailjet.apiKey}:${env.mailjet.apiSecret}`
        ).toString("base64");

        const response = await fetch(
            "https://api.mailjet.com/v3.1/send",
            {
                method: "POST",
                headers: {
                    Authorization: `Basic ${credentials}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    Messages: [
                        {
                            From: {
                                Email: env.mailjet.fromEmail,
                                Name: env.mailjet.fromName,
                            },
                            To: [{ Email: to }],
                            Subject: title,
                            TextPart: body,
                        },
                    ],
                }),
            }
        );

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Mailjet error: ${error}`);
        }
    }
}
