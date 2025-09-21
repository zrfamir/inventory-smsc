import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, TrendingUp, TrendingDown, Check, X } from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";

interface DiscrepancyResolutionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: ChecklistItem;
  onResolve: (resolution: DiscrepancyResolution) => Promise<void>;
  availableReasons: string[];
}

export interface DiscrepancyResolution {
  action: 'adjust' | 'ignore' | 'recount';
  adjustedQuantity?: number;
  reason: string;
  notes: string;
  requiresApproval?: boolean;
}

export const DiscrepancyResolutionDialog = ({
  isOpen,
  onOpenChange,
  item,
  onResolve,
  availableReasons
}: DiscrepancyResolutionDialogProps) => {
  const [action, setAction] = useState<'adjust' | 'ignore' | 'recount'>('adjust');
  const [adjustedQuantity, setAdjustedQuantity] = useState(item.physical_count?.toString() || '');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inventoryData = (item as any).inventory_items || {};
  const discrepancy = (item.physical_count || 0) - item.system_quantity;
  const discrepancyAbs = Math.abs(discrepancy);
  const isMajorDiscrepancy = discrepancyAbs > 2;

  const getDiscrepancyInfo = () => {
    if (discrepancy === 0) {
      return {
        type: 'none',
        icon: Check,
        color: 'text-green-400 bg-green-500/10 border-green-500/30',
        label: 'Perfect Match'
      };
    }

    const isMajor = discrepancyAbs > 2;
    return {
      type: isMajor ? 'major' : 'minor',
      icon: discrepancy > 0 ? TrendingUp : TrendingDown,
      color: isMajor 
        ? 'text-red-400 bg-red-500/10 border-red-500/30'
        : 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
      label: isMajor ? 'Major Discrepancy' : 'Minor Discrepancy'
    };
  };

  const discrepancyInfo = getDiscrepancyInfo();
  const DiscrepancyIcon = discrepancyInfo.icon;

  const handleSubmit = async () => {
    if (!reason.trim()) return;

    setIsSubmitting(true);
    try {
      const resolution: DiscrepancyResolution = {
        action,
        adjustedQuantity: action === 'adjust' ? parseInt(adjustedQuantity) : undefined,
        reason: reason.trim(),
        notes: notes.trim(),
        requiresApproval: isMajorDiscrepancy && action === 'adjust'
      };

      await onResolve(resolution);
      onOpenChange(false);
      
      // Reset form
      setAction('adjust');
      setAdjustedQuantity(item.physical_count?.toString() || '');
      setReason('');
      setNotes('');
    } catch (error) {
      console.error('Failed to resolve discrepancy:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = reason.trim().length > 0 && 
    (action !== 'adjust' || (adjustedQuantity.trim().length > 0 && !isNaN(parseInt(adjustedQuantity))));

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Resolve Inventory Discrepancy
          </DialogTitle>
          <DialogDescription>
            A difference has been detected between the system and physical count for this item.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Item Information */}
          <div className="bg-muted/30 rounded-lg p-4 border border-border/60">
            <h4 className="font-semibold text-foreground mb-2">{inventoryData.name}</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">System Count:</span>
                <div className="font-semibold text-lg">{item.system_quantity}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Physical Count:</span>
                <div className="font-semibold text-lg">{item.physical_count}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Difference:</span>
                <div className="flex items-center gap-2">
                  <DiscrepancyIcon className="h-4 w-4" />
                  <span className="font-semibold text-lg">
                    {discrepancy > 0 ? '+' : ''}{discrepancy}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <Badge className={discrepancyInfo.color}>
                {discrepancyInfo.label}
              </Badge>
            </div>
          </div>

          {/* Major Discrepancy Warning */}
          {isMajorDiscrepancy && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400 font-medium mb-2">
                <AlertTriangle className="h-4 w-4" />
                Major Discrepancy Detected
              </div>
              <p className="text-sm text-red-300">
                This discrepancy exceeds the threshold and will require management approval before 
                the system inventory is adjusted.
              </p>
            </div>
          )}

          {/* Resolution Action */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Resolution Action</Label>
            <div className="grid grid-cols-1 gap-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="adjust"
                  checked={action === 'adjust'}
                  onChange={(e) => setAction(e.target.value as any)}
                  className="w-4 h-4 text-accent"
                />
                <div className="flex-1">
                  <div className="font-medium">Adjust System Inventory</div>
                  <div className="text-sm text-muted-foreground">
                    Update the system quantity to match the physical count
                  </div>
                </div>
              </label>
              
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="ignore"
                  checked={action === 'ignore'}
                  onChange={(e) => setAction(e.target.value as any)}
                  className="w-4 h-4 text-accent"
                />
                <div className="flex-1">
                  <div className="font-medium">Accept Discrepancy</div>
                  <div className="text-sm text-muted-foreground">
                    Keep the system quantity unchanged and document the difference
                  </div>
                </div>
              </label>
              
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  value="recount"
                  checked={action === 'recount'}
                  onChange={(e) => setAction(e.target.value as any)}
                  className="w-4 h-4 text-accent"
                />
                <div className="flex-1">
                  <div className="font-medium">Mark for Recount</div>
                  <div className="text-sm text-muted-foreground">
                    Flag this item to be recounted later
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Adjusted Quantity (only for adjust action) */}
          {action === 'adjust' && (
            <div className="space-y-2">
              <Label htmlFor="adjustedQuantity">New System Quantity</Label>
              <Input
                id="adjustedQuantity"
                type="number"
                value={adjustedQuantity}
                onChange={(e) => setAdjustedQuantity(e.target.value)}
                placeholder="Enter the correct quantity"
                className="bg-background/60"
              />
            </div>
          )}

          {/* Reason Selection */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Discrepancy *</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="bg-background/60">
                <SelectValue placeholder="Select or type a reason" />
              </SelectTrigger>
              <SelectContent>
                {availableReasons.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
                <SelectItem value="Damaged items">Damaged items</SelectItem>
                <SelectItem value="Missing items">Missing items</SelectItem>
                <SelectItem value="Counting error">Counting error</SelectItem>
                <SelectItem value="System error">System error</SelectItem>
                <SelectItem value="Theft/Loss">Theft/Loss</SelectItem>
                <SelectItem value="Found items">Found items</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
            {reason === 'Other' && (
              <Input
                placeholder="Please specify the reason"
                value={reason === 'Other' ? '' : reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-2 bg-background/60"
              />
            )}
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional context or details..."
              className="bg-background/60"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="bg-accent hover:bg-accent/90"
          >
            {isSubmitting ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
            ) : (
              <Check className="h-4 w-4 mr-2" />
            )}
            {isMajorDiscrepancy && action === 'adjust' ? 'Submit for Approval' : 'Resolve Discrepancy'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};