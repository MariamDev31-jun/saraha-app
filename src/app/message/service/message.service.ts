
import { injectable, inject } from "tsyringe";
import { Types } from "mongoose";

import { MessageRepository } from "../repository/message.repository";
import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";

@injectable()
export class MessageService {
    constructor(
        @inject(TOKENS.MessageRepository)
        private readonly messageRepository: MessageRepository
    ) {}

    async sendMessage(
        senderId: string,
        receiverId: string,
        content: string
    ) {
        // Validate sender ID
        if (!Types.ObjectId.isValid(senderId)) {
            throw new AppError("Invalid sender ID", 400);
        }

        // Validate receiver ID
        if (!Types.ObjectId.isValid(receiverId)) {
            throw new AppError("Invalid receiver ID", 400);
        }

        // Validate message content
        if (typeof content !== "string" || !content.trim()) {
            throw new AppError("Message content is required", 400);
        }

        if (content.trim().length > 2000) {
            throw new AppError(
                "Message content cannot exceed 2000 characters",
                400
            );
        }

        // Save message in MongoDB
        return this.messageRepository.create({
            senderId: new Types.ObjectId(senderId),
            receiverId: new Types.ObjectId(receiverId),
            content: content.trim()
        });
    }

    async getConversation(
        firstUserId: string,
        secondUserId: string
    ) {
        if (
            !Types.ObjectId.isValid(firstUserId) ||
            !Types.ObjectId.isValid(secondUserId)
        ) {
            throw new AppError("Invalid user ID", 400);
        }

        return this.messageRepository.findConversation(
            firstUserId,
            secondUserId
        );
    }
}
