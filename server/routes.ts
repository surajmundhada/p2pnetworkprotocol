import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { initializeEncryption, getEncryptionInfo } from "./encryption";
import { networkSimulator } from "./networkSimulator";
import type { 
  ServerToClientEvents, 
  ClientToServerEvents 
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize encryption
  initializeEncryption();

  // Setup Socket.IO
  const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  // Start network simulator
  networkSimulator.start();

  // Forward network events to Socket.IO
  networkSimulator.on("udp:message", (message) => {
    io.emit("udp:message", message);
  });

  networkSimulator.on("udp:latency", (data) => {
    io.emit("udp:latency", data);
  });

  networkSimulator.on("tcp:progress", (transfer) => {
    io.emit("tcp:progress", transfer);
  });

  networkSimulator.on("tcp:complete", (transfer) => {
    io.emit("tcp:complete", transfer);
  });

  networkSimulator.on("metrics:update", (metrics) => {
    io.emit("metrics:update", metrics);
  });

  // Handle Socket.IO connections
  io.on("connection", (socket) => {
    console.log(`[socket.io] Client connected: ${socket.id}`);

    // Emit encryption status
    socket.emit("encryption:status", { active: true });

    // Handle UDP message sending
    socket.on("udp:send", async (data) => {
      try {
        await networkSimulator.sendUDPMessage(data.content);
      } catch (err) {
        console.error("[socket.io] Error sending UDP message:", err);
      }
    });

    // Handle TCP file transfer
    socket.on("tcp:start", async (data) => {
      try {
        // Simulate file transfer (even if no actual file, just simulate with size)
        const size = data.size || 1024 * 1024; // Default 1MB if no size provided
        await networkSimulator.simulateFileTransfer(data.filename, size);
      } catch (err) {
        console.error("[socket.io] Error starting TCP transfer:", err);
      }
    });

    // Handle transfer cancellation
    socket.on("tcp:cancel", (data) => {
      console.log(`[socket.io] Transfer cancelled: ${data.transferId}`);
      // In a real implementation, we'd stop the transfer
    });

    socket.on("disconnect", () => {
      console.log(`[socket.io] Client disconnected: ${socket.id}`);
    });
  });

  // API endpoint for encryption info
  app.get("/api/encryption", (req, res) => {
    res.json(getEncryptionInfo());
  });

  // API endpoint for network status
  app.get("/api/status", (req, res) => {
    res.json({
      status: "online",
      protocols: {
        udp: { enabled: true, port: 41234 },
        tcp: { enabled: true, port: 41235 },
      },
      encryption: getEncryptionInfo(),
    });
  });

  return httpServer;
}
