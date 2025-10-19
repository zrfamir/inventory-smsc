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
    <Card className="group relative overflow-hidden hover:shadow-xl transition-all duration-300 border-border/40 bg-gradient-to-br from-card/60 to-card/30 backdrop-blur-sm animate-fade-in">
      {/* Status indicator bar */}
      <div className={`absolute top-0 left-0 w-1 h-full ${
        item.is_verified ? 'bg-gradient-to-b from-green-500 to-green-600' :
        statusInfo.status === 'major-discrepancy' ? 'bg-gradient-to-b from-red-500 to-red-600' :
        statusInfo.status === 'minor-discrepancy' ? 'bg-gradient-to-b from-yellow-500 to-yellow-600' :
        'bg-gradient-to-b from-muted to-muted-foreground/30'
      }`} />
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3 mb-3">
              <div className="bg-gradient-to-br from-accent/20 to-accent/10 p-3 rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                <Package className="h-6 w-6 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-xl text-foreground truncate mb-2 group-hover:text-accent transition-colors">
                  {inventoryData.name || 'Unknown Item'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {inventoryData.part_number && (
                    <Badge variant="outline" className="bg-gradient-to-r from-muted/40 to-muted/20 border-border/40 text-foreground font-medium hover-scale">
                      <Hash className="h-3 w-3 mr-1.5" />
                      {inventoryData.part_number}
                    </Badge>
                  )}
                  {inventoryData.category && (
                    <Badge variant="outline" className="bg-gradient-to-r from-blue-500/15 to-blue-500/5 text-blue-400 border-blue-500/20 font-medium hover-scale">
                      <Building className="h-3 w-3 mr-1.5" />
                      {inventoryData.category}
                    </Badge>
                  )}
                  {inventoryData.brand && (
                    <Badge variant="outline" className="bg-gradient-to-r from-purple-500/15 to-purple-500/5 text-purple-400 border-purple-500/20 font-medium hover-scale">
                      {inventoryData.brand}
                    </Badge>
                  )}
                </div>
                
                {/* Location */}
                <div className="flex items-center gap-2 text-sm bg-muted/20 rounded-lg px-3 py-2 border border-border/30">
                  <MapPin className="h-4 w-4 text-accent shrink-0" />
                  <span className="font-medium text-foreground">{item.location_name}</span>
                  {inventoryData.sub_location && (
                    <>
                      <span className="text-muted-foreground/40">›</span>
                      <span className="text-muted-foreground">{inventoryData.sub_location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <Badge className={`${statusInfo.color} font-semibold px-4 py-2 text-sm shrink-0 shadow-sm hover:shadow-md transition-shadow`}>
            <StatusIcon className="h-4 w-4 mr-1.5" />
            {statusInfo.label}
          </Badge>
        </div>

        {/* Counts and Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-end">
          {/* System Count */}
          <div className="text-center group/card">
            <div className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">
              System Count
            </div>
            <div className="text-3xl font-black text-foreground bg-gradient-to-br from-muted/40 to-muted/20 rounded-xl py-3 px-4 border border-border/30 shadow-sm group-hover/card:shadow-md transition-all">
              {item.system_quantity}
            </div>
          </div>

          {/* Physical Count Input */}
          <div className="text-center group/input">
            <div className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">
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
              className="text-center text-xl font-bold bg-gradient-to-br from-background/80 to-background/60 border-2 border-accent/20 focus:border-accent/60 rounded-xl transition-all shadow-sm focus:shadow-lg h-[52px]"
              disabled={readonly}
            />
          </div>

          {/* Difference */}
          <div className="text-center group/diff">
            <div className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">
              Difference
            </div>
            <div className={`text-2xl font-black py-3 px-4 rounded-xl border-2 shadow-sm group-hover/diff:shadow-md transition-all ${
              item.physical_count === null || item.physical_count === undefined
                ? 'text-muted-foreground bg-muted/20 border-border/30'
                : item.physical_count === item.system_quantity
                ? 'text-green-500 bg-gradient-to-br from-green-500/20 to-green-500/10 border-green-500/30'
                : 'text-red-500 bg-gradient-to-br from-red-500/20 to-red-500/10 border-red-500/30 animate-pulse'
            }`}>
              {item.physical_count === null || item.physical_count === undefined
                ? '—'
                : (item.physical_count - item.system_quantity > 0 ? '+' : '') + (item.physical_count - item.system_quantity)
              }
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5">
            {!readonly && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onLocationEdit(item)}
                  className="border-border/40 hover:bg-accent/10 hover:border-accent/40 transition-all hover-scale font-medium"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Location
                </Button>
                
                {canVerify && (
                  <Button
                    onClick={handleQuickVerify}
                    disabled={isVerifying}
                    size="sm"
                    className="bg-gradient-to-r from-accent to-accent/90 hover:from-accent hover:to-accent text-accent-foreground font-bold transition-all shadow-md hover:shadow-xl hover-scale"
                  >
                    {isVerifying ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    ) : (
                      <Check className="h-4 w-4 mr-2" />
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
                    className="border-orange-500/40 text-orange-400 hover:bg-orange-500/15 hover:border-orange-500/60 transition-all animate-fade-in hover-scale font-medium"
                  >
                    {isUnverifying ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    ) : (
                      <RotateCcw className="h-4 w-4 mr-2" />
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
          <div className="mt-5 p-5 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/30 animate-fade-in">
            {item.confirmation_notes && (
              <div className="text-sm mb-2">
                <span className="font-bold text-foreground">Notes: </span>
                <span className="text-muted-foreground italic">{item.confirmation_notes}</span>
              </div>
            )}
            {item.discrepancy_reason && (
              <div className="text-sm">
                <span className="font-bold text-foreground">Discrepancy Reason: </span>
                <span className="text-muted-foreground italic">{item.discrepancy_reason}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};