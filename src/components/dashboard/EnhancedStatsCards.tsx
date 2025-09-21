import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Database, 
  MapPin, 
  Layers3, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { inventoryDataService } from "@/services/inventoryDataService";
import { LowStockAnalyzer } from "@/services/lowStockAnalyzer";

export const EnhancedStatsCards = () => {
  const { data, isLoading, error, lastUpdated, refreshData, lowStockItems, totalValue } = useUnifiedInventoryData({
    autoRefresh: true,
    refreshInterval: 60000,
    showToasts: true
  });

  // Use the computed low stock items from the unified hook
  const lowStockCount = lowStockItems.length;
  
  const stats = [
    {
      title: "Total Items",
      value: isLoading ? "..." : data.length.toLocaleString(),
      change: "+12% from last month",
      trend: "up",
      icon: Database,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Locations",
      value: inventoryDataService.getLocationCount().toString(),
      change: "All operational",
      trend: "neutral",
      icon: MapPin,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Categories",
      value: inventoryDataService.getCategoryCount().toString(),
      change: "Well organized",
      trend: "neutral",
      icon: Layers3,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Low Stock",
      value: lowStockCount.toString(),
      change: lowStockCount > 0 ? "Needs attention" : "All good",
      trend: lowStockCount > 0 ? "down" : "neutral",
      icon: AlertTriangle,
      color: lowStockCount > 0 ? "text-warning" : "text-success",
      bgColor: lowStockCount > 0 ? "bg-warning/10" : "bg-success/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">System Overview</h2>
          <p className="text-sm text-muted-foreground">
            Real-time inventory statistics and insights
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <div className="text-xs text-muted-foreground hidden sm:flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Updated {lastUpdated.toLocaleTimeString()}
            </div>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <Card 
            key={index} 
            className="card-elevated card-interactive group animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-md ${stat.bgColor} group-hover:scale-110 transition-transform`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="flex items-center gap-1 mt-1">
                    {stat.trend === "up" && <TrendingUp className="h-3 w-3 text-success" />}
                    {stat.trend === "down" && <TrendingDown className="h-3 w-3 text-warning" />}
                    <p className={`text-xs ${
                      stat.trend === "up" ? "text-success" : 
                      stat.trend === "down" ? "text-warning" : 
                      "text-muted-foreground"
                    }`}>
                      {stat.change}
                    </p>
                  </div>
                </div>
                
                {stat.title === "Low Stock" && lowStockCount > 0 && (
                  <Badge variant="outline" className="status-error">
                    Alert
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">Connection Warning</span>
            </div>
            <p className="text-xs text-destructive/80 mt-1">{error.message}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};