import { z } from "zod";

// UDP Chat Message Schema
export const chatMessageSchema = z.object({
  id: z.string(),
  content: z.string().min(1),
  timestamp: z.number(),
  encrypted: z.boolean(),
  latencyMs: z.number().optional(),
  sender: z.string().default("local"),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type InsertChatMessage = Omit<ChatMessage, "id" | "timestamp" | "latencyMs">;

// TCP File Transfer Schema
export const fileTransferSchema = z.object({
  id: z.string(),
  filename: z.string(),
  totalSize: z.number(),
  transferredBytes: z.number(),
  status: z.enum(["pending", "transferring", "completed", "error"]),
  throughputMbps: z.number(),
  encrypted: z.boolean(),
  chunks: z.array(z.object({
    index: z.number(),
    size: z.number(),
    encrypted: z.boolean(),
    transferred: z.boolean(),
  })),
});

export type FileTransfer = z.infer<typeof fileTransferSchema>;

// Real-time Metrics Schema
export const metricsDataPointSchema = z.object({
  timestamp: z.number(),
  udpLatencyMs: z.number().nullable(),
  tcpThroughputMbps: z.number().nullable(),
});

export type MetricsDataPoint = z.infer<typeof metricsDataPointSchema>;

// Socket Event Types
export interface ServerToClientEvents {
  "udp:message": (message: ChatMessage) => void;
  "udp:latency": (data: { messageId: string; latencyMs: number }) => void;
  "tcp:progress": (transfer: FileTransfer) => void;
  "tcp:complete": (transfer: FileTransfer) => void;
  "metrics:update": (metrics: MetricsDataPoint) => void;
  "encryption:status": (data: { active: boolean }) => void;
}

export interface ClientToServerEvents {
  "udp:send": (data: { content: string }) => void;
  "tcp:start": (data: { filename: string; size: number }) => void;
  "tcp:cancel": (data: { transferId: string }) => void;
}
