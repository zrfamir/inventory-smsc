import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PackageMinus, X } from "lucide-react";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { useToast } from "@/hooks/use-toast";
import { ItemSearch } from "./ItemSearch";

interface ModernCheckOutFormProps {
  onTransactionComplete: (itemName: string, quantity: number) => void;
}

export const ModernCheckOutForm = ({ onTransactionComplete }: ModernCheckOutFormProps) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState("");
  const [user, setUser] = useState("");
  const [reason, setReason] = useState("");
  const [isLoan, setIsLoan] = useState(true);
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  const { toast } = useToast();

  const resetForm = () => {
    setQuantity("");
    setUser("");
    setReason("");
    setSelectedItem(null);
    setIsLoan(true);
    setShowCheckoutDialog(false);
  };

  const cancelDialog = () => {
    setQuantity("");
    setUser("");
    setReason("");
    setIsLoan(true);
    setShowCheckoutDialog(false);
    // Don't reset selectedItem or search - keep them as is
  };


  const handleItemSelect = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowCheckoutDialog(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedItem || !quantity || !user || !reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const quantityNum = parseInt(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Please enter a valid quantity greater than 0.",
        variant: "destructive",
      });
      return;
    }

    if (quantityNum > selectedItem.quantity) {
      toast({
        title: "Insufficient Stock",
        description: "Cannot check out more items than available in stock.",
        variant: "destructive",
      });
      return;
    }

    // Update inventory
    const updatedItem = {
      ...selectedItem,
      quantity: selectedItem.quantity - quantityNum
    };

    inventoryDataService.updateItem(updatedItem);

    // Log the transaction
    inventoryLogService.addLogEntry({
      itemId: selectedItem.itemId,
      itemName: selectedItem.name,
      action: 'check-out',
      quantity: quantityNum,
      user: user,
      reason: reason || `Manual checkout of ${quantityNum} units ${isLoan ? '(temporary loan)' : '(permanent removal)'}`,
      location: selectedItem.location,
      subLocation: selectedItem.subLocation,
      isLoan: isLoan
    });

    onTransactionComplete(selectedItem.name, quantityNum);
    resetForm();
  };

  return (
    <>
      {/* Full width item search */}
      <div className="w-full">
        <ItemSearch 
          selectedItem={selectedItem}
          onItemSelect={handleItemSelect}
        />
      </div>

      {/* Checkout Dialog Popup */}
      <Dialog open={showCheckoutDialog} onOpenChange={(open) => {
        if (!open) {
          cancelDialog();
        } else {
          setShowCheckoutDialog(true);
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-red-700 dark:text-red-400">
              <PackageMinus className="h-5 w-5" />
              <span>Check Out Items</span>
            </DialogTitle>
            <DialogDescription>
              Remove items from inventory
            </DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6">
              {/* Selected Item Info */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-lg">{selectedItem.name}</h4>
                      <Badge variant="outline">{selectedItem.itemId}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedItem.partNumber}</p>
                    {selectedItem.brand && (
                      <p className="text-sm text-muted-foreground">Brand: {selectedItem.brand}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Location: {inventoryDataService.getLocationName(selectedItem.location)}
                      {selectedItem.subLocation && ` - ${selectedItem.subLocation}`}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-lg px-3 py-1">
                    Stock: {selectedItem.quantity}
                  </Badge>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Checkout Type Selection */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={isLoan ? "default" : "outline"}
                    onClick={() => setIsLoan(true)}
                    className="h-16 flex-col"
                  >
                    <span className="font-medium">🔄 Loan</span>
                    <span className="text-xs">Will be returned</span>
                  </Button>
                  <Button
                    type="button"
                    variant={!isLoan ? "destructive" : "outline"}
                    onClick={() => setIsLoan(false)}
                    className="h-16 flex-col"
                  >
                    <span className="font-medium">🗑️ Permanent</span>
                    <span className="text-xs">Consumed/Used</span>
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity to Check Out *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      max={selectedItem.quantity}
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="Enter quantity"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="user">User/Employee *</Label>
                    <Input
                      id="user"
                      value={user}
                      onChange={(e) => setUser(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Purpose/Notes *</Label>
                  <Textarea
                    id="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional: Project name, expected return date, etc."
                    rows={3}
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={cancelDialog}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className={`flex-1 ${isLoan ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                  >
                    <PackageMinus className="h-4 w-4 mr-2" />
                    {isLoan ? 'Loan Items' : 'Remove Items'}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};