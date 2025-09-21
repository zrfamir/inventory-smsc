
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, MapPin, MessageCircle } from "lucide-react";
import { InventoryItem, StockLocation } from "@/types/checklist";
import { LocationConfirmationDialog } from "./LocationConfirmationDialog";

interface ChecklistTableProps {
  items: InventoryItem[];
  onPhysicalCountChange: (itemId: number, locationId: string, count: string) => void;
  onVerifyLocation: (itemId: number, locationId: string, notes?: string) => void;
}

const ChecklistTable = ({ items, onPhysicalCountChange, onVerifyLocation }: ChecklistTableProps) => {
  const [confirmationDialog, setConfirmationDialog] = useState<{
    isOpen: boolean;
    item: InventoryItem | null;
    location: StockLocation | null;
  }>({
    isOpen: false,
    item: null,
    location: null
  });
  const getDiscrepancyStatus = (systemCount: number, physicalCount?: number) => {
    if (physicalCount === undefined) return null;
    const diff = Math.abs(systemCount - physicalCount);
    if (diff === 0) return "match";
    if (diff <= 2) return "minor";
    return "major";
  };

  const handleConfirmLocation = (item: InventoryItem, location: StockLocation) => {
    setConfirmationDialog({
      isOpen: true,
      item,
      location
    });
  };

  const handleConfirmationSubmit = (notes?: string) => {
    if (confirmationDialog.item && confirmationDialog.location) {
      onVerifyLocation(confirmationDialog.item.id, confirmationDialog.location.locationId, notes);
    }
  };

  return (
    <>
      <Card className="bg-card border-border">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>Item Details</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>System Count</TableHead>
              <TableHead>Physical Count</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) =>
              item.stockLocations.map((location, locationIndex) => (
                <TableRow key={`${item.id}-${location.locationId}`} className="border-border">
                  {locationIndex === 0 && (
                    <TableCell rowSpan={item.stockLocations.length} className="border-r">
                      <div>
                        <div className="font-medium text-foreground">{item.name}</div>
                        <div className="text-sm text-muted-foreground">{item.partNumber}</div>
                        <Badge className="mt-1 bg-blue-500/10 text-blue-400 border-blue-500/20">
                          {item.category}
                        </Badge>
                      </div>
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="font-medium">{location.locationName}</div>
                      {location.confirmationNotes && (
                        <div className="group relative">
                          <MessageCircle className="h-3 w-3 text-muted-foreground cursor-help" />
                          <div className="invisible group-hover:visible absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-popover border border-border rounded shadow-lg max-w-xs z-10">
                            {location.confirmationNotes}
                          </div>
                        </div>
                      )}
                    </div>
                    {location.lastChecked && (
                      <div className="text-xs text-muted-foreground">
                        Last checked: {new Date(location.lastChecked).toLocaleDateString()}
                        {location.confirmedBy && <span> by {location.confirmedBy}</span>}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold">{location.quantity}</span>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      placeholder="Count..."
                      value={location.physicalCount || ""}
                      onChange={(e) => onPhysicalCountChange(item.id, location.locationId, e.target.value)}
                      className="w-20 bg-background border-border"
                      disabled={location.isVerified}
                    />
                  </TableCell>
                  <TableCell>
                    {location.isVerified ? (
                      <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    ) : location.physicalCount !== undefined ? (
                      (() => {
                        const status = getDiscrepancyStatus(location.quantity, location.physicalCount);
                        if (status === "match") {
                          return <Badge className="bg-green-500/10 text-green-400 border-green-500/20">Match</Badge>;
                        } else if (status === "minor") {
                          return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Minor Diff</Badge>;
                        } else {
                          return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">Major Diff</Badge>;
                        }
                      })()
                    ) : (
                      <Badge variant="outline">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleConfirmLocation(item, location)}
                        disabled={location.physicalCount === undefined}
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                      >
                        <MapPin className="h-3 w-3 mr-1" />
                        {location.isVerified ? "Re-confirm" : "Confirm Location"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
          )}
        </TableBody>
      </Table>
    </CardContent>
  </Card>

  <LocationConfirmationDialog
    isOpen={confirmationDialog.isOpen}
    onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, isOpen: open }))}
    item={confirmationDialog.item}
    location={confirmationDialog.location}
    onConfirm={handleConfirmationSubmit}
  />
</>
);
};

export default ChecklistTable;
