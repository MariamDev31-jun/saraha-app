
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";

import { socketAuth } from "./socket.auth";
import { container } from "../di/container";
import { TOKENS } from "../di/tokens";
import { MessageService } from "../../app/message/service/message.service";

export function initSocket(httpServer: HttpServer): Server {
    const io = new Server(httpServer, {
        cors: {
            origin: [
                "http://localhost:5500",
                "http://127.0.0.1:5500",
            ],
            methods: ["GET", "POST"],
        },
    });

    // Resolve MessageService through Dependency Injection
    const messageService = container.resolve<MessageService>(
        TOKENS.MessageService
    );

    // Authenticate socket connection
    io.use(socketAuth);

    io.on("connection", (socket) => {
        const userId = socket.data.userId as string;

        // Join authenticated user's personal room
        socket.join(`user:${userId}`);

        console.log("Socket connected:", socket.id);
        console.log("Authenticated user:", userId);
        console.log("Joined room:", `user:${userId}`);

        // User Online
        // Notify other connected users
        socket.broadcast.emit("user_online", {
            userId
        });

        // Send direct message
        socket.on(
            "send_message",
            async (data: {
                receiverId?: string;
                content?: string;
            }) => {
                try {
                    if (
                        !data ||
                        typeof data.receiverId !== "string" ||
                        typeof data.content !== "string"
                    ) {
                        throw new Error("Invalid message data");
                    }

                    // Save message in MongoDB
                    const message = await messageService.sendMessage(
                        userId,
                        data.receiverId,
                        data.content
                    );

                    // Send message ONLY to receiver's personal room
                    io.to(`user:${data.receiverId}`).emit(
                        "new_message",
                        message
                    );

                    console.log("Message saved:", message._id);
                    console.log("Message sent to:", data.receiverId);

                } catch (error) {
                    const message =
                        error instanceof Error
                            ? error.message
                            : "Could not send message";

                    socket.emit("message_error", {
                        message
                    });
                }
            }
        );

        // Typing Indicator
        socket.on(
            "typing",
            (data: {
                receiverId?: string;
                isTyping?: boolean;
            }) => {
                try {
                    if (
                        !data ||
                        typeof data.receiverId !== "string" ||
                        typeof data.isTyping !== "boolean"
                    ) {
                        return;
                    }

                    // Notify only the receiver
                    socket.to(`user:${data.receiverId}`).emit(
                        "user_typing",
                        {
                            userId,
                            isTyping: data.isTyping
                        }
                    );

                } catch (error) {
                    console.error("Typing event error:", error);
                }
            }
        );

        // Handle disconnect
        socket.on("disconnect", () => {
            console.log("Socket disconnected:", socket.id);

            // Check if this user still has another connected socket
            const userRoom = io.sockets.adapter.rooms.get(
                `user:${userId}`
            );

            // Notify others only when the user's last socket disconnects
            if (!userRoom || userRoom.size === 0) {
                socket.broadcast.emit("user_offline", {
                    userId
                });
            }
        });
    });

    return io;
}
