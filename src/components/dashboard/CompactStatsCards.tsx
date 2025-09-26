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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="relative card-modern group hover:card-elevated transition-all duration-200">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-2xl lg:text-3xl font-bold text-foreground group-hover:text-primary transition-colors duration-200">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>
              <div className={`
                p-3 rounded-lg bg-gradient-to-br group-hover:scale-110 transition-transform duration-200
                ${stat.color === 'text-primary' ? 'from-primary/10 to-primary/20' :
                  stat.color === 'text-success' ? 'from-green-500/10 to-green-500/20' :
                  stat.color === 'text-accent' ? 'from-blue-500/10 to-blue-500/20' :
                  stat.color === 'text-warning' ? 'from-orange-500/10 to-orange-500/20' :
                  'from-gray-500/10 to-gray-500/20'}
              `}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
            {stat.badge && (
              <Badge variant="destructive" className="absolute -top-2 -right-2 h-6 w-6 p-0 text-xs flex items-center justify-center animate-pulse">
                !
              </Badge>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};