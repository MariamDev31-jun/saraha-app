
import "reflect-metadata";

// Execute all dependency registrations first
import "./lib/di/container";

import { createApp } from "./app";
import http from "node:http";
import mongoose from "mongoose";
import { initSocket } from "./lib/socket-io/socket";

const app = createApp();

const server = http.createServer(app);

// Initialize Socket.IO
const io = initSocket(server);

// Start server
server.listen(3000, () => {
    console.log("Server is running on port 3000");
});

async function shutdown() {
    console.log("Shutting down server...");

    await mongoose.disconnect();

    // Close Socket.IO and its attached HTTP server
    io.close(() => {
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
