import { TerminalChat } from "@/components/TerminalChat";
import { FileTransfer } from "@/components/FileTransfer";
import { MetricsChart } from "@/components/MetricsChart";
import { StatusBar } from "@/components/StatusBar";
import { useSocket } from "@/hooks/useSocket";
import { Network, Zap } from "lucide-react";

export default function Dashboard() {
  const {
    isConnected,
    messages,
    currentTransfer,
    metricsData,
    encryptionActive,
    completedTransfers,
    sendMessage,
    startTransfer,
    cancelTransfer,
    clearMessages,
  } = useSocket();

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Network className="w-10 h-10 text-neon-green" />
              <Zap className="w-4 h-4 text-neon-cyan absolute -bottom-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold font-mono uppercase tracking-wider neon-text-green">
                P2P Network Simulator
              </h1>
              <p className="text-sm text-muted-foreground font-mono">
                Secure Dual-Protocol Communication Dashboard
              </p>
            </div>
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
          {/* Left Column - Terminal & File Transfer */}
          <div className="lg:col-span-5 space-y-6">
            {/* UDP Terminal Chat */}
            <TerminalChat
              messages={messages}
              onSendMessage={sendMessage}
              onClear={clearMessages}
              isConnected={isConnected}
            />

            {/* TCP File Transfer */}
            <FileTransfer
              transfer={currentTransfer}
              onStartTransfer={startTransfer}
              onCancelTransfer={cancelTransfer}
              isConnected={isConnected}
            />
          </div>

          {/* Right Column - Metrics Chart */}
          <div className="lg:col-span-7">
            <MetricsChart data={metricsData} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs font-mono text-muted-foreground/50 py-4">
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
