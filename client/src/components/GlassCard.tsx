import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: "green" | "cyan" | "red" | "none";
}

export function GlassCard({ children, className, glow = "none" }: GlassCardProps) {
  const glowStyles = {
    green: "neon-glow-green",
    cyan: "neon-glow-cyan",
    red: "neon-glow-red",
    none: "",
  };

  return (
    <div
      className={cn(
        "glass-strong rounded-lg p-6 shadow-glass",
        glowStyles[glow],
        className
      )}
    >
      {children}
    </div>
  );
}

export function GlassCardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 mb-4", className)}>
      {children}
    </div>
  );
}

export function GlassCardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={cn("text-lg font-bold uppercase tracking-wider neon-text-green font-mono", className)}>
      {children}
    </h3>
  );
}

export function GlassCardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("", className)}>
      {children}
    </div>
  );
}
