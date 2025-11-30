import { Wifi, WifiOff, Lock, Shield, Server, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
    <Card className="px-4 py-3 shadow-card">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Connection Status */}
        <div className="flex items-center gap-3">
          <Badge 
            variant="outline"
            className={cn(
              "px-3 py-1.5",
              isConnected 
                ? "border-status-green/30 bg-status-green/10 text-status-green" 
                : "border-destructive/30 bg-destructive/10 text-destructive"
            )}
          >
            {isConnected ? (
              <Wifi className="w-3.5 h-3.5 mr-1.5" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 mr-1.5" />
            )}
            <span data-testid="text-connection-status" className="text-xs font-medium">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </Badge>

          <Badge 
            variant="outline"
            className={cn(
              "px-3 py-1.5",
              encryptionActive
                ? "border-status-green/30 bg-status-green/10 text-status-green"
                : "border-muted bg-muted/30 text-muted-foreground"
            )}
          >
            <Lock className={cn("w-3.5 h-3.5 mr-1.5", encryptionActive && "pulse-indicator")} />
            <span data-testid="text-encryption-status" className="text-xs font-medium">
              {encryptionActive ? "AES-256-GCM" : "Encryption Off"}
            </span>
          </Badge>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Server className="w-4 h-4 text-udp" />
            <span className="text-muted-foreground">UDP Messages:</span>
            <span className="font-semibold text-udp" data-testid="text-messages-count">{messagesCount}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Cpu className="w-4 h-4 text-tcp" />
            <span className="text-muted-foreground">TCP Transfers:</span>
            <span className="font-semibold text-tcp" data-testid="text-transfers-count">{transfersCount}</span>
          </div>
        </div>

        {/* Version Badge */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Shield className="w-4 h-4" />
          <span>P2P Simulator v1.0</span>
        </div>
      </div>
    </Card>
  );
}
