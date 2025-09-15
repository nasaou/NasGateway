import { useState, useEffect, useRef } from "react";
import {
  Activity,
  Download,
  Trash2,
  Wifi,
  WifiOff,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useGatewayStore, type LogEntry } from "@/store/useGatewayStore";

export default function Logs() {
  const { logs, clearLogs, wsConnected } = useGatewayStore();
  const [filter, setFilter] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [autoScroll, setAutoScroll] = useState(true);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const logLevels = ["all", "INFO", "WARNING", "ERROR", "SUCCESS"];

  const filteredLogs = logs.filter((log) => {
    const matchesFilter =
      log.message.toLowerCase().includes(filter.toLowerCase()) ||
      log.endpoint?.toLowerCase().includes(filter.toLowerCase());
    const matchesLevel = selectedLevel === "all" || log.level === selectedLevel;
    return matchesFilter && matchesLevel;
  });

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, autoScroll]);

  const handleExportLogs = () => {
    const logData = filteredLogs.map((log) => ({
      timestamp: log.timestamp,
      level: log.level,
      message: log.message,
      endpoint: log.endpoint,
      method: log.method,
      status_code: log.status_code,
    }));

    const blob = new Blob([JSON.stringify(logData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gateway-logs-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLogLevelBadgeVariant = (level: string) => {
    switch (level) {
      case "ERROR":
        return "destructive";
      case "WARNING":
        return "secondary";
      case "SUCCESS":
        return "default";
      case "INFO":
      default:
        return "outline";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Live Logs
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Real-time monitoring of gateway activity and events
          </p>
        </div>
        <div className="flex items-center gap-2 animate-slide-in">
          <span className="text-sm text-muted-foreground">
            {filteredLogs.length} logs
          </span>
        </div>
      </div>

      {/* Controls */}
      <Card className="dashboard-panel animate-item">
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Filter logs by message or endpoint..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                // Use background and border colors that switch with the theme
                className="bg-background/50 border-input-border"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {logLevels.map((level) => (
                <Badge
                  key={level}
                  variant={selectedLevel === level ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setSelectedLevel(level)}
                >
                  {level === "all" ? "All" : level}
                  {level !== "all" && (
                    <span className="ml-1">
                      ({logs.filter((l) => l.level === level).length})
                    </span>
                  )}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoScroll(!autoScroll)}
              >
                <Circle
                  className={`h-3 w-3 mr-2 ${
                    autoScroll ? "fill-success text-success" : ""
                  }`}
                />
                Auto-scroll
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportLogs}
                disabled={filteredLogs.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={clearLogs}
                disabled={logs.length === 0}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Display */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Gateway Logs
          </CardTitle>
          <CardDescription>
            Real-time log stream from your API gateway
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Use background color that switches with theme */}
          <div className="bg-muted rounded-lg p-4 min-h-[400px] max-h-[600px] overflow-y-auto font-mono text-sm">
            {filteredLogs.length > 0 ? (
              <div className="space-y-2">
                {filteredLogs.map((log, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-2 rounded border-l-2 bg-accent/50"
                    style={{
                      borderLeftColor:
                        log.level === "ERROR"
                          ? "hsl(var(--log-error))"
                          : log.level === "WARNING"
                          ? "hsl(var(--log-warning))"
                          : log.level === "SUCCESS"
                          ? "hsl(var(--log-success))"
                          : "hsl(var(--log-info))",
                    }}
                  >
                    <span className="text-muted-foreground text-xs w-20 flex-shrink-0">
                      {formatTimestamp(log.timestamp)}
                    </span>
                    <Badge
                      variant={getLogLevelBadgeVariant(log.level)}
                      className="text-xs w-16 justify-center"
                    >
                      {log.level}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      {/* Use foreground color that switches with theme */}
                      <p className="text-foreground break-words">
                        {log.message}
                      </p>
                      {(log.endpoint || log.method || log.status_code) && (
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                          {log.method && <span>[{log.method}]</span>}
                          {log.endpoint && <span>{log.endpoint}</span>}
                          {log.status_code && (
                            <span
                              className={
                                log.status_code >= 400
                                  ? "text-log-error"
                                  : log.status_code >= 300
                                  ? "text-log-warning"
                                  : "text-log-success"
                              }
                            >
                              {log.status_code}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Activity className="h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No logs to display</h3>
                <p className="text-sm text-center">
                  {filter || selectedLevel !== "all"
                    ? "No logs match your current filter criteria"
                    : wsConnected
                    ? "Waiting for log events from the gateway..."
                    : "Connect to WebSocket to see real-time logs"}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
