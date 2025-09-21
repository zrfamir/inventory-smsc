
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Database, Clock } from "lucide-react";

interface PerformanceMetrics {
  renderCount: number;
  lastRenderTime: number;
  averageRenderTime: number;
  memoryUsage?: number;
}

export const PerformanceMonitor = ({ enabled = false }: { enabled?: boolean }) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderCount: 0,
    lastRenderTime: 0,
    averageRenderTime: 0
  });

  useEffect(() => {
    if (!enabled) return;

    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      setMetrics(prev => ({
        renderCount: prev.renderCount + 1,
        lastRenderTime: renderTime,
        averageRenderTime: (prev.averageRenderTime * prev.renderCount + renderTime) / (prev.renderCount + 1),
        memoryUsage: (performance as any).memory?.usedJSHeapSize
      }));
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <Card className="mb-4 bg-muted/30 border-dashed">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Performance Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline" className="gap-1">
            <Database className="h-3 w-3" />
            Renders: {metrics.renderCount}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Last: {metrics.lastRenderTime.toFixed(2)}ms
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Avg: {metrics.averageRenderTime.toFixed(2)}ms
          </Badge>
          {metrics.memoryUsage && (
            <Badge variant="outline" className="gap-1">
              Memory: {(metrics.memoryUsage / 1024 / 1024).toFixed(1)}MB
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
