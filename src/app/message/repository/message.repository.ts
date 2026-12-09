
import { Types } from "mongoose";

import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Message } from "../model/message.model";
import type { IMessage } from "../model/message.model";

export class MessageRepository extends AbstractRepository<IMessage> {
    constructor() {
        super(Message);
    }

    async findConversation(
        firstUserId: string,
        secondUserId: string
    ) {
        return this.model.find({
            $or: [
                {
                    senderId: new Types.ObjectId(firstUserId),
                    receiverId: new Types.ObjectId(secondUserId)
                },
                {
                    senderId: new Types.ObjectId(secondUserId),
                    receiverId: new Types.ObjectId(firstUserId)
                }
            ]
        }).sort({ createdAt: 1 });
    }
}
