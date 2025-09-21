import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Database, 
  MapPin, 
  Layers3, 
  AlertTriangle
} from "lucide-react";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { inventoryDataService } from "@/services/inventoryDataService";

export const CompactStatsCards = () => {
  const { data, isLoading, lowStockItems } = useUnifiedInventoryData({
    autoRefresh: true,
    refreshInterval: 60000,
    showToasts: false
  });

  const stats = [
    {
      label: "Items",
      value: isLoading ? "..." : data.length.toLocaleString(),
      icon: Database,
      color: "text-primary"
    },
    {
      label: "Locations",
      value: inventoryDataService.getLocationCount().toString(),
      icon: MapPin,
      color: "text-success"
    },
    {
      label: "Categories",
      value: inventoryDataService.getCategoryCount().toString(),
      icon: Layers3,
      color: "text-accent"
    },
    {
      label: "Low Stock",
      value: lowStockItems.length.toString(),
      icon: AlertTriangle,
      color: lowStockItems.length > 0 ? "text-warning" : "text-success",
      badge: lowStockItems.length > 0
    }
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <Card key={index} className="relative">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-bold text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            {stat.badge && (
              <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center">
                !
              </Badge>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};