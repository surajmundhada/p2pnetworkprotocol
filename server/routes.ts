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

  // Room and peer management
  const rooms = new Map(); // roomId -> { peers: Map<socketId, peer>, chaos: { udpPacketLoss } }

  io.on("connection", (socket) => {
    let currentRoomId = null;
    let currentPeer = null;

    socket.emit("encryption:status", { active: true });

    // Join room
    socket.on("room:join", ({ username, roomId }) => {
      currentRoomId = roomId;
      const joinedAt = Date.now();
      currentPeer = { id: socket.id, username, joinedAt };
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { peers: new Map(), chaos: { udpPacketLoss: 0 } });
      }
      rooms.get(roomId).peers.set(socket.id, currentPeer);
      socket.join(roomId);
      // Notify self and others
      socket.emit("room:joined", {
        room: {
          id: roomId,
          name: roomId,
          peers: Array.from(rooms.get(roomId).peers.values()),
          chaos: rooms.get(roomId).chaos,
        }, self: currentPeer
      });
      io.to(roomId).emit("room:peers", Array.from(rooms.get(roomId).peers.values()));
    });

    // Leave room
    socket.on("room:leave", () => {
      if (currentRoomId && rooms.has(currentRoomId)) {
        rooms.get(currentRoomId).peers.delete(socket.id);
        io.to(currentRoomId).emit("room:left", socket.id);
        io.to(currentRoomId).emit("room:peers", Array.from(rooms.get(currentRoomId).peers.values()));
        socket.leave(currentRoomId);
        // Clean up room if empty
        if (rooms.get(currentRoomId).peers.size === 0) {
          rooms.delete(currentRoomId);
        }
      }
      currentRoomId = null;
      currentPeer = null;
    });

    // Chaos setting
    socket.on("chaos:set", (chaos) => {
      if (currentRoomId && rooms.has(currentRoomId)) {
        rooms.get(currentRoomId).chaos = chaos;
        io.to(currentRoomId).emit("chaos:update", chaos);
      }
    });

    // UDP message (simulate packet loss)
    socket.on("udp:send", async (data) => {
      if (!currentRoomId || !rooms.has(currentRoomId)) return;
      const loss = rooms.get(currentRoomId).chaos.udpPacketLoss || 0;
      // Simulate packet loss
      if (Math.random() < loss) {
        // Drop packet
        return;
      }
      // Broadcast to room
      io.to(currentRoomId).emit("udp:message", {
        id: `${Date.now()}-${Math.random()}`,
        content: data.content,
        timestamp: Date.now(),
        encrypted: true,
        sender: currentPeer?.username || "local",
      });
    });

    // TCP file transfer start
    socket.on("tcp:start", async (data) => {
      if (!currentRoomId || !rooms.has(currentRoomId)) return;
      networkSimulator.startFileTransfer(data.fileId, data.filename, data.size);
      // Broadcast start to room
      io.to(currentRoomId).emit("tcp:progress", {
        id: data.fileId,
        filename: data.filename,
        totalSize: data.size,
        transferredBytes: 0,
        status: "transferring",
        throughputMbps: 0,
        encrypted: true,
        chunks: [],
      });
    });

    // TCP file chunk relay
    socket.on("tcp:chunk", async (data) => {
      if (!currentRoomId || !rooms.has(currentRoomId)) return;
      networkSimulator.handleFileChunk(data.fileId, data.chunkIndex, data.chunkData, data.isLast);
      // Broadcast chunk to room
      io.to(currentRoomId).emit("tcp:progress", {
        id: data.fileId,
        chunkIndex: data.chunkIndex,
        chunkData: data.chunkData,
        isLast: data.isLast,
      });
    });

    // TCP transfer complete (handled by networkSimulator)
    networkSimulator.on("tcp:complete", (transfer) => {
      if (currentRoomId) {
        io.to(currentRoomId).emit("tcp:complete", transfer);
      }
    });

    // Transfer cancellation
    socket.on("tcp:cancel", (data) => {
      // ...existing code...
    });

    socket.on("disconnect", () => {
      if (currentRoomId && rooms.has(currentRoomId)) {
        rooms.get(currentRoomId).peers.delete(socket.id);
        io.to(currentRoomId).emit("room:left", socket.id);
        io.to(currentRoomId).emit("room:peers", Array.from(rooms.get(currentRoomId).peers.values()));
        // Clean up room if empty
        if (rooms.get(currentRoomId).peers.size === 0) {
          rooms.delete(currentRoomId);
        }
      }
      currentRoomId = null;
      currentPeer = null;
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

  // API endpoint to download received files
  app.get("/api/download/:fileKey", (req, res) => {
    const file = networkSimulator.getReceivedFile(req.params.fileKey);
    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    const filename = req.params.fileKey.split('_').slice(1).join('_');
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(file);
  });

  // API endpoint to list received files
  app.get("/api/received-files", (req, res) => {
    const files = networkSimulator.getReceivedFiles();
    res.json(files);
  });

  return httpServer;
}
