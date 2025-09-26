import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  RefreshCw, 
  AlertTriangle, 
  Activity, 
  Clock, 
  TrendingUp,
  Package,
  MapPin
} from "lucide-react";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { inventoryDataService } from "@/services/inventoryDataService";

export const RightPanel = () => {
  const { data: inventoryData, lowStockItems, isLoading } = useUnifiedInventoryData({
    autoRefresh: true,
    refreshInterval: 60000,
    showToasts: false
  });

  // Get recent activity (simulated for now)
  const recentActivity = [
    { action: "Check Out", item: "Laptop HP-001", user: "John Doe", time: "2 min ago" },
    { action: "Check In", item: "Monitor Dell-003", user: "Jane Smith", time: "5 min ago" },
    { action: "Added", item: "Mouse Wireless", user: "Admin", time: "1 hour ago" },
  ];

  const quickActions = [
    { 
      title: "Add Item", 
      icon: Plus, 
      color: "bg-primary text-primary-foreground",
      href: "/editor"
    },
    { 
      title: "Check I/O", 
      icon: RefreshCw, 
      color: "bg-accent text-accent-foreground",
      href: "/checkin-out"
    },
    { 
      title: "Audit", 
      icon: Package, 
      color: "bg-secondary text-secondary-foreground",
      href: "/checklist"
    }
  ];

  return (
    <div className="w-80 space-y-4 p-4 bg-background/50">
      {/* Quick Actions */}
      <Card className="card-modern">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="w-full justify-start h-9"
              onClick={() => window.location.href = action.href}
            >
              <action.icon className="h-4 w-4 mr-2" />
              {action.title}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Low Stock Alerts */}
      {lowStockItems.length > 0 && (
        <Card className="card-modern border-warning/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-warning">
              <AlertTriangle className="h-4 w-4" />
              Low Stock Alerts
              <Badge variant="destructive" className="ml-auto">
                {lowStockItems.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {lowStockItems.slice(0, 3).map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-md bg-warning/5 border border-warning/20">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium truncate">{item.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {item.location}
                  </div>
                </div>
                <Badge variant="destructive" className="text-xs">
                  {item.quantity}
                </Badge>
              </div>
            ))}
            {lowStockItems.length > 3 && (
              <Button variant="ghost" size="sm" className="w-full text-xs">
                View {lowStockItems.length - 3} more
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card className="card-modern">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.map((activity, index) => (
            <div key={index}>
              <div className="flex items-start gap-3">
                <div className={`
                  flex-shrink-0 w-2 h-2 rounded-full mt-1.5
                  ${activity.action === 'Check Out' ? 'bg-warning' : 
                    activity.action === 'Check In' ? 'bg-success' : 'bg-primary'}
                `} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium">
                    <span className={`
                      ${activity.action === 'Check Out' ? 'text-warning' : 
                        activity.action === 'Check In' ? 'text-success' : 'text-primary'}
                    `}>
                      {activity.action}
                    </span>
                    <span className="text-muted-foreground ml-1">{activity.item}</span>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <span>{activity.user}</span>
                    <span>•</span>
                    <Clock className="h-3 w-3" />
                    <span>{activity.time}</span>
                  </div>
                </div>
              </div>
              {index < recentActivity.length - 1 && <Separator className="mt-3" />}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* System Status */}
      <Card className="card-modern">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">System Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Total Items</span>
            <span className="text-xs font-medium">{inventoryData.length.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Locations</span>
            <span className="text-xs font-medium">{inventoryDataService.getLocationCount()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Categories</span>
            <span className="text-xs font-medium">{inventoryDataService.getCategoryCount()}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Last Updated</span>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
              <span className="text-xs font-medium">Live</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};