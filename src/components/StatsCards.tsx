
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Clock, Database as DatabaseBackup, Calendar, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { inventoryDataService } from "@/services/inventoryDataService";

export const StatsCards = () => {
  const { data, isLoading, error, lastUpdated, refreshData } = useUnifiedInventoryData({
    autoRefresh: true,
    refreshInterval: 60000,
    showToasts: true
  });

  const stats = {
    totalItems: data.length,
    locations: inventoryDataService.getLocationCount(),
    categories: inventoryDataService.getCategoryCount(),
    lastUpdated: lastUpdated ? lastUpdated.toLocaleTimeString() : "Loading..."
  };

  const statsData = [
    {
      title: "Total Items",
      value: isLoading ? "..." : stats.totalItems.toString(),
      change: "+New items tracked",
      icon: Database,
      color: "text-accent"
    },
    {
      title: "Locations",
      value: stats.locations.toString(),
      change: "All active",
      icon: DatabaseBackup,
      color: "text-green-500"
    },
    {
      title: "Categories",
      value: stats.categories.toString(),
      change: "Electronic, Mechanical, Tool",
      icon: Clock,
      color: "text-blue-500"
    },
    {
      title: "Last Updated",
      value: isLoading ? "Loading..." : stats.lastUpdated,
      change: error ? "Connection error" : "Auto-sync active",
      icon: Calendar,
      color: error ? "text-red-500" : "text-purple-500"
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-foreground">System Overview</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={refreshData}
          disabled={isLoading}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsData.map((stat, index) => (
          <Card key={index} className="bg-card border-border hover:bg-card/80 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {error && (
        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
          Warning: {error.message}
        </div>
      )}
    </div>
  );
};
