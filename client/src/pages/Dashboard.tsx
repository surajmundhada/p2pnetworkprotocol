import { TerminalChat } from "@/components/TerminalChat";
import { FileTransfer } from "@/components/FileTransfer";
import { MetricsChart } from "@/components/MetricsChart";
import { StatusBar } from "@/components/StatusBar";
import { useSocket } from "@/hooks/useSocket";
import { Network, Shield } from "lucide-react";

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
