import { useEffect, useRef, useState } from "react";
import { Send, Lock, Trash2, MessageSquare, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ChatMessage } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TerminalChatProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  onStartFileTransfer: (file: File) => void;
  onClear: () => void;
  isConnected: boolean;
}

export function TerminalChat({ messages, onSendMessage, onStartFileTransfer, onClear, isConnected }: TerminalChatProps) {
  const [inputValue, setInputValue] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue("");
    }
  };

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
      onStartFileTransfer(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onStartFileTransfer(e.target.files[0]);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <Card className="flex flex-col h-[400px] lg:h-[450px] shadow-card">
      <CardHeader className="flex flex-row items-center gap-2 pb-3 border-b">
        <MessageSquare className="w-5 h-5 text-udp" />
        <CardTitle className="text-lg font-semibold flex-1">UDP Chat</CardTitle>
        <div className="flex items-center gap-2">
          <Badge
            variant={isConnected ? "default" : "destructive"}
            className={cn(
              "text-xs font-medium",
              isConnected
                ? "bg-status-green text-white"
                : "bg-destructive text-white"
            )}
          >
            <span className={cn(
              "w-1.5 h-1.5 rounded-full mr-1.5",
              isConnected ? "bg-white pulse-indicator" : "bg-white"
            )} />
            {isConnected ? "Online" : "Offline"}
          </Badge>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClear}
            className="text-muted-foreground hover:text-destructive"
            data-testid="button-clear-terminal"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col min-h-0 p-0">
        {/* Messages Display */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No messages yet</p>
                <p className="text-xs mt-1 opacity-60">Send a message to test UDP communication</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "fade-in-up p-3 rounded-lg",
                  msg.sender === "local"
                    ? "bg-primary/5 border border-primary/10 ml-4"
                    : "bg-muted/50 border border-muted mr-4"
                )}
                data-testid={`message-${msg.id}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs px-1.5 py-0",
                        msg.sender === "local"
                          ? "border-primary/30 text-primary"
                          : "border-udp/30 text-udp"
                      )}
                    >
                      {msg.sender === "local" ? "Sent" : "Received"}
                    </Badge>
                    {msg.encrypted && (
                      <Lock className="w-3 h-3 text-status-green" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-foreground break-all">{msg.content}</p>
                {msg.latencyMs !== undefined && (
                  <div className="mt-1 text-xs text-udp font-medium">
                    Latency: {msg.latencyMs.toFixed(2)}ms
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area with Drag-Drop Support */}
        <form onSubmit={handleSubmit} className="flex gap-2 p-4 border-t bg-muted/30"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            disabled={!isConnected}
            data-testid="input-file-unified"
          />
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={dragActive ? "Drop file to send via TCP..." : "Type message (UDP) or drag file (TCP)..."}
            className={cn(
              "flex-1 transition-colors",
              dragActive && "bg-tcp/10 border-tcp"
            )}
            disabled={!isConnected}
            data-testid="input-chat-message"
          />
          <Button
            type="submit"
            disabled={!isConnected || !inputValue.trim()}
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4 mr-2" />
            Send
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={!isConnected}
            title="Click to select file for TCP transfer"
          >
            <Upload className="w-4 h-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
