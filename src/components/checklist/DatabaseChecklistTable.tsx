import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, MapPin, MessageCircle } from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";
import { LocationConfirmationDialog } from "./LocationConfirmationDialog";
import { SmartDiscrepancyInput } from "./SmartDiscrepancyInput";

interface DatabaseChecklistTableProps {
  items: ChecklistItem[];
  onPhysicalCountChange: (itemId: string, count: string) => void;
  onVerifyLocation: (itemId: string, notes?: string, discrepancyReason?: string) => void;
  readonly?: boolean;
}

export const DatabaseChecklistTable = ({ 
  items, 
  onPhysicalCountChange, 
  onVerifyLocation, 
  readonly = false 
}: DatabaseChecklistTableProps) => {
  const [confirmationDialog, setConfirmationDialog] = useState<{
    isOpen: boolean;
    item: ChecklistItem | null;
    notes?: string;
    discrepancyReason?: string;
  }>({
    isOpen: false,
    item: null
  });

  const getDiscrepancyBadge = (type: string) => {
    const variants = {
      match: "bg-green-500/10 text-green-400 border-green-500/20",
      minor: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      major: "bg-red-500/10 text-red-400 border-red-500/20",
      pending: "border-border"
    };
    
    const labels = {
      match: "Match",
      minor: "Minor Diff",
      major: "Major Diff", 
      pending: "Pending"
    };

    return (
      <Badge 
        variant={type === 'pending' ? 'outline' : 'default'}
        className={variants[type as keyof typeof variants]}
      >
        {type === "match" && <CheckCircle className="h-3 w-3 mr-1" />}
        {labels[type as keyof typeof labels]}
      </Badge>
    );
  };

  const handleConfirmLocation = (item: ChecklistItem) => {
    setConfirmationDialog({
      isOpen: true,
      item
    });
  };

  const handleConfirmationSubmit = (notes?: string, discrepancyReason?: string) => {
    if (confirmationDialog.item) {
      onVerifyLocation(confirmationDialog.item.id, notes, discrepancyReason);
    }
    setConfirmationDialog({ isOpen: false, item: null });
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
              {items.map((item) => {
                const inventoryData = (item as any).inventory_items || {};
                return (
                  <TableRow key={item.id} className="border-border">
                    <TableCell>
                      <div>
                        <div className="font-medium text-foreground">{inventoryData.name || 'Unknown Item'}</div>
                        <div className="text-sm text-muted-foreground">{inventoryData.part_number || 'N/A'}</div>
                        <Badge className="mt-1 bg-blue-500/10 text-blue-400 border-blue-500/20">
                          {inventoryData.category || 'N/A'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="font-medium">{item.location_name}</div>
                        {item.confirmation_notes && (
                          <div className="group relative">
                            <MessageCircle className="h-3 w-3 text-muted-foreground cursor-help" />
                            <div className="invisible group-hover:visible absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-popover border border-border rounded shadow-lg max-w-xs z-10">
                              {item.confirmation_notes}
                            </div>
                          </div>
                        )}
                      </div>
                      {item.verified_at && (
                        <div className="text-xs text-muted-foreground">
                          Last checked: {new Date(item.verified_at).toLocaleDateString()}
                          {item.verified_by && <span> by {item.verified_by}</span>}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold">{item.system_quantity}</span>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        placeholder="Count..."
                        value={item.physical_count || ""}
                        onChange={(e) => onPhysicalCountChange(item.id, e.target.value)}
                        className="w-20 bg-background border-border"
                        disabled={item.is_verified || readonly}
                      />
                    </TableCell>
                    <TableCell>
                      {item.is_verified ? (
                        <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        getDiscrepancyBadge(item.discrepancy_type)
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => handleConfirmLocation(item)}
                        disabled={item.physical_count === undefined || item.physical_count === null || readonly}
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                      >
                        <MapPin className="h-3 w-3 mr-1" />
                        {item.is_verified ? "Re-confirm" : "Confirm Location"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Enhanced Confirmation Dialog with Smart Features */}
      {confirmationDialog.item && (
        <LocationConfirmationDialog
          isOpen={confirmationDialog.isOpen}
          onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, isOpen: open }))}
          item={{
            id: parseInt(confirmationDialog.item.id),
            name: (confirmationDialog.item as any).inventory_items?.name || 'Unknown Item',
            partNumber: (confirmationDialog.item as any).inventory_items?.part_number || '',
            category: (confirmationDialog.item as any).inventory_items?.category || '',
            description: (confirmationDialog.item as any).inventory_items?.description || '',
            stockLocations: []
          }}
          location={{
            locationId: confirmationDialog.item.location_id,
            locationName: confirmationDialog.item.location_name,
            quantity: confirmationDialog.item.system_quantity,
            lowStockThreshold: 10,
            isVerified: confirmationDialog.item.is_verified,
            physicalCount: confirmationDialog.item.physical_count,
            lastChecked: confirmationDialog.item.verified_at,
            confirmationNotes: confirmationDialog.item.confirmation_notes,
            confirmedBy: confirmationDialog.item.verified_by
          }}
          onConfirm={handleConfirmationSubmit}
        />
      )}
    </>
  );
};