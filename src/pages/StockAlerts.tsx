import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLayout } from "@/components/ui/page-layout";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Package, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { RestockDialog } from "@/components/RestockDialog";

const StockAlerts = () => {
  const { data: inventoryData, updateItem } = useUnifiedInventoryData();
  const navigate = useNavigate();
  const [restockingItem, setRestockingItem] = useState<any>(null);

  const handleRestockItem = (item: any) => {
    setRestockingItem(item);
  };

  const handleConfirmRestock = async (item: any, addedQuantity: number) => {
    const updatedItem = {
      ...item,
      quantity: item.quantity + addedQuantity
    };
    await updateItem(updatedItem);
  };

  // Calculate alert statistics - respect per-item stockAlertEnabled setting
  const safeInventoryData = inventoryData || [];
  const lowStockItems = safeInventoryData.filter(item => item.stockAlertEnabled === true && item.quantity <= item.lowStockThreshold);
  const outOfStockItems = safeInventoryData.filter(item => item.stockAlertEnabled === true && item.quantity === 0);

  return (
    <PageLayout 
      title="Stock Alerts"
      description="Monitor low stock and out of stock items"
      titleIcon={<AlertTriangle className="h-8 w-8 text-warning" />}
      padding="compact"
    >
      <div className="space-y-2xl">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          <Card className="card-modern">
            <CardHeader className="pb-2">
              <CardTitle className="heading-lg">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{safeInventoryData.length}</div>
              <p className="text-caption">Items in inventory</p>
            </CardContent>
          </Card>

          <Card className="card-modern border-l-4 border-l-warning">
            <CardHeader className="pb-2">
              <CardTitle className="heading-lg text-warning">Low Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">{lowStockItems.length}</div>
              <p className="text-caption">Items need restocking</p>
            </CardContent>
          </Card>

          <Card className="card-modern border-l-4 border-l-destructive">
            <CardHeader className="pb-2">
              <CardTitle className="heading-lg text-destructive">Out of Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{outOfStockItems.length}</div>
              <p className="text-caption">Items completely depleted</p>
            </CardContent>
          </Card>
        </div>

        {/* Stock Alerts */}
        <ErrorBoundary>
          {lowStockItems.length > 0 ? (
            <Card className="card-modern border-l-4 border-l-warning">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-warning">
                  <AlertTriangle className="h-5 w-5" />
                  Stock Alerts
                  <Badge className="status-warning">{lowStockItems.length} items</Badge>
                </CardTitle>
                <CardDescription>
                  Items that need your attention
                </CardDescription>
              </CardHeader>
                <CardContent className="space-y-4">
                  {outOfStockItems.length > 0 && (
                    <div className="space-y-2">
                       <h4 className="font-medium text-destructive flex items-center gap-2">
                         <Package className="h-4 w-4" />
                         Out of Stock ({outOfStockItems.length})
                       </h4>
                      <div className="space-y-2">
                        {outOfStockItems.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-md bg-destructive/5 border border-destructive/20 rounded-lg">
                            <div>
                              <p className="font-medium text-destructive">{item.name}</p>
                              <p className="text-caption text-destructive/80">{item.itemId}</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRestockItem(item)}
                              className="border-destructive/30 text-destructive hover:bg-destructive/10"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Restock
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {lowStockItems.filter(item => item.quantity > 0).length > 0 && (
                    <div className="space-y-2">
                       <h4 className="font-medium text-warning flex items-center gap-2">
                         <AlertTriangle className="h-4 w-4" />
                         Low Stock ({lowStockItems.filter(item => item.quantity > 0).length})
                       </h4>
                      <div className="space-y-2">
                        {lowStockItems.filter(item => item.quantity > 0).map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-md bg-warning/5 border border-warning/20 rounded-lg">
                            <div>
                              <p className="font-medium text-warning">{item.name}</p>
                              <p className="text-caption text-warning/80">{item.itemId} - {item.quantity} remaining</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRestockItem(item)}
                              className="border-warning/30 text-warning hover:bg-warning/10"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Restock
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </CardContent>
              </Card>
          ) : (
            <Card className="card-modern border-l-4 border-l-success">
              <CardHeader>
                <CardTitle className="text-success">All Good! 🎉</CardTitle>
                <CardDescription>
                  No items currently require immediate attention. All inventory levels are adequate.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
          </ErrorBoundary>

          <RestockDialog
            item={restockingItem}
            open={!!restockingItem}
            onOpenChange={(open) => !open && setRestockingItem(null)}
            onRestock={handleConfirmRestock}
          />
      </div>
    </PageLayout>
  );
};

export default StockAlerts;