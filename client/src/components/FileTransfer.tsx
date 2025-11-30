import { useState, useRef } from "react";
import { Upload, FileText, Lock, X, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from "./GlassCard";
import type { FileTransfer as FileTransferType } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FileTransferProps {
  transfer: FileTransferType | null;
  onStartTransfer: (filename: string, size: number) => void;
  onCancelTransfer: () => void;
  isConnected: boolean;
}

export function FileTransfer({ transfer, onStartTransfer, onCancelTransfer, isConnected }: FileTransferProps) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (!transfer || transfer.status === "completed" || transfer.status === "error") {
      onStartTransfer(file.name, file.size);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getProgress = () => {
    if (!transfer) return 0;
    return (transfer.transferredBytes / transfer.totalSize) * 100;
  };

  const getStatusIcon = () => {
    if (!transfer) return null;
    switch (transfer.status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-terminal-green" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case "transferring":
        return <Lock className="w-5 h-5 text-neon-green pulse-glow" />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    if (!transfer) return "";
    switch (transfer.status) {
      case "pending":
        return "Preparing...";
      case "transferring":
        return "Encrypting & Transferring";
      case "completed":
        return "Transfer Complete";
      case "error":
        return "Transfer Failed";
    }
  };

  return (
    <GlassCard className="flex flex-col">
      <GlassCardHeader>
        <div className="w-3 h-3 rounded-full bg-neon-red animate-pulse" />
        <GlassCardTitle className="neon-text-red">TCP File Transfer</GlassCardTitle>
        <div className="flex-1" />
        {transfer?.encrypted && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono bg-neon-green/20 text-neon-green">
            <Lock className="w-3 h-3" />
            AES-256-GCM
          </div>
        )}
      </GlassCardHeader>

      <GlassCardContent>
        {/* Drop Zone */}
        <div
          className={cn(
            "relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 mb-4",
            dragActive
              ? "border-neon-red bg-neon-red/10"
              : "border-muted-foreground/30 hover:border-neon-red/50",
            (!isConnected || (transfer?.status === "transferring")) && "opacity-50 pointer-events-none"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleChange}
            disabled={!isConnected || transfer?.status === "transferring"}
            data-testid="input-file-upload"
          />
          <div className="text-center">
            <Upload className={cn(
              "w-10 h-10 mx-auto mb-3 transition-colors",
              dragActive ? "text-neon-red" : "text-muted-foreground/50"
            )} />
            <p className="text-sm font-mono text-muted-foreground">
              Drop file here or{" "}
              <span className="text-neon-red cursor-pointer">browse</span>
            </p>
            <p className="text-xs text-muted-foreground/50 mt-1">
              Simulated encrypted TCP transfer
            </p>
          </div>
        </div>

        {/* Transfer Progress */}
        {transfer && (
          <div className="space-y-3 p-4 bg-black/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <FileText className="w-5 h-5 text-neon-red flex-shrink-0" />
                <span className="font-mono text-sm text-foreground truncate" data-testid="text-filename">
                  {transfer.filename}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {getStatusIcon()}
                {transfer.status === "transferring" && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={onCancelTransfer}
                    className="text-destructive hover:text-destructive"
                    data-testid="button-cancel-transfer"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="relative h-3 bg-black/40 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-all duration-300 shimmer",
                    transfer.status === "completed"
                      ? "bg-gradient-to-r from-terminal-green to-neon-cyan"
                      : transfer.status === "error"
                      ? "bg-destructive"
                      : "bg-gradient-to-r from-neon-red via-neon-purple to-neon-red"
                  )}
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono text-muted-foreground">
                <span data-testid="text-transfer-status">{getStatusText()}</span>
                <span data-testid="text-transfer-progress">{getProgress().toFixed(1)}%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="text-center p-2 bg-black/20 rounded">
                <div className="text-muted-foreground/60">Size</div>
                <div className="text-foreground" data-testid="text-file-size">{formatSize(transfer.totalSize)}</div>
              </div>
              <div className="text-center p-2 bg-black/20 rounded">
                <div className="text-muted-foreground/60">Transferred</div>
                <div className="text-neon-cyan" data-testid="text-transferred">{formatSize(transfer.transferredBytes)}</div>
              </div>
              <div className="text-center p-2 bg-black/20 rounded">
                <div className="text-muted-foreground/60">Throughput</div>
                <div className="text-neon-red" data-testid="text-throughput">{transfer.throughputMbps.toFixed(2)} Mbps</div>
              </div>
            </div>

            {/* Chunk Visualization */}
            {transfer.chunks.length > 0 && (
              <div className="flex gap-0.5 flex-wrap mt-2">
                {transfer.chunks.slice(0, 50).map((chunk, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-2 h-2 rounded-sm transition-all duration-200",
                      chunk.transferred
                        ? "bg-neon-green"
                        : "bg-muted-foreground/20"
                    )}
                    title={`Chunk ${i + 1}: ${chunk.transferred ? "Transferred" : "Pending"}`}
                  />
                ))}
                {transfer.chunks.length > 50 && (
                  <span className="text-xs text-muted-foreground ml-1">
                    +{transfer.chunks.length - 50} more
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </GlassCardContent>
    </GlassCard>
  );
}
