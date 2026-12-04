
import { model, Schema } from "mongoose";
import type { HydratedDocument, Model } from "mongoose";

import {
    INotification,
    NotificationType
} from "../interface/notification.interface";

export type NotificationDocument = HydratedDocument<INotification>;
export type NotificationModel = Model<INotification>;

const schema = new Schema<INotification, NotificationModel>(
    {
        recipient_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        sender_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: Object.values(NotificationType),
            required: true
        },

        target_id: {
            type: Schema.Types.ObjectId,
            required: true
        },

        is_read: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: {
            createdAt: "created_at",
            updatedAt: false
        }
    }
);

// Query notifications belonging to a user
schema.index({ recipient_id: 1, created_at: -1 });

// Query unread notifications
schema.index({ recipient_id: 1, is_read: 1 });

export const Notification = model<INotification, NotificationModel>(
    "Notification",
    schema
);
