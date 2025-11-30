import { useEffect, useState, useCallback, useRef } from "react";
import { getSocket, disconnectSocket } from "@/lib/socket";
import type { ChatMessage, FileTransfer, MetricsDataPoint } from "@shared/schema";

export function useSocket(user: { username: string; roomId: string }) {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentTransfer, setCurrentTransfer] = useState<FileTransfer | null>(null);
  const [metricsData, setMetricsData] = useState<MetricsDataPoint[]>([]);
  const [encryptionActive, setEncryptionActive] = useState(true);
  const [completedTransfers, setCompletedTransfers] = useState(0);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [peers, setPeers] = useState<any[]>([]);
  const [chaos, setChaosState] = useState<{ udpPacketLoss: number }>({ udpPacketLoss: 0 });

  const socketRef = useRef(getSocket());

  useEffect(() => {
    const socket = socketRef.current;
    socket.emit("room:join", { username: user.username, roomId: user.roomId });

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
    // --- FILE TRANSFER STATE MANAGEMENT ---
    const mergeTransfer = (incoming: any) => {
      setCurrentTransfer(prev => {
        if (!prev) return { ...incoming };
        // Merge chunk/progress updates into previous transfer state
        return {
          ...prev,
          ...incoming,
          chunks: Array.isArray(incoming.chunks) ? incoming.chunks : prev.chunks,
        };
      });
    };
    const onProgress = (transfer: any) => {
      mergeTransfer(transfer);
    };
    const onComplete = (transfer: any) => {
      mergeTransfer(transfer);
      setCompletedTransfers((prev) => prev + 1);
    };
    // --- END FILE TRANSFER STATE MANAGEMENT ---
    const onMetrics = (metrics: MetricsDataPoint) => {
      setMetricsData((prev) => [...prev.slice(-59), metrics]);
    };
    const onEncryption = (data: { active: boolean }) => {
      setEncryptionActive(data.active);
    };
    const onPeers = (peers: any[]) => {
      setPeers(peers);
    };
    const onChaos = (chaos: { udpPacketLoss: number }) => {
      setChaosState(chaos);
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
    socket.on("room:peers", onPeers);
    socket.on("chaos:update", onChaos);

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
      socket.off("room:peers", onPeers);
      socket.off("chaos:update", onChaos);
    };
  }, [user]);

  const sendMessage = useCallback((content: string) => {
    socketRef.current.emit("udp:send", { content });
  }, []);

  const startFileTransfer = useCallback((file: File) => {
    const fileId = Math.random().toString(36).substring(7);
    socketRef.current.emit("tcp:start", { filename: file.name, size: file.size, fileId });
    const reader = new FileReader();
    const CHUNK_SIZE = 64 * 1024; // 64KB chunks
    let chunkIndex = 0;
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      const uint8Array = new Uint8Array(arrayBuffer);
      for (let i = 0; i < uint8Array.length; i += CHUNK_SIZE) {
        const chunk = uint8Array.slice(i, Math.min(i + CHUNK_SIZE, uint8Array.length));
        const isLast = (i + CHUNK_SIZE) >= uint8Array.length;
        let binaryString = '';
        for (let j = 0; j < chunk.length; j++) {
          binaryString += String.fromCharCode(chunk[j]);
        }
        socketRef.current.emit("tcp:chunk", {
          fileId,
          chunkIndex,
          chunkData: binaryString,
          isLast
        });
        chunkIndex++;
      }
    };
    reader.readAsArrayBuffer(file);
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

  const setChaos = useCallback((udpPacketLoss: number) => {
    socketRef.current.emit("chaos:set", { udpPacketLoss });
    setChaosState({ udpPacketLoss });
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
    startFileTransfer,
    cancelTransfer,
    clearMessages,
    peers,
    chaos,
    setChaos,
  };
}
