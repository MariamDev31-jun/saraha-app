
import nodemailer from "nodemailer";
import { INotificationProvider } from "./notification.interface";
import { env } from "../../lib/config/env";

export class NodemailerProvider implements INotificationProvider {
    private transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false,
            auth: {
                user: env.nodemailer.email,
                pass: env.nodemailer.password,
            },
        });
    }

    async send(
        to: string,
        title: string,
        body: string
    ): Promise<void> {
        await this.transporter.sendMail({
            from: env.nodemailer.email,
            to,
            subject: title,
            text: body,
        });
    }
}
