import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MapPin, Package, AlertTriangle, CheckCircle } from "lucide-react";
import { InventoryItem, StockLocation } from "@/types/checklist";

interface LocationConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: InventoryItem | null;
  location: StockLocation | null;
  onConfirm: (notes?: string) => void;
}

export const LocationConfirmationDialog = ({
  isOpen,
  onOpenChange,
  item,
  location,
  onConfirm
}: LocationConfirmationDialogProps) => {
  const [notes, setNotes] = useState("");

  const handleConfirm = () => {
    onConfirm(notes);
    setNotes("");
    onOpenChange(false);
  };

  const handleCancel = () => {
    setNotes("");
    onOpenChange(false);
  };

  if (!item || !location) return null;

  const hasDiscrepancy = location.physicalCount !== undefined && location.physicalCount !== location.quantity;
  const discrepancyType = hasDiscrepancy ? 
    (Math.abs(location.quantity - (location.physicalCount || 0)) <= 2 ? "minor" : "major") : null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" />
            Confirm Item Location
          </DialogTitle>
          <DialogDescription>
            Verify that this item is physically located where indicated
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Item Information */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-start gap-3">
              <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{item.name}</h3>
                <p className="text-sm text-muted-foreground">{item.partNumber}</p>
                <Badge className="mt-1 bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                  {item.category}
                </Badge>
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-foreground">{location.locationName}</h4>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">System Count:</span>
                    <span className="font-medium">{location.quantity}</span>
                  </div>
                  {location.physicalCount !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Physical Count:</span>
                      <span className="font-medium">{location.physicalCount}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Discrepancy Warning */}
          {hasDiscrepancy && (
            <div className={`p-3 rounded-lg border flex items-start gap-3 ${
              discrepancyType === "major" 
                ? "bg-red-500/10 border-red-500/20 text-red-400" 
                : "bg-yellow-500/10 border-yellow-500/20 text-yellow-500"
            }`}>
              <AlertTriangle className="h-4 w-4 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {discrepancyType === "major" ? "Major Discrepancy Detected" : "Minor Discrepancy Detected"}
                </p>
                <p className="text-xs opacity-90">
                  Difference of {Math.abs(location.quantity - (location.physicalCount || 0))} items between system and physical count
                </p>
              </div>
            </div>
          )}

          {/* Already Verified Status */}
          {location.isVerified && (
            <div className="p-3 rounded-lg border bg-green-500/10 border-green-500/20 text-green-400 flex items-start gap-3">
              <CheckCircle className="h-4 w-4 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Location Already Verified</p>
                {location.lastChecked && (
                  <p className="text-xs opacity-90">
                    Last checked: {new Date(location.lastChecked).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Notes Section */}
          <div className="space-y-2">
            <Label htmlFor="confirmation-notes" className="text-sm font-medium">
              Confirmation Notes (Optional)
            </Label>
            <Textarea
              id="confirmation-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any observations, issues, or notes about this location verification..."
              className="bg-background border-border"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Confirm Location
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};