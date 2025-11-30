import { useRef, useEffect, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardContent } from "./GlassCard";
import type { MetricsDataPoint } from "@shared/schema";
import { Activity } from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface MetricsChartProps {
  data: MetricsDataPoint[];
  maxDataPoints?: number;
}

export function MetricsChart({ data, maxDataPoints = 30 }: MetricsChartProps) {
  const chartRef = useRef<ChartJS<"line">>(null);

  const displayData = useMemo(() => {
    return data.slice(-maxDataPoints);
  }, [data, maxDataPoints]);

  const chartData = useMemo(() => {
    const labels = displayData.map((d) => {
      const date = new Date(d.timestamp);
      return date.toLocaleTimeString("en-US", {
        hour12: false,
        minute: "2-digit",
        second: "2-digit",
      });
    });

    return {
      labels,
      datasets: [
        {
          label: "UDP Latency (ms)",
          data: displayData.map((d) => d.udpLatencyMs),
          borderColor: "hsl(190, 100%, 50%)",
          backgroundColor: "hsla(190, 100%, 50%, 0.1)",
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: "hsl(190, 100%, 50%)",
          pointBorderColor: "hsl(190, 100%, 60%)",
          pointBorderWidth: 1,
          tension: 0.3,
          fill: true,
          yAxisID: "y",
        },
        {
          label: "TCP Throughput (Mbps)",
          data: displayData.map((d) => d.tcpThroughputMbps),
          borderColor: "hsl(340, 100%, 55%)",
          backgroundColor: "hsla(340, 100%, 55%, 0.1)",
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: "hsl(340, 100%, 55%)",
          pointBorderColor: "hsl(340, 100%, 65%)",
          pointBorderWidth: 1,
          tension: 0.3,
          fill: true,
          yAxisID: "y1",
        },
      ],
    };
  }, [displayData]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top" as const,
        align: "end" as const,
        labels: {
          color: "rgba(255, 255, 255, 0.8)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 11,
          },
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 12, 41, 0.95)",
        titleColor: "rgba(255, 255, 255, 0.9)",
        bodyColor: "rgba(255, 255, 255, 0.8)",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        titleFont: {
          family: "'Fira Code', 'JetBrains Mono', monospace",
          size: 12,
          weight: "bold" as const,
        },
        bodyFont: {
          family: "'Fira Code', 'JetBrains Mono', monospace",
          size: 11,
        },
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || "";
            const value = context.parsed.y;
            if (value === null) return `${label}: --`;
            if (label.includes("Latency")) {
              return `${label}: ${value.toFixed(2)} ms`;
            }
            return `${label}: ${value.toFixed(2)} Mbps`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
          drawBorder: false,
        },
        ticks: {
          color: "rgba(255, 255, 255, 0.5)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 10,
          },
          maxRotation: 0,
          maxTicksLimit: 8,
        },
      },
      y: {
        type: "linear" as const,
        display: true,
        position: "left" as const,
        title: {
          display: true,
          text: "Latency (ms)",
          color: "hsl(190, 100%, 50%)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 11,
            weight: "bold" as const,
          },
        },
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
          drawBorder: false,
        },
        ticks: {
          color: "hsl(190, 100%, 50%)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 10,
          },
        },
        min: 0,
      },
      y1: {
        type: "linear" as const,
        display: true,
        position: "right" as const,
        title: {
          display: true,
          text: "Throughput (Mbps)",
          color: "hsl(340, 100%, 55%)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 11,
            weight: "bold" as const,
          },
        },
        grid: {
          drawOnChartArea: false,
          drawBorder: false,
        },
        ticks: {
          color: "hsl(340, 100%, 55%)",
          font: {
            family: "'Fira Code', 'JetBrains Mono', monospace",
            size: 10,
          },
        },
        min: 0,
      },
    },
    animation: {
      duration: 300,
    },
  }), []);

  // Update chart when data changes
  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.update("none");
    }
  }, [displayData]);

  const currentLatency = displayData.length > 0 
    ? displayData[displayData.length - 1].udpLatencyMs 
    : null;
  const currentThroughput = displayData.length > 0 
    ? displayData[displayData.length - 1].tcpThroughputMbps 
    : null;

  return (
    <GlassCard className="flex flex-col h-full">
      <GlassCardHeader>
        <Activity className="w-5 h-5 text-neon-cyan" />
        <GlassCardTitle className="neon-text-cyan">Real-Time Metrics</GlassCardTitle>
      </GlassCardHeader>

      <GlassCardContent className="flex-1 flex flex-col min-h-0">
        {/* Current Metrics Display */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-4 bg-black/30 rounded-lg text-center">
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">
              UDP Latency
            </div>
            <div className="text-3xl font-bold font-mono neon-text-cyan" data-testid="text-current-latency">
              {currentLatency !== null ? `${currentLatency.toFixed(2)}` : "--"}
              <span className="text-lg ml-1">ms</span>
            </div>
          </div>
          <div className="p-4 bg-black/30 rounded-lg text-center">
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">
              TCP Throughput
            </div>
            <div className="text-3xl font-bold font-mono neon-text-red" data-testid="text-current-throughput">
              {currentThroughput !== null ? `${currentThroughput.toFixed(2)}` : "--"}
              <span className="text-lg ml-1">Mbps</span>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="flex-1 min-h-[300px] bg-black/20 rounded-lg p-4 grid-pattern">
          {displayData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground font-mono text-sm">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Waiting for data...</p>
                <p className="text-xs mt-1 opacity-60">Send messages or upload files to see metrics</p>
              </div>
            </div>
          ) : (
            <Line ref={chartRef} data={chartData} options={options} />
          )}
        </div>

        {/* Stats Summary */}
        {displayData.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mt-4 text-xs font-mono">
            <div className="text-center p-2 bg-black/20 rounded">
              <div className="text-muted-foreground/60">Avg Latency</div>
              <div className="text-neon-cyan" data-testid="text-avg-latency">
                {(displayData.reduce((sum, d) => sum + (d.udpLatencyMs || 0), 0) / displayData.filter(d => d.udpLatencyMs !== null).length || 0).toFixed(2)} ms
              </div>
            </div>
            <div className="text-center p-2 bg-black/20 rounded">
              <div className="text-muted-foreground/60">Max Latency</div>
              <div className="text-neon-cyan">
                {Math.max(...displayData.map(d => d.udpLatencyMs || 0)).toFixed(2)} ms
              </div>
            </div>
            <div className="text-center p-2 bg-black/20 rounded">
              <div className="text-muted-foreground/60">Avg Throughput</div>
              <div className="text-neon-red" data-testid="text-avg-throughput">
                {(displayData.reduce((sum, d) => sum + (d.tcpThroughputMbps || 0), 0) / displayData.filter(d => d.tcpThroughputMbps !== null).length || 0).toFixed(2)} Mbps
              </div>
            </div>
            <div className="text-center p-2 bg-black/20 rounded">
              <div className="text-muted-foreground/60">Max Throughput</div>
              <div className="text-neon-red">
                {Math.max(...displayData.map(d => d.tcpThroughputMbps || 0)).toFixed(2)} Mbps
              </div>
            </div>
          </div>
        )}
      </GlassCardContent>
    </GlassCard>
  );
}
