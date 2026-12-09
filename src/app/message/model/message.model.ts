
import { model, Schema, Types } from "mongoose";
import type { Model } from "mongoose";

export interface IMessage {
    senderId: Types.ObjectId;
    receiverId: Types.ObjectId;
    content: string;
}

export type MessageModel = Model<IMessage>;

const schema = new Schema<IMessage>(
    {
        senderId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiverId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 2000
        }
    },
    {
        timestamps: true
    }
);

export const Message = model<IMessage, MessageModel>(
    "Message",
    schema
);
