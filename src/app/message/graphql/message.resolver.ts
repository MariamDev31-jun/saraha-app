
import { container } from "tsyringe";

import { MessageService } from "../service/message.service";
import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../lib/error/error";

const messageService = container.resolve<MessageService>(
    TOKENS.MessageService
);

export const messageResolver = {

    // Get conversation between authenticated user and another user
    getConversation: async (
        _: any,
        args: any,
        context: any
    ) => {

        // Check authentication
        if (!context.user?.id) {
            throw new AppError("Unauthorized", 401);
        }

        // Get conversation
        return messageService.getConversation(
            context.user.id,
            args.receiverId
        );
    }
};
