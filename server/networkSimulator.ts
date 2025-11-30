import dgram from "dgram";
import net from "net";
import { EventEmitter } from "events";
import { encryptPacket, decryptPacket } from "./encryption";
import type { ChatMessage, FileTransfer, MetricsDataPoint } from "@shared/schema";
import { randomUUID } from "crypto";

const UDP_PORT = 41234;
const TCP_PORT = 41235;

interface TransferSession {
  id: string;
  filename: string;
  totalSize: number;
  chunks: Map<number, string>;
  startTime: number;
  expectedChunks: number;
}

export class NetworkSimulator extends EventEmitter {
  private udpServer: dgram.Socket | null = null;
  private tcpServer: net.Server | null = null;
  private isRunning = false;
  private transferSessions = new Map<string, TransferSession>();
  private receivedFiles = new Map<string, Buffer>();

  // Metrics tracking
  private latestLatency: number | null = null;
  private latestThroughput: number | null = null;
  private metricsInterval: NodeJS.Timeout | null = null;

  constructor() {
    super();
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;

    this.startUDPServer();
    this.startTCPServer();
    this.startMetricsEmitter();

    console.log("[network] Network simulator started");
  }

  stop(): void {
    if (!this.isRunning) return;
    this.isRunning = false;

    if (this.udpServer) {
      this.udpServer.close();
      this.udpServer = null;
    }

    if (this.tcpServer) {
      this.tcpServer.close();
      this.tcpServer = null;
    }

    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }

    console.log("[network] Network simulator stopped");
  }

  private startUDPServer(): void {
    this.udpServer = dgram.createSocket("udp4");

    this.udpServer.on("message", (msg, rinfo) => {
      const receiveTime = Date.now();
      try {
        const packet = msg.toString();
        const decrypted = decryptPacket(packet);
        const parsed = JSON.parse(decrypted);

        // Calculate latency (time since message was sent)
        const latency = receiveTime - parsed.timestamp;
        this.latestLatency = latency;

        console.log(`[UDP] Received message from ${rinfo.address}:${rinfo.port}, latency: ${latency}ms`);

        this.emit("udp:latency", { messageId: parsed.id, latencyMs: latency });
      } catch (err) {
        console.error("[UDP] Error processing message:", err);
      }
    });

    this.udpServer.on("error", (err) => {
      console.error("[UDP] Server error:", err);
    });

    this.udpServer.bind(UDP_PORT, () => {
      console.log(`[UDP] Server listening on port ${UDP_PORT}`);
    });
  }

  private startTCPServer(): void {
    this.tcpServer = net.createServer((socket) => {
      console.log("[TCP] Client connected");

      socket.on("data", (data) => {
        try {
          const packet = data.toString();
          const decrypted = decryptPacket(packet);
          console.log("[TCP] Received encrypted chunk");
        } catch (err) {
          console.error("[TCP] Error processing data:", err);
        }
      });

      socket.on("end", () => {
        console.log("[TCP] Client disconnected");
      });

      socket.on("error", (err) => {
        console.error("[TCP] Socket error:", err);
      });
    });

    this.tcpServer.on("error", (err) => {
      console.error("[TCP] Server error:", err);
    });

    this.tcpServer.listen(TCP_PORT, () => {
      console.log(`[TCP] Server listening on port ${TCP_PORT}`);
    });
  }

  private startMetricsEmitter(): void {
    // Emit metrics every 500ms
    this.metricsInterval = setInterval(() => {
      const metrics: MetricsDataPoint = {
        timestamp: Date.now(),
        udpLatencyMs: this.latestLatency,
        tcpThroughputMbps: this.latestThroughput,
      };
      this.emit("metrics:update", metrics);
    }, 500);
  }

  // Send a UDP message (simulates P2P chat)
  async sendUDPMessage(content: string): Promise<ChatMessage> {
    const message: ChatMessage = {
      id: randomUUID(),
      content,
      timestamp: Date.now(),
      encrypted: true,
      sender: "local",
    };

    // Encrypt and send via UDP
    const packet = encryptPacket(JSON.stringify({ ...message }));

    return new Promise((resolve, reject) => {
      const client = dgram.createSocket("udp4");

      client.send(packet, UDP_PORT, "127.0.0.1", (err) => {
        client.close();
        if (err) {
          reject(err);
        } else {
          // Emit the message immediately for display
          this.emit("udp:message", message);

          // Simulate the round-trip by receiving our own message
          setTimeout(() => {
            // Simulate variable network latency (5-50ms)
            const simulatedLatency = 5 + Math.random() * 45;
            this.latestLatency = simulatedLatency;

            this.emit("udp:latency", {
              messageId: message.id,
              latencyMs: simulatedLatency
            });
          }, 50);

          resolve(message);
        }
      });
    });
  }

  // Simulate TCP file transfer
  async simulateFileTransfer(filename: string, totalSize: number): Promise<void> {
    const CHUNK_SIZE = 64 * 1024; // 64KB chunks
    const numChunks = Math.ceil(totalSize / CHUNK_SIZE);

    const transfer: FileTransfer = {
      id: randomUUID(),
      filename,
      totalSize,
      transferredBytes: 0,
      status: "transferring",
      throughputMbps: 0,
      encrypted: true,
      chunks: Array.from({ length: numChunks }, (_, i) => ({
        index: i,
        size: i === numChunks - 1
          ? totalSize - (numChunks - 1) * CHUNK_SIZE
          : CHUNK_SIZE,
        encrypted: true,
        transferred: false,
      })),
    };

    this.emit("tcp:progress", transfer);

    const startTime = Date.now();
    let transferred = 0;

    // Simulate chunk-by-chunk transfer
    for (let i = 0; i < numChunks; i++) {
      // Simulate encryption + transfer time (varies based on "network conditions")
      const chunkDelay = 20 + Math.random() * 80; // 20-100ms per chunk
      await this.delay(chunkDelay);

      // Create encrypted chunk data (simulated)
      const chunkData = "x".repeat(transfer.chunks[i].size);
      const encryptedChunk = encryptPacket(chunkData);

      // Update transfer state
      transferred += transfer.chunks[i].size;
      transfer.chunks[i].transferred = true;
      transfer.transferredBytes = transferred;

      // Calculate throughput
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      const throughputMbps = (transferred * 8) / (elapsedSeconds * 1000000);
      transfer.throughputMbps = throughputMbps;
      this.latestThroughput = throughputMbps;

      this.emit("tcp:progress", { ...transfer });
    }

    // Complete transfer
    transfer.status = "completed";
    this.emit("tcp:complete", transfer);

    console.log(`[TCP] Transfer complete: ${filename}, throughput: ${transfer.throughputMbps.toFixed(2)} Mbps`);
  }

  // Handle file transfer initialization
  startFileTransfer(fileId: string, filename: string, totalSize: number): void {
    const numChunks = Math.ceil(totalSize / (64 * 1024)); // 64KB chunks
    const session: TransferSession = {
      id: fileId,
      filename,
      totalSize,
      chunks: new Map(),
      startTime: Date.now(),
      expectedChunks: numChunks,
    };
    this.transferSessions.set(fileId, session);

    const transfer: FileTransfer = {
      id: fileId,
      filename,
      totalSize,
      transferredBytes: 0,
      status: "transferring",
      throughputMbps: 0,
      encrypted: true,
      chunks: Array.from({ length: numChunks }, (_, i) => ({
        index: i,
        size: i === numChunks - 1
          ? totalSize - (numChunks - 1) * (64 * 1024)
          : 64 * 1024,
        encrypted: true,
        transferred: false,
      })),
    };

    this.emit("tcp:progress", transfer);
    console.log(`[TCP] Transfer started: ${filename} (${totalSize} bytes)`);
  }

  // Handle incoming file chunks
  handleFileChunk(fileId: string, chunkIndex: number, chunkData: string, isLast: boolean): void {
    const session = this.transferSessions.get(fileId);
    if (!session) {
      console.error(`[TCP] Unknown transfer session: ${fileId}`);
      return;
    }

    session.chunks.set(chunkIndex, chunkData);

    // Calculate progress
    const transferred = Array.from(session.chunks.keys()).length;
    const totalTransferred = Array.from(session.chunks.values()).reduce((sum, chunk) => sum + chunk.length, 0);
    const elapsedSeconds = (Date.now() - session.startTime) / 1000;
    const throughputMbps = (totalTransferred * 8) / (elapsedSeconds * 1000000);

    this.latestThroughput = throughputMbps;

    const transfer: FileTransfer = {
      id: fileId,
      filename: session.filename,
      totalSize: session.totalSize,
      transferredBytes: totalTransferred,
      status: "transferring",
      throughputMbps,
      encrypted: true,
      chunks: Array.from({ length: session.expectedChunks }, (_, i) => ({
        index: i,
        size: session.chunks.get(i)?.length || 0,
        encrypted: true,
        transferred: session.chunks.has(i),
      })),
    };

    this.emit("tcp:progress", transfer);

    // If this was the last chunk, complete the transfer
    if (isLast && transferred === session.expectedChunks) {
      // Reconstruct file from chunks
      const fileBuffer = Buffer.alloc(session.totalSize);
      let offset = 0;
      for (let i = 0; i < session.expectedChunks; i++) {
        const chunk = session.chunks.get(i);
        if (chunk) {
          const chunkBuffer = Buffer.from(chunk, 'binary');
          chunkBuffer.copy(fileBuffer, offset);
          offset += chunkBuffer.length;
        }
      }

      // Store the file
      const fileId_clean = fileId.replace(/[^a-zA-Z0-9-]/g, '');
      const fileKey = `${fileId_clean}_${session.filename}`;
      this.receivedFiles.set(fileKey, fileBuffer);

      // Mark transfer as complete
      transfer.status = "completed";
      transfer.downloadUrl = `/api/download/${fileKey}`;
      this.emit("tcp:complete", transfer);

      // Clean up session
      this.transferSessions.delete(fileId);

      console.log(`[TCP] File transfer complete: ${session.filename}, saved as ${fileKey}`);
    }
  }

  // Get received file
  getReceivedFile(fileKey: string): Buffer | undefined {
    return this.receivedFiles.get(fileKey);
  }

  // Get all received files
  getReceivedFiles(): Array<{ key: string; filename: string; size: number }> {
    return Array.from(this.receivedFiles.entries()).map(([key, buffer]) => ({
      key,
      filename: key.split('_').slice(1).join('_'),
      size: buffer.length,
    }));
  } private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Singleton instance
export const networkSimulator = new NetworkSimulator();
