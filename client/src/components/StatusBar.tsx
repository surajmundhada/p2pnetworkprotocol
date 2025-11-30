import { Wifi, WifiOff, Lock, Shield, Server, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBarProps {
  isConnected: boolean;
  encryptionActive: boolean;
  messagesCount: number;
  transfersCount: number;
}

export function StatusBar({ 
  isConnected, 
  encryptionActive, 
  messagesCount, 
  transfersCount 
}: StatusBarProps) {
  return (
    <div className="glass rounded-lg px-4 py-2 flex items-center justify-between gap-4 text-xs font-mono">
      {/* Connection Status */}
      <div className="flex items-center gap-4">
        <div className={cn(
          "flex items-center gap-1.5 px-2 py-1 rounded",
          isConnected 
            ? "bg-terminal-green/20 text-terminal-green" 
            : "bg-destructive/20 text-destructive"
        )}>
          {isConnected ? (
            <Wifi className="w-3.5 h-3.5" />
          ) : (
            <WifiOff className="w-3.5 h-3.5" />
          )}
          <span data-testid="text-connection-status">
            {isConnected ? "CONNECTED" : "DISCONNECTED"}
          </span>
        </div>

        <div className={cn(
          "flex items-center gap-1.5 px-2 py-1 rounded",
          encryptionActive
            ? "bg-neon-green/20 text-neon-green"
            : "bg-muted text-muted-foreground"
        )}>
          <Lock className={cn("w-3.5 h-3.5", encryptionActive && "pulse-glow")} />
          <span data-testid="text-encryption-status">
            {encryptionActive ? "AES-256-GCM" : "ENCRYPTION OFF"}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-neon-cyan" />
          <span>UDP:</span>
          <span className="text-neon-cyan" data-testid="text-messages-count">{messagesCount}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-neon-red" />
          <span>TCP:</span>
          <span className="text-neon-red" data-testid="text-transfers-count">{transfersCount}</span>
        </div>
      </div>

      {/* Security Badge */}
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Shield className="w-3.5 h-3.5 text-neon-purple" />
        <span>P2P Simulator v1.0</span>
      </div>
    </div>
  );
}
