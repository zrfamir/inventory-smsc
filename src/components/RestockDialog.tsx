import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Package, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { type InventoryItem, inventoryDataService } from "@/services/inventoryDataService";

interface RestockDialogProps {
  item: InventoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestock: (item: InventoryItem, addedQuantity: number) => Promise<void>;
}

export const RestockDialog = ({
  item,
  open,
  onOpenChange,
  onRestock
}: RestockDialogProps) => {
  const [restockQuantity, setRestockQuantity] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState("");
  const [stockAlertEnabled, setStockAlertEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Initialize form values when item changes
  useEffect(() => {
    if (item) {
      setLowStockThreshold(item.lowStockThreshold?.toString() || "5");
      setStockAlertEnabled(item.stockAlertEnabled === true);
    }
  }, [item]);

  const handleRestock = async () => {
    if (!item) return;

    const addedQuantity = parseInt(restockQuantity) || 0;
    
    // Only validate quantity if user entered something
    if (restockQuantity && (isNaN(addedQuantity) || addedQuantity < 0)) {
      toast({
        title: "Invalid Quantity",
        description: "Please enter a valid quantity.",
        variant: "destructive",
      });
      return;
    }

    const threshold = parseInt(lowStockThreshold);
    if (stockAlertEnabled && (isNaN(threshold) || threshold < 0)) {
      toast({
        title: "Invalid Threshold",
        description: "Please enter a valid low stock threshold.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Update the item with new quantity and threshold settings
      const updatedItem: InventoryItem = {
        ...item,
        quantity: item.quantity + addedQuantity,
        lowStockThreshold: stockAlertEnabled ? threshold : (item.lowStockThreshold || 5),
        stockAlertEnabled: stockAlertEnabled
      };
      
      await inventoryDataService.updateItem(updatedItem);
      
      if (addedQuantity > 0) {
        toast({
          title: "Restocked Successfully",
          description: `Added ${addedQuantity} units to ${item.name}. New quantity: ${updatedItem.quantity}`,
        });
      } else {
        toast({
          title: "Settings Updated",
          description: `Stock alert settings for ${item.name} have been updated.`,
        });
      }
      setRestockQuantity("");
      onOpenChange(false);
    } catch (error) {
      console.error("Error restocking item:", error);
      toast({
        title: "Update Failed",
        description: "Failed to update inventory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const newQuantity = item ? item.quantity + (parseInt(restockQuantity) || 0) : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Restock Item
          </DialogTitle>
          <DialogDescription>
            Add quantity to restock this item
          </DialogDescription>
        </DialogHeader>

        {item && (
          <div className="space-y-6">
            {/* Item Info */}
            <div className="p-4 bg-muted/30 rounded-lg space-y-2">
              <h3 className="font-medium text-foreground">{item.name}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Item ID:</span>
                  <p className="font-mono">{item.itemId}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Current Stock:</span>
                  <p className="font-semibold">{item.quantity}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Location:</span>
                  <p>{item.location}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Low Stock Threshold:</span>
                  <p>{item.lowStockThreshold || 5}</p>
                </div>
              </div>
            </div>

            {/* Restock Form */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="restock-quantity">Quantity to Add</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="restock-quantity"
                    type="number"
                    min="1"
                    placeholder="Enter quantity"
                    value={restockQuantity}
                    onChange={(e) => setRestockQuantity(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRestockQuantity("10")}
                    className="px-3"
                  >
                    +10
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRestockQuantity("50")}
                    className="px-3"
                  >
                    +50
                  </Button>
                </div>
              </div>

              {restockQuantity && !isNaN(parseInt(restockQuantity)) && parseInt(restockQuantity) > 0 && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-800">
                    <Plus className="h-4 w-4" />
                    <span className="font-medium">New Total: {newQuantity} units</span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">
                    Adding {parseInt(restockQuantity)} to current stock of {item.quantity}
                  </p>
                </div>
              )}
            </div>

            {/* Low Stock Configuration */}
            <div className="space-y-4 p-4 bg-muted/20 rounded-lg">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <Label className="text-sm font-medium">Stock Alert Settings</Label>
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="stock-alerts" className="text-sm">
                  Enable low stock alerts
                </Label>
                <Switch
                  id="stock-alerts"
                  checked={stockAlertEnabled}
                  onCheckedChange={setStockAlertEnabled}
                />
              </div>

              {stockAlertEnabled && (
                <div>
                  <Label htmlFor="threshold" className="text-sm">
                    Low Stock Threshold
                  </Label>
                  <Input
                    id="threshold"
                    type="number"
                    min="0"
                    placeholder="Enter threshold"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Alert when stock falls below this amount
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRestock}
                className="flex-1"
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : (restockQuantity && parseInt(restockQuantity) > 0 ? "Confirm Restock" : "Save Settings")}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};