
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PackageMinus, HandHeart, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services";

interface TransactionFormProps {
  selectedItem: InventoryItem | null;
  onTransactionComplete: () => void;
}

export const TransactionForm = ({ selectedItem, onTransactionComplete }: TransactionFormProps) => {
  const [quantity, setQuantity] = useState("");
  const [user, setUser] = useState("");
  const [reason, setReason] = useState("");
  const [checkoutType, setCheckoutType] = useState<"loan" | "permanent">("loan");
  const { toast } = useToast();

  const resetForm = () => {
    setQuantity("");
    setUser("");
    setReason("");
    setCheckoutType("loan");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedItem || !quantity || !user) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    // Validate reason field based on checkout type
    if (checkoutType === "permanent" && !reason.trim()) {
      toast({
        title: "Error", 
        description: "Please provide a reason for permanent checkout.",
        variant: "destructive"
      });
      return;
    }

    const quantityNum = parseInt(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid quantity.",
        variant: "destructive"
      });
      return;
    }

    if (quantityNum > selectedItem.quantity) {
      toast({
        title: "Error",
        description: "Cannot check out more items than available in stock.",
        variant: "destructive"
      });
      return;
    }

    // Check out items
    const success = inventoryDataService.checkOutItem(selectedItem.id, quantityNum);
    if (!success) {
      toast({
        title: "Error",
        description: "Insufficient stock for checkout.",
        variant: "destructive"
      });
      return;
    }

    // Set default reason for loans if not provided
    const finalReason = checkoutType === "loan" 
      ? (reason.trim() || "Temporary loan - to be returned")
      : reason.trim();

    // Log the transaction with loan flag
    inventoryLogService.addLogEntry({
      itemId: selectedItem.itemId,
      itemName: selectedItem.name,
      action: 'check-out',
      quantity: quantityNum,
      user,
      reason: finalReason,
      location: selectedItem.location,
      subLocation: selectedItem.subLocation,
      isLoan: checkoutType === "loan"
    });

    const actionText = checkoutType === "loan" ? "loaned" : "checked out";
    toast({
      title: "Success",
      description: `Successfully ${actionText} ${quantityNum} ${selectedItem.name}(s).${checkoutType === "loan" ? " Item will appear in return list." : ""}`,
    });

    resetForm();
    onTransactionComplete();
  };

  if (!selectedItem) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Select an item to check out
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <PackageMinus className="h-5 w-5" />
          <span>Check Out Items</span>
        </CardTitle>
        <CardDescription>Remove items from inventory</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Selected Item</Label>
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <p className="font-medium">{selectedItem.name}</p>
                <Badge variant="secondary">{selectedItem.itemId}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Current Stock: {selectedItem.quantity}</p>
              <p className="text-sm text-muted-foreground">
                Location: {inventoryDataService.getLocationName(selectedItem.location)}
                {selectedItem.subLocation && ` - ${selectedItem.subLocation}`}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Checkout Type *</Label>
            <RadioGroup 
              value={checkoutType} 
              onValueChange={(value) => setCheckoutType(value as "loan" | "permanent")}
              className="grid grid-cols-2 gap-4"
            >
              <div className="flex items-center space-x-2 border rounded-lg p-3 bg-background">
                <RadioGroupItem value="loan" id="loan" />
                <div className="flex items-center gap-2">
                  <HandHeart className="h-4 w-4 text-green-500" />
                  <Label htmlFor="loan" className="cursor-pointer">
                    <div className="font-medium">Loan</div>
                    <div className="text-xs text-muted-foreground">Will be returned</div>
                  </Label>
                </div>
              </div>
              <div className="flex items-center space-x-2 border rounded-lg p-3 bg-background">
                <RadioGroupItem value="permanent" id="permanent" />
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-orange-500" />
                  <Label htmlFor="permanent" className="cursor-pointer">
                    <div className="font-medium">Permanent</div>
                    <div className="text-xs text-muted-foreground">Consumed/Used</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity to Check Out *</Label>
            <Input
              id="quantity"
              type="number"
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              max={selectedItem.quantity}
              className="bg-background border-border"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="user">User/Employee *</Label>
            <Input
              id="user"
              placeholder="Enter your name"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              className="bg-background border-border"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">
              {checkoutType === "permanent" ? "Reason for Permanent Checkout *" : "Purpose/Notes (Optional)"}
            </Label>
            <Textarea
              id="reason"
              placeholder={
                checkoutType === "permanent" 
                  ? "Explain why these items won't be returned (e.g., consumed, damaged, etc.)"
                  : "Optional: Project name, expected return date, etc."
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="bg-background border-border"
              rows={3}
              required={checkoutType === "permanent"}
            />
          </div>

          <Button 
            type="submit" 
            className={`w-full ${
              checkoutType === "loan" 
                ? "bg-green-600 hover:bg-green-700 text-white" 
                : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            }`}
          >
            {checkoutType === "loan" ? (
              <>
                <HandHeart className="h-4 w-4 mr-2" />
                Loan Items
              </>
            ) : (
              <>
                <PackageMinus className="h-4 w-4 mr-2" />
                Check Out Items
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
