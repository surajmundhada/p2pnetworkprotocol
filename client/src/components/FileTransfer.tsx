import { useState, useRef } from "react";
import { Upload, FileText, Lock, X, CheckCircle, AlertCircle, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
        return <CheckCircle className="w-5 h-5 text-status-green" />;
      case "error":
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case "transferring":
        return <Lock className="w-5 h-5 text-primary pulse-indicator" />;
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

  const getStatusColor = () => {
    if (!transfer) return "bg-muted";
    switch (transfer.status) {
      case "completed":
        return "bg-status-green";
      case "error":
        return "bg-destructive";
      case "transferring":
        return "bg-tcp progress-stripe";
      default:
        return "bg-muted-foreground";
    }
  };

  return (
    <Card className="flex flex-col shadow-card">
      <CardHeader className="flex flex-row items-center gap-2 pb-3 border-b">
        <HardDrive className="w-5 h-5 text-tcp" />
        <CardTitle className="text-lg font-semibold flex-1">TCP File Transfer</CardTitle>
        {transfer?.encrypted && (
          <Badge variant="outline" className="text-xs border-status-green/30 text-status-green">
            <Lock className="w-3 h-3 mr-1" />
            AES-256-GCM
          </Badge>
        )}
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Drop Zone */}
        <div
          className={cn(
            "relative border-2 border-dashed rounded-lg p-6 transition-all duration-200",
            dragActive
              ? "border-tcp bg-tcp/5"
              : "border-border hover:border-tcp/50 hover:bg-muted/30",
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
              dragActive ? "text-tcp" : "text-muted-foreground/50"
            )} />
            <p className="text-sm text-foreground font-medium">
              Drop file here or{" "}
              <span className="text-primary cursor-pointer">browse</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Simulated encrypted TCP transfer
            </p>
          </div>
        </div>

        {/* Transfer Progress */}
        {transfer && (
          <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-tcp/10">
                  <FileText className="w-5 h-5 text-tcp" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-medium text-foreground truncate block" data-testid="text-filename">
                    {transfer.filename}
                  </span>
                  <span className="text-xs text-muted-foreground" data-testid="text-transfer-status">
                    {getStatusText()}
                  </span>
                </div>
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

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    getStatusColor()
                  )}
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{formatSize(transfer.transferredBytes)} / {formatSize(transfer.totalSize)}</span>
                <span data-testid="text-transfer-progress">{getProgress().toFixed(1)}%</span>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-background rounded-lg border">
                <div className="text-xs text-muted-foreground font-medium">Total Size</div>
                <div className="text-sm font-semibold text-foreground" data-testid="text-file-size">
                  {formatSize(transfer.totalSize)}
                </div>
              </div>
              <div className="text-center p-3 bg-background rounded-lg border">
                <div className="text-xs text-muted-foreground font-medium">Transferred</div>
                <div className="text-sm font-semibold text-tcp" data-testid="text-transferred">
                  {formatSize(transfer.transferredBytes)}
                </div>
              </div>
              <div className="text-center p-3 bg-background rounded-lg border">
                <div className="text-xs text-muted-foreground font-medium">Throughput</div>
                <div className="text-sm font-semibold text-tcp" data-testid="text-throughput">
                  {transfer.throughputMbps.toFixed(2)} Mbps
                </div>
              </div>
            </div>

            {/* Chunk Visualization */}
            {transfer.chunks.length > 0 && (
              <div className="pt-2 border-t">
                <div className="text-xs text-muted-foreground mb-2">Transfer Chunks</div>
                <div className="flex gap-0.5 flex-wrap">
                  {transfer.chunks.slice(0, 50).map((chunk, i) => (
                    <div
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-sm transition-all duration-200",
                        chunk.transferred
                          ? "bg-status-green"
                          : "bg-muted"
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
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
