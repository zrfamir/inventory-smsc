
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Package, Edit, Info, Lightbulb, BellOff } from "lucide-react";
import { type InventoryItem } from "@/services/inventoryDataService";
import { LowStockAnalyzer } from "@/services/lowStockAnalyzer";

interface LowStockAlertsProps {
  items: InventoryItem[];
  onEditItem: (item: InventoryItem) => void;
}

export const LowStockAlerts = ({ items, onEditItem }: LowStockAlertsProps) => {
  // Use intelligent stock analysis
  const itemsWithAnalysis = LowStockAnalyzer.getItemsNeedingAttention(items);
  const itemsWithAlertsDisabled = LowStockAnalyzer.getItemsWithAlertsDisabled(items);
  
  const criticalItems = itemsWithAnalysis.filter(item => item.analysis.severity === 'critical');
  const warningItems = itemsWithAnalysis.filter(item => item.analysis.severity === 'warning');
  
  // Items without thresholds that could benefit from them
  const itemsWithoutThresholds = items.filter(item => !item.lowStockThreshold);
  const showThresholdSuggestion = itemsWithoutThresholds.length > 0;

  if (itemsWithAnalysis.length === 0 && !showThresholdSuggestion && itemsWithAlertsDisabled.length === 0) {
    return null;
  }

  return (
    <Card className="bg-card border-border border-l-4 border-l-yellow-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-600">
          <AlertTriangle className="h-5 w-5" />
          Smart Stock Alerts
          {itemsWithAnalysis.length > 0 && (
            <Badge variant="secondary">{itemsWithAnalysis.length} items</Badge>
          )}
        </CardTitle>
        <CardDescription>
          Intelligent stock monitoring with context-aware alerts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {criticalItems.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-red-600 flex items-center gap-2">
              <Package className="h-4 w-4" />
              Critical Issues ({criticalItems.length})
            </h4>
            <div className="space-y-2">
              {criticalItems.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-red-800">{item.name}</p>
                    <p className="text-sm text-red-600">{item.itemId}</p>
                    <p className="text-xs text-red-500 mt-1">{item.analysis.reason}</p>
                    {item.analysis.recommendation && (
                      <p className="text-xs text-red-600 font-medium">{item.analysis.recommendation}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditItem(item)}
                    className="border-red-300 text-red-700 hover:bg-red-100"
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Restock
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {warningItems.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-yellow-600 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Needs Attention ({warningItems.length})
            </h4>
            <div className="space-y-2">
              {warningItems.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-yellow-800">{item.name}</p>
                    <p className="text-sm text-yellow-600">
                      {item.itemId} - {item.quantity} remaining
                    </p>
                    <p className="text-xs text-yellow-500 mt-1">{item.analysis.reason}</p>
                    {item.analysis.recommendation && (
                      <p className="text-xs text-yellow-600">{item.analysis.recommendation}</p>
                    )}
                    {item.category && (
                      <p className="text-xs text-yellow-500">Category: {item.category}</p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditItem(item)}
                    className="border-yellow-300 text-yellow-700 hover:bg-yellow-100"
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Update
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {showThresholdSuggestion && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              <h4 className="font-medium text-blue-800">Optimization Suggestion</h4>
            </div>
            <p className="text-sm text-blue-700">
              {itemsWithoutThresholds.length} items don't have custom thresholds set. 
              Setting thresholds helps distinguish between tools/equipment (naturally low quantities) 
              and consumables (need regular restocking).
            </p>
          </div>
        )}

        {itemsWithAlertsDisabled.length > 0 && (
          <div className="p-3 bg-muted/50 border border-border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <BellOff className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium text-muted-foreground">
                Stock Alerts Disabled ({itemsWithAlertsDisabled.length} items)
              </h4>
            </div>
            <p className="text-sm text-muted-foreground">
              {itemsWithAlertsDisabled.slice(0, 3).map(item => item.name).join(', ')}
              {itemsWithAlertsDisabled.length > 3 && ` and ${itemsWithAlertsDisabled.length - 3} more`} 
              {' '}are excluded from stock monitoring.
            </p>
          </div>
        )}

        {itemsWithAnalysis.length > 6 && (
          <p className="text-sm text-muted-foreground">
            ...and {itemsWithAnalysis.length - 6} more items need attention
          </p>
        )}
      </CardContent>
    </Card>
  );
};
