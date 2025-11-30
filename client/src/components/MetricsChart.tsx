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
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { MetricsDataPoint } from "@shared/schema";
import { Activity, TrendingUp, Clock } from "lucide-react";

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
          borderColor: "#f97316",
          backgroundColor: "rgba(249, 115, 22, 0.1)",
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: "#f97316",
          pointBorderColor: "#fff",
          pointBorderWidth: 1,
          tension: 0.3,
          fill: true,
          yAxisID: "y",
        },
        {
          label: "TCP Throughput (Mbps)",
          data: displayData.map((d) => d.tcpThroughputMbps),
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: "#2563eb",
          pointBorderColor: "#fff",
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
          color: "#64748b",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 12,
          },
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#1e293b",
        bodyColor: "#475569",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        cornerRadius: 6,
        padding: 12,
        titleFont: {
          family: "system-ui, -apple-system, sans-serif",
          size: 13,
          weight: "bold" as const,
        },
        bodyFont: {
          family: "system-ui, -apple-system, sans-serif",
          size: 12,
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
          color: "#f1f5f9",
          drawBorder: false,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 11,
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
          color: "#f97316",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 12,
            weight: "bold" as const,
          },
        },
        grid: {
          color: "#f1f5f9",
          drawBorder: false,
        },
        ticks: {
          color: "#f97316",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 11,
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
          color: "#2563eb",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 12,
            weight: "bold" as const,
          },
        },
        grid: {
          drawOnChartArea: false,
          drawBorder: false,
        },
        ticks: {
          color: "#2563eb",
          font: {
            family: "system-ui, -apple-system, sans-serif",
            size: 11,
          },
        },
        min: 0,
      },
    },
    animation: {
      duration: 300,
    },
  }), []);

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
    <Card className="flex flex-col h-full shadow-card">
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Activity className="w-5 h-5 text-primary" />
        <CardTitle className="text-lg font-semibold">Real-Time Network Metrics</CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col min-h-0 space-y-4">
        {/* Current Metrics Display */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-orange-50 dark:bg-orange-950/30 rounded-lg border border-orange-100 dark:border-orange-900/50">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span className="text-xs font-medium text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                UDP Latency
              </span>
            </div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400" data-testid="text-current-latency">
              {currentLatency !== null ? `${currentLatency.toFixed(2)}` : "--"}
              <span className="text-base font-medium ml-1">ms</span>
            </div>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-100 dark:border-blue-900/50">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                TCP Throughput
              </span>
            </div>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-current-throughput">
              {currentThroughput !== null ? `${currentThroughput.toFixed(2)}` : "--"}
              <span className="text-base font-medium ml-1">Mbps</span>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="flex-1 min-h-[300px] bg-white dark:bg-card rounded-lg border p-4">
          {displayData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">Waiting for data...</p>
                <p className="text-sm mt-1 opacity-60">Send messages or upload files to see metrics</p>
              </div>
            </div>
          ) : (
            <Line ref={chartRef} data={chartData} options={options} />
          )}
        </div>

        {/* Stats Summary */}
        {displayData.length > 0 && (
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground font-medium">Avg Latency</div>
              <div className="text-sm font-semibold text-orange-600 dark:text-orange-400" data-testid="text-avg-latency">
                {(displayData.reduce((sum, d) => sum + (d.udpLatencyMs || 0), 0) / displayData.filter(d => d.udpLatencyMs !== null).length || 0).toFixed(2)} ms
              </div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground font-medium">Max Latency</div>
              <div className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                {Math.max(...displayData.map(d => d.udpLatencyMs || 0)).toFixed(2)} ms
              </div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground font-medium">Avg Throughput</div>
              <div className="text-sm font-semibold text-blue-600 dark:text-blue-400" data-testid="text-avg-throughput">
                {(displayData.reduce((sum, d) => sum + (d.tcpThroughputMbps || 0), 0) / displayData.filter(d => d.tcpThroughputMbps !== null).length || 0).toFixed(2)} Mbps
              </div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-xs text-muted-foreground font-medium">Max Throughput</div>
              <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {Math.max(...displayData.map(d => d.tcpThroughputMbps || 0)).toFixed(2)} Mbps
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
