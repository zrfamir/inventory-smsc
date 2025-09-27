import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { 
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  MapPin,
  Eye,
  BarChart3
} from "lucide-react";
import { inventoryDataService } from "@/services/inventoryDataService";

interface InventoryItem {
  id: number;
  itemId: string;
  name: string;
  quantity: number;
  location: string;
  subLocation?: string;
}

export const LiveInventoryPanel = () => {
  const [inventoryStats, setInventoryStats] = useState({
    totalItems: 0,
    availableItems: 0,
    lowStockItems: 0,
    checkedOutItems: 0
  });
  const [topLocations, setTopLocations] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [recentUpdates, setRecentUpdates] = useState<any[]>([]);

  useEffect(() => {
    const loadInventoryData = async () => {
      try {
        const items = await inventoryDataService.getAllItems();
        
        // Calculate stats
        const totalItems = items.length;
        const availableItems = items.filter(item => item.quantity > 0).length;
        const lowStockItems = items.filter(item => item.quantity > 0 && item.quantity <= 5).length;
        const checkedOutItems = items.filter(item => item.quantity === 0).length;

        setInventoryStats({
          totalItems,
          availableItems,
          lowStockItems,
          checkedOutItems
        });

        // Group by location for top locations
        const locationGroups = items.reduce((acc: any, item) => {
          const key = item.location;
          if (!acc[key]) {
            acc[key] = { location: key, count: 0, totalStock: 0 };
          }
          acc[key].count += 1;
          acc[key].totalStock += item.quantity;
          return acc;
        }, {});

        const sortedLocations = Object.values(locationGroups)
          .sort((a: any, b: any) => b.count - a.count)
          .slice(0, 5);
        
        setTopLocations(sortedLocations);

        // Low stock items
        const lowStock = items
          .filter(item => item.quantity > 0 && item.quantity <= 5)
          .sort((a, b) => a.quantity - b.quantity)
          .slice(0, 5);
        
        setLowStockItems(lowStock);

        // Mock recent updates - in real app this would come from logs
        setRecentUpdates([
          { item: 'Laptop Dell XPS', action: 'check-out', quantity: 2, time: '2 min ago' },
          { item: 'Wireless Mouse', action: 'check-in', quantity: 5, time: '5 min ago' },
          { item: 'USB Cable', action: 'check-out', quantity: 1, time: '8 min ago' }
        ]);

      } catch (error) {
        console.error('Error loading inventory data:', error);
      }
    };

    loadInventoryData();

    // Subscribe to inventory updates
    const unsubscribe = inventoryDataService.subscribe(() => {
      loadInventoryData();
    });

    return () => unsubscribe();
  }, []);

  const getStockLevelColor = (quantity: number) => {
    if (quantity === 0) return 'text-destructive';
    if (quantity <= 5) return 'text-warning';
    return 'text-success';
  };

  const getStockLevelBg = (quantity: number) => {
    if (quantity === 0) return 'bg-destructive/10';
    if (quantity <= 5) return 'bg-warning/10';
    return 'bg-success/10';
  };

  return (
    <div className="space-y-lg">
      {/* Live Stats Overview */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Live Inventory</h3>
            <div className="ml-auto">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-sm">
            <div className="text-center p-sm rounded-lg bg-primary/5">
              <div className="heading-secondary text-primary">{inventoryStats.totalItems}</div>
              <div className="text-caption text-muted-foreground">Total Items</div>
            </div>
            <div className="text-center p-sm rounded-lg bg-success/5">
              <div className="heading-secondary text-success">{inventoryStats.availableItems}</div>
              <div className="text-caption text-muted-foreground">Available</div>
            </div>
            <div className="text-center p-sm rounded-lg bg-warning/5">
              <div className="heading-secondary text-warning">{inventoryStats.lowStockItems}</div>
              <div className="text-caption text-muted-foreground">Low Stock</div>
            </div>
            <div className="text-center p-sm rounded-lg bg-destructive/5">
              <div className="heading-secondary text-destructive">{inventoryStats.checkedOutItems}</div>
              <div className="text-caption text-muted-foreground">Checked Out</div>
            </div>
          </div>

          {/* Availability Progress */}
          <div className="mt-md">
            <div className="flex justify-between text-caption mb-1">
              <span>Availability Rate</span>
              <span>{Math.round((inventoryStats.availableItems / inventoryStats.totalItems) * 100)}%</span>
            </div>
            <Progress 
              value={(inventoryStats.availableItems / inventoryStats.totalItems) * 100} 
              className="h-2"
            />
          </div>
        </div>
      </Card>

      {/* Top Locations */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <MapPin className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Top Locations</h3>
          </div>
          <div className="space-y-sm">
            {topLocations.map((location, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <span className="text-body">{location.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {location.count} items
                  </Badge>
                  <span className="text-caption text-muted-foreground">
                    {location.totalStock} stock
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Low Stock Alerts */}
      <Card className="card-modern border-warning/20">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <h3 className="heading-tertiary">Low Stock Alerts</h3>
          </div>
          {lowStockItems.length === 0 ? (
            <div className="text-center py-md text-muted-foreground">
              <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-body">All items well stocked</p>
            </div>
          ) : (
            <ScrollArea className="h-[200px]">
              <div className="space-y-sm">
                {lowStockItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-sm rounded-lg hover:bg-muted/50">
                    <div className="flex-1 min-w-0">
                      <div className="text-body font-medium truncate">{item.name}</div>
                      <div className="text-caption text-muted-foreground">
                        📍 {item.location}{item.subLocation ? ` - ${item.subLocation}` : ''}
                      </div>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`${getStockLevelBg(item.quantity)} ${getStockLevelColor(item.quantity)} border-current/20`}
                    >
                      {item.quantity} left
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </Card>

      {/* Recent Updates */}
      <Card className="card-modern">
        <div className="p-lg">
          <div className="flex items-center gap-2 mb-md">
            <Activity className="h-5 w-5 text-primary" />
            <h3 className="heading-tertiary">Recent Updates</h3>
          </div>
          <div className="space-y-sm">
            {recentUpdates.map((update, index) => (
              <div key={index} className="flex items-center justify-between p-sm rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  {update.action === 'check-in' ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  )}
                  <div>
                    <div className="text-body truncate">{update.item}</div>
                    <div className="text-caption text-muted-foreground">{update.time}</div>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {update.action === 'check-in' ? '+' : '-'}{update.quantity}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};