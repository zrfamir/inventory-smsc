import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Package, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Edit3, 
  Check, 
  Hash,
  Building,
  RotateCcw
} from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";

interface ModernChecklistItemProps {
  item: ChecklistItem;
  onPhysicalCountChange: (itemId: string, count: string) => void;
  onVerifyLocation: (itemId: string, notes?: string, discrepancyReason?: string) => void;
  onLocationEdit: (item: ChecklistItem) => void;
  onUnverify?: (itemId: string) => void;
  readonly?: boolean;
}

export const ModernChecklistItem = ({
  item,
  onPhysicalCountChange,
  onVerifyLocation,
  onLocationEdit,
  onUnverify,
  readonly = false
}: ModernChecklistItemProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUnverifying, setIsUnverifying] = useState(false);
  const inventoryData = (item as any).inventory_items || {};
  
  const getStatusInfo = () => {
    if (item.is_verified) {
      return {
        status: 'verified',
        color: 'text-green-400 bg-green-500/10 border-green-500/30',
        icon: CheckCircle2,
        label: 'Verified'
      };
    }

    if (item.physical_count !== null && item.physical_count !== item.system_quantity) {
      const diff = Math.abs(item.system_quantity - item.physical_count);
      const isMajor = diff > 2;
      return {
        status: isMajor ? 'major-discrepancy' : 'minor-discrepancy',
        color: isMajor ? 'text-red-400 bg-red-500/10 border-red-500/30' : 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
        icon: AlertTriangle,
        label: isMajor ? 'Major Diff' : 'Minor Diff'
      };
    }

    return {
      status: 'pending',
      color: 'text-muted-foreground bg-muted/30 border-border',
      icon: Clock,
      label: 'Pending'
    };
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  const handleQuickVerify = async () => {
    setIsVerifying(true);
    try {
      await onVerifyLocation(item.id);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUnverify = async () => {
    if (!onUnverify) return;
    setIsUnverifying(true);
    try {
      await onUnverify(item.id);
    } finally {
      setIsUnverifying(false);
    }
  };

  const canVerify = item.physical_count !== undefined && item.physical_count !== null && !item.is_verified && !readonly;
  const canUnverify = item.is_verified && onUnverify && !readonly;

  return (
    <Card className="group hover:shadow-md transition-all duration-200 border-border/60 bg-card/40 backdrop-blur-sm">
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3 mb-3">
              <div className="bg-accent/10 p-2 rounded-lg">
                <Package className="h-5 w-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg text-foreground truncate mb-1">
                  {inventoryData.name || 'Unknown Item'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {inventoryData.part_number && (
                    <Badge variant="outline" className="bg-muted/30 border-border/60 text-muted-foreground">
                      <Hash className="h-3 w-3 mr-1" />
                      {inventoryData.part_number}
                    </Badge>
                  )}
                  {inventoryData.category && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">
                      <Building className="h-3 w-3 mr-1" />
                      {inventoryData.category}
                    </Badge>
                  )}
                </div>
                
                {/* Location */}
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{item.location_name}</span>
                  {inventoryData.sub_location && (
                    <>
                      <span className="text-muted-foreground/60">›</span>
                      <span>{inventoryData.sub_location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <Badge className={`${statusInfo.color} font-medium px-3 py-1 shrink-0`}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {statusInfo.label}
          </Badge>
        </div>

        {/* Counts and Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* System Count */}
          <div className="text-center">
            <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
              System Count
            </div>
            <div className="text-2xl font-bold text-foreground bg-muted/30 rounded-lg py-2 px-3">
              {item.system_quantity}
            </div>
          </div>

          {/* Physical Count Input */}
          <div className="text-center">
            <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
              Physical Count
            </div>
            <Input
              type="number"
              placeholder="Enter count"
              value={item.physical_count || ""}
              onChange={(e) => {
                e.preventDefault();
                onPhysicalCountChange(item.id, e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onBlur={(e) => {
                e.preventDefault();
              }}
              className="text-center text-lg font-semibold bg-background/60 border-border/60 focus:border-accent/60 transition-all"
              disabled={readonly}
            />
          </div>

          {/* Difference */}
          <div className="text-center">
            <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wide">
              Difference
            </div>
            <div className={`text-lg font-semibold py-2 px-3 rounded-lg ${
              item.physical_count === null || item.physical_count === undefined
                ? 'text-muted-foreground bg-muted/30'
                : item.physical_count === item.system_quantity
                ? 'text-green-400 bg-green-500/10'
                : 'text-red-400 bg-red-500/10'
            }`}>
              {item.physical_count === null || item.physical_count === undefined
                ? '—'
                : (item.physical_count - item.system_quantity > 0 ? '+' : '') + (item.physical_count - item.system_quantity)
              }
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {!readonly && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onLocationEdit(item)}
                  className="border-border/60 hover:bg-muted/60 transition-colors"
                >
                  <Edit3 className="h-3 w-3 mr-2" />
                  Edit Location
                </Button>
                
                {canVerify && (
                  <Button
                    onClick={handleQuickVerify}
                    disabled={isVerifying}
                    size="sm"
                    className="bg-accent/90 hover:bg-accent text-accent-foreground font-medium transition-all shadow-sm hover:shadow-md"
                  >
                    {isVerifying ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    ) : (
                      <Check className="h-3 w-3 mr-2" />
                    )}
                    Verify
                  </Button>
                )}

                {canUnverify && (
                  <Button
                    onClick={handleUnverify}
                    disabled={isUnverifying}
                    variant="outline"
                    size="sm"
                    className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 transition-colors animate-fade-in"
                  >
                    {isUnverifying ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    ) : (
                      <RotateCcw className="h-3 w-3 mr-2" />
                    )}
                    Re-verify
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Notes */}
        {(item.confirmation_notes || item.discrepancy_reason) && (
          <div className="mt-4 p-4 bg-muted/20 rounded-lg border border-border/30">
            {item.confirmation_notes && (
              <div className="text-sm">
                <span className="font-medium text-foreground">Notes: </span>
                <span className="text-muted-foreground">{item.confirmation_notes}</span>
              </div>
            )}
            {item.discrepancy_reason && (
              <div className="text-sm mt-1">
                <span className="font-medium text-foreground">Discrepancy Reason: </span>
                <span className="text-muted-foreground">{item.discrepancy_reason}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};