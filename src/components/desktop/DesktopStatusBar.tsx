import { Badge } from "@/components/ui/badge";
import { Database, HardDrive, Clock, Package } from "lucide-react";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";

export const DesktopStatusBar = () => {
  const { data: inventoryData, lastUpdated } = useUnifiedInventoryData();
  
  const totalItems = inventoryData.length;
  const lowStockItems = inventoryData.filter(item => item.quantity <= (item.lowStockThreshold || 5));
  
  return (
    <div className="fixed bottom-0 left-0 right-0 h-6 bg-muted/50 border-t border-border/40 flex items-center justify-between px-4 text-xs text-muted-foreground z-50">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Database className="h-3 w-3" />
          <span>Local Storage</span>
        </div>
        
        <div className="flex items-center gap-1">
          <Package className="h-3 w-3" />
          <span>{totalItems} items</span>
        </div>
        
        {lowStockItems.length > 0 && (
          <Badge variant="destructive" className="h-4 text-xs px-1.5">
            {lowStockItems.length} low stock
          </Badge>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        {lastUpdated && (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          </div>
        )}
        
        <div className="flex items-center gap-1">
          <HardDrive className="h-3 w-3" />
          <span>Desktop Mode</span>
        </div>
      </div>
    </div>
  );
};