import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PackagePlus } from "lucide-react";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { useToast } from "@/hooks/use-toast";
import { CheckedOutItemSearch } from "@/components/checkin-out/CheckedOutItemSearch";

interface CheckInExistingItemProps {
  onItemCheckedIn: () => void;
}

export const CheckInExistingItem = ({ onItemCheckedIn }: CheckInExistingItemProps) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState("");
  const [user, setUser] = useState("");
  const [reason, setReason] = useState("");
  const { toast } = useToast();

  const resetForm = () => {
    setQuantity("");
    setUser("");
    setReason("");
    setSelectedItem(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedItem) {
      toast({
        title: "No Item Selected",
        description: "Please select an item to check in.",
        variant: "destructive",
      });
      return;
    }

    if (!quantity || !user) {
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

    // Update inventory
    const updatedItem = {
      ...selectedItem,
      quantity: selectedItem.quantity + quantityNum
    };

    inventoryDataService.updateItem(updatedItem);

    // Log the transaction
    inventoryLogService.addLogEntry({
      itemId: selectedItem.itemId,
      itemName: selectedItem.name,
      action: 'check-in',
      quantity: quantityNum,
      user: user,
      reason: reason || `Manual check-in of ${quantityNum} units to existing inventory`,
      location: selectedItem.location,
      subLocation: selectedItem.subLocation
    });

    toast({
      title: "Item Checked In",
      description: `${quantityNum} units of ${selectedItem.name} have been checked in successfully.`,
    });

    resetForm();
    onItemCheckedIn();
  };

  return (
    <div className="space-y-4">
      {/* Item Selection */}
      <CheckedOutItemSearch 
        selectedItem={selectedItem}
        onItemSelect={setSelectedItem}
      />

      {/* Check In Form */}
      {selectedItem && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PackagePlus className="h-5 w-5" />
              <span>Check In Item</span>
            </CardTitle>
            <CardDescription>
              Check in {selectedItem.name} to location: {selectedItem.location}
              {selectedItem.subLocation && ` - ${selectedItem.subLocation}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    className="bg-background border-border"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="user">User</Label>
                  <Input
                    id="user"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="Your name"
                    className="bg-background border-border"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason (Optional)</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for check-in..."
                  className="bg-background border-border"
                  rows={2}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={resetForm}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="flex-1 bg-green-600 text-white hover:bg-green-700"
                >
                  <PackagePlus className="h-4 w-4 mr-2" />
                  Check In
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};