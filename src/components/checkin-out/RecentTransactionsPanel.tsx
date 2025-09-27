import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Package,
  Users
} from "lucide-react";
import { inventoryLogService } from "@/services/inventoryLogService";
import { inventoryDataService } from "@/services/inventoryDataService";

interface QuickStat {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down';
  color: string;
}

export const RecentTransactionsPanel = () => {
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [quickStats, setQuickStats] = useState<QuickStat[]>([]);

  useEffect(() => {
    const loadData = async () => {
      // Load recent transactions
      const logs = inventoryLogService.getAllLogs()
        .filter(log => log.action === 'check-in' || log.action === 'check-out')
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 8);
      
      setRecentLogs(logs);

      // Calculate quick stats
      const inventory = await inventoryDataService.getAllItems();
      const today = new Date().toDateString();
      const todayLogs = logs.filter(log => new Date(log.timestamp).toDateString() === today);
      
      const todayCheckIns = todayLogs.filter(log => log.action === 'check-in').length;
      const todayCheckOuts = todayLogs.filter(log => log.action === 'check-out').length;
      const totalItems = inventory.length;
      const availableItems = inventory.filter(item => item.quantity > 0).length;

      setQuickStats([
        {
          label: "Today's Check-ins",
          value: todayCheckIns.toString(),
          icon: TrendingUp,
          color: "text-success"
        },
        {
          label: "Today's Check-outs", 
          value: todayCheckOuts.toString(),
          icon: TrendingDown,
          color: "text-destructive"
        },
        {
          label: "Available Items",
          value: availableItems.toString(),
          icon: Package,
          color: "text-primary"
        },
        {
          label: "Total Items",
          value: totalItems.toString(),
          icon: Activity,
          color: "text-muted-foreground"
        }
      ]);
    };

    loadData();
    
    // Subscribe to inventory changes
    const unsubscribe = inventoryLogService.subscribe(() => {
      loadData();
    });

    return () => unsubscribe();
  }, []);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getActionBadge = (action: string) => {
    if (action === 'check-in') {
      return <Badge variant="secondary" className="bg-success/10 text-success border-success/20">Check In</Badge>;
    }
    if (action === 'check-out') {
      return <Badge variant="secondary" className="bg-destructive/10 text-destructive border-destructive/20">Check Out</Badge>;
    }
    return <Badge variant="outline">{action}</Badge>;
  };

  return (
    <div className="space-y-lg">
      {/* Quick Stats */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <Activity className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Quick Stats</h3>
          </div>
          <div className="grid grid-cols-2 gap-sm">
            {quickStats.map((stat, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center gap-2">
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  <span className="text-caption text-muted-foreground">{stat.label}</span>
                </div>
                <div className={`heading-secondary ${stat.color}`}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Recent Transactions */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Recent Activity</h3>
          </div>
          
          <ScrollArea className="h-[400px]">
            <div className="space-y-sm">
              {recentLogs.length === 0 ? (
                <div className="text-center py-xl text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-sm opacity-50" />
                  <p className="text-body">No recent transactions</p>
                  <p className="text-caption">Check-ins and check-outs will appear here</p>
                </div>
              ) : (
                recentLogs.map((log, index) => (
                  <div key={index} className="group p-sm rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between gap-sm">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {getActionBadge(log.action)}
                          <span className="text-caption text-muted-foreground">
                            {formatTime(log.timestamp)}
                          </span>
                        </div>
                        <p className="text-body font-medium truncate">{log.itemName}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-caption text-muted-foreground">
                            Qty: {log.quantity}
                          </span>
                          {log.user && (
                            <span className="text-caption text-muted-foreground">
                              By: {log.user}
                            </span>
                          )}
                        </div>
                        {log.location && (
                          <span className="text-caption text-muted-foreground">
                            📍 {log.location}{log.subLocation ? ` - ${log.subLocation}` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </Card>
    </div>
  );
};