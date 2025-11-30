import { TerminalChat } from "@/components/TerminalChat";
import { FileTransfer } from "@/components/FileTransfer";
import { MetricsChart } from "@/components/MetricsChart";
import { StatusBar } from "@/components/StatusBar";
import { useSocket } from "@/hooks/useSocket";
import { Network, Shield, Users, Download, Zap } from "lucide-react";
import { useEffect, useState } from "react";

export default function Dashboard({ user }: { user: { username: string; roomId: string } }) {
  const {
    isConnected,
    messages,
    currentTransfer,
    metricsData,
    encryptionActive,
    completedTransfers,
    sendMessage,
    startFileTransfer,
    cancelTransfer,
    clearMessages,
    peers,
    chaos,
    setChaos,
  } = useSocket(user);

  // Download handler for completed file transfer
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  useEffect(() => {
    if (
      currentTransfer &&
      currentTransfer.status === "completed" &&
      currentTransfer.chunks &&
      currentTransfer.chunks.length > 0
    ) {
      // Reconstruct file from chunks (simulate binary data)
      // In real app, you'd use ArrayBuffer or Uint8Array
      const binaryString = currentTransfer.chunks
        .map(chunk => chunk.transferred ? String.fromCharCode(chunk.index) : "")
        .join("");
      const blob = new Blob([binaryString], { type: "application/octet-stream" });
      setDownloadUrl(URL.createObjectURL(blob));
    } else {
      setDownloadUrl(null);
    }
  }, [currentTransfer]);

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
              <Network className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl lg:text-2xl font-semibold text-foreground tracking-tight">
                P2P Network Simulator
              </h1>
              <p className="text-sm text-muted-foreground">
                Secure Dual-Protocol Communication Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>AES-256-GCM Encrypted</span>
          </div>
        </header>

        {/* Status Bar */}
        <StatusBar
          isConnected={isConnected}
          encryptionActive={encryptionActive}
          messagesCount={messages.length}
          transfersCount={completedTransfers}
        />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar - Peers & Chaos */}
          <aside className="lg:col-span-2 bg-white rounded-lg shadow p-4 flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2 text-gray-700 font-semibold">
                <Users className="w-5 h-5" />
                Peers
              </div>
              <ul className="space-y-1">
                {peers && peers.length > 0 ? peers.map(peer => (
                  <li key={peer.id} className="text-sm text-gray-600 truncate">{peer.username}</li>
                )) : <li className="text-xs text-gray-400">No peers</li>}
              </ul>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2 text-gray-700 font-semibold">
                <Zap className="w-5 h-5 text-yellow-500" />
                Network Chaos
              </div>
              <label className="block text-xs text-gray-500 mb-1">UDP Packet Loss: {chaos.udpPacketLoss}%</label>
              <input
                type="range"
                min={0}
                max={50}
                value={chaos.udpPacketLoss}
                onChange={e => setChaos(Number(e.target.value))}
                className="w-full accent-yellow-500"
              />
            </div>
          </aside>

          {/* Left Column - Terminal & File Transfer */}
          <div className="lg:col-span-5 space-y-6">
            {/* UDP Terminal Chat */}
            <TerminalChat
              messages={messages}
              onSendMessage={sendMessage}
              onStartFileTransfer={startFileTransfer}
              onClear={clearMessages}
              isConnected={isConnected}
            />

            {/* TCP File Transfer */}
            <FileTransfer
              transfer={currentTransfer}
              onCancelTransfer={cancelTransfer}
              isConnected={isConnected}
            />
            {/* Download button for completed file transfer */}
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={currentTransfer?.filename || "file.bin"}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold shadow mt-2"
              >
                <Download className="w-4 h-4" /> Download Received File
              </a>
            )}
          </div>

          {/* Right Column - Metrics Chart */}
          <div className="lg:col-span-5 lg:col-start-8">
            <MetricsChart data={metricsData} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-muted-foreground py-4 border-t">
          <p>
            Built with Node.js, Socket.IO, and AES-256-GCM Encryption
          </p>
          <p className="mt-1">
            UDP Simulation for Chat | TCP Simulation for File Transfers
          </p>
        </footer>
      </div>
    </div>
  );
}
