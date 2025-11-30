import { useEffect, useState, useCallback, useRef } from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import type { ChatMessage, FileTransfer, MetricsDataPoint } from "@shared/schema";

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentTransfer, setCurrentTransfer] = useState<FileTransfer | null>(null);
  const [metricsData, setMetricsData] = useState<MetricsDataPoint[]>([]);
  const [encryptionActive, setEncryptionActive] = useState(true);
  const [completedTransfers, setCompletedTransfers] = useState(0);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  
  const socketRef = useRef(getSocket());

  useEffect(() => {
    const socket = socketRef.current;

    const onConnect = () => {
      setIsConnected(true);
      setConnectionError(null);
      console.log("Socket connected");
    };

    const onDisconnect = () => {
      setIsConnected(false);
      console.log("Socket disconnected");
    };

    const onConnectError = (error: Error) => {
      setConnectionError(error.message);
      console.error("Socket connection error:", error);
    };

    const onMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev.slice(-99), message]);
    };

    const onLatency = (data: { messageId: string; latencyMs: number }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.messageId
            ? { ...msg, latencyMs: data.latencyMs }
            : msg
        )
      );
    };

    const onProgress = (transfer: FileTransfer) => {
      setCurrentTransfer(transfer);
    };

    const onComplete = (transfer: FileTransfer) => {
      setCurrentTransfer(transfer);
      setCompletedTransfers((prev) => prev + 1);
    };

    const onMetrics = (metrics: MetricsDataPoint) => {
      setMetricsData((prev) => [...prev.slice(-59), metrics]);
    };

    const onEncryption = (data: { active: boolean }) => {
      setEncryptionActive(data.active);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("udp:message", onMessage);
    socket.on("udp:latency", onLatency);
    socket.on("tcp:progress", onProgress);
    socket.on("tcp:complete", onComplete);
    socket.on("metrics:update", onMetrics);
    socket.on("encryption:status", onEncryption);

    // Check initial connection state
    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("udp:message", onMessage);
      socket.off("udp:latency", onLatency);
      socket.off("tcp:progress", onProgress);
      socket.off("tcp:complete", onComplete);
      socket.off("metrics:update", onMetrics);
      socket.off("encryption:status", onEncryption);
    };
  }, []);

  const sendMessage = useCallback((content: string) => {
    socketRef.current.emit("udp:send", { content });
  }, []);

  const startTransfer = useCallback((filename: string, size: number) => {
    socketRef.current.emit("tcp:start", { filename, size });
  }, []);

  const cancelTransfer = useCallback(() => {
    if (currentTransfer) {
      socketRef.current.emit("tcp:cancel", { transferId: currentTransfer.id });
      setCurrentTransfer(null);
    }
  }, [currentTransfer]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    isConnected,
    messages,
    currentTransfer,
    metricsData,
    encryptionActive,
    completedTransfers,
    connectionError,
    sendMessage,
    startTransfer,
    cancelTransfer,
    clearMessages,
  };
}
