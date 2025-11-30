import { useEffect, useRef, useState } from "react";
import { Send, Lock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from "./GlassCard";
import type { ChatMessage } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TerminalChatProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  onClear: () => void;
  isConnected: boolean;
}

export function TerminalChat({ messages, onSendMessage, onClear, isConnected }: TerminalChatProps) {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <GlassCard className="flex flex-col h-[400px] lg:h-[450px]">
      <GlassCardHeader className="flex-shrink-0">
        <div className="w-3 h-3 rounded-full bg-terminal-green animate-pulse" />
        <GlassCardTitle>UDP Terminal</GlassCardTitle>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono",
            isConnected ? "bg-terminal-green/20 text-terminal-green" : "bg-destructive/20 text-destructive"
          )}>
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-terminal-green animate-pulse" : "bg-destructive"
            )} />
            {isConnected ? "ONLINE" : "OFFLINE"}
          </div>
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
      </GlassCardHeader>

      <GlassCardContent className="flex-1 flex flex-col min-h-0">
        {/* Terminal Display */}
        <div className="flex-1 bg-black/40 rounded-md p-4 overflow-y-auto terminal-scrollbar scanline relative">
          <div className="font-mono text-sm space-y-2">
            {messages.length === 0 ? (
              <div className="text-muted-foreground/50 italic">
                <span className="text-terminal-green">$</span> Waiting for UDP packets...
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="fade-in-up" data-testid={`message-${msg.id}`}>
                  <div className="flex items-start gap-2">
                    <span className="text-muted-foreground/60 flex-shrink-0">
                      [{formatTime(msg.timestamp)}]
                    </span>
                    <span className={cn(
                      "flex-shrink-0",
                      msg.sender === "local" ? "text-neon-cyan" : "text-terminal-green"
                    )}>
                      {msg.sender === "local" ? "TX" : "RX"}:
                    </span>
                    <span className="neon-text-green break-all">{msg.content}</span>
                    {msg.encrypted && (
                      <Lock className="w-3 h-3 text-neon-green flex-shrink-0 mt-0.5" />
                    )}
                  </div>
                  {msg.latencyMs !== undefined && (
                    <div className="ml-[88px] text-xs text-neon-cyan/70">
                      Latency: {msg.latencyMs.toFixed(2)}ms
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="flex gap-2 mt-4">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-green font-mono">
              $
            </span>
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter message..."
              className="pl-7 font-mono bg-black/40 border-terminal-green/30 focus:border-terminal-green text-terminal-green placeholder:text-terminal-green/30"
              disabled={!isConnected}
              data-testid="input-chat-message"
            />
          </div>
          <Button
            type="submit"
            disabled={!isConnected || !inputValue.trim()}
            className="bg-terminal-green/20 border border-terminal-green/50 text-terminal-green hover:bg-terminal-green/30"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4 mr-2" />
            Send
          </Button>
        </form>
      </GlassCardContent>
    </GlassCard>
  );
}
