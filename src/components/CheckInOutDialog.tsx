
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";

interface CheckInOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: {
    id: number;
    name: string;
    quantity: number;
    location: string;
    subLocation?: string;
  } | null;
  action: 'check-in' | 'check-out';
}

export const CheckInOutDialog = ({ open, onOpenChange, item, action }: CheckInOutDialogProps) => {
  const [quantity, setQuantity] = useState("");
  const [user, setUser] = useState("");
  const [reason, setReason] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!item || !quantity || !user || !reason) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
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

    if (action === 'check-out' && quantityNum > item.quantity) {
      toast({
        title: "Error",
        description: "Cannot check out more items than available in stock.",
        variant: "destructive"
      });
      return;
    }

    // Update inventory based on action
    if (action === 'check-in') {
      inventoryDataService.checkInItem(item.id, quantityNum);
    } else {
      const success = inventoryDataService.checkOutItem(item.id, quantityNum);
      if (!success) {
        toast({
          title: "Error",
          description: "Failed to check out items. Insufficient stock.",
          variant: "destructive"
        });
        return;
      }
    }

    toast({
      title: "Success",
      description: `Successfully ${action === 'check-in' ? 'checked in' : 'checked out'} ${quantityNum} ${item.name}(s).`,
    });

    // Reset form
    setQuantity("");
    setUser("");
    setReason("");
    onOpenChange(false);
  };

  if (!item) return null;

  const locationName = inventoryDataService.getLocationName(item.location);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <span>{action === 'check-in' ? 'Check In' : 'Check Out'} Item</span>
            <Badge variant={action === 'check-in' ? 'default' : 'secondary'}>
              {action === 'check-in' ? 'IN' : 'OUT'}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            {action === 'check-in' ? 'Add items to' : 'Remove items from'} inventory for {item.name}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Item Details</Label>
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">Current Stock: {item.quantity}</p>
              <p className="text-sm text-muted-foreground">
                Location: {locationName}
                {item.subLocation && ` - ${item.subLocation}`}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="1"
              max={action === 'check-out' ? item.quantity : undefined}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="user">User/Employee *</Label>
            <Input
              id="user"
              placeholder="Enter your name"
              value={user}
              onChange={(e) => setUser(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason *</Label>
            <Textarea
              id="reason"
              placeholder={`Why are you ${action === 'check-in' ? 'adding' : 'taking'} these items?`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">
              {action === 'check-in' ? 'Check In' : 'Check Out'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
