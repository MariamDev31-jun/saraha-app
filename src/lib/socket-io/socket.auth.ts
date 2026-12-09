
import type { Socket } from "socket.io";
import jwt from "jsonwebtoken";

import { env } from "../config/env";
import type { TUserPayload } from "../interface/user.payLoad";

export function socketAuth(
    socket: Socket,
    next: (err?: Error) => void
): void {
    try {
        const token = socket.handshake.auth?.token;

        if (!token || typeof token !== "string") {
            return next(new Error("Unauthorized: Token is required"));
        }

        const payload = jwt.verify(token, env.jwt.secret);

        if (typeof payload === "string" || !payload.id) {
            return next(new Error("Unauthorized: Invalid token"));
        }

        const user = payload as TUserPayload;

        socket.data.user = user;
        socket.data.userId = user.id;

        next();
    } catch {
        next(new Error("Unauthorized: Invalid or expired token"));
    }
}
