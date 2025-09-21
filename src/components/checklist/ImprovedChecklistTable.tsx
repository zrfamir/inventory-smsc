import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  MapPin, 
  AlertTriangle, 
  Search, 
  Filter,
  Package,
  Clock,
  Edit3,
  Check,
  X
} from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";
import { LocationEditDialog } from "./LocationEditDialog";
import { SmartDiscrepancyInput } from "./SmartDiscrepancyInput";
import { locationService } from "@/services/cache/locationService";

interface ImprovedChecklistTableProps {
  items: ChecklistItem[];
  onPhysicalCountChange: (itemId: string, count: string) => void;
  onVerifyLocation: (itemId: string, notes?: string, discrepancyReason?: string) => void;
  onLocationUpdate: (itemId: string, newLocation: string, newSubLocation?: string) => void;
  readonly?: boolean;
}

export const ImprovedChecklistTable = ({ 
  items, 
  onPhysicalCountChange, 
  onVerifyLocation,
  onLocationUpdate,
  readonly = false 
}: ImprovedChecklistTableProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [editingLocation, setEditingLocation] = useState<{
    item: ChecklistItem;
    isOpen: boolean;
  } | null>(null);
  const [confirmingItems, setConfirmingItems] = useState<Set<string>>(new Set());
  const [allLocations, setAllLocations] = useState(locationService.getLocations());

  // Subscribe to location changes
  useEffect(() => {
    const unsubscribe = locationService.subscribe(setAllLocations);
    return unsubscribe;
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = items.length;
    const verified = items.filter(item => item.is_verified).length;
    const pending = total - verified;
    const discrepancies = items.filter(item => 
      item.physical_count !== null && item.physical_count !== item.system_quantity
    ).length;
    
    return { total, verified, pending, discrepancies };
  }, [items]);

  // Filter and group items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const inventoryData = (item as any).inventory_items || {};
      const matchesSearch = 
        inventoryData.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inventoryData.part_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location_name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = 
        statusFilter === "all" ||
        (statusFilter === "verified" && item.is_verified) ||
        (statusFilter === "pending" && !item.is_verified) ||
        (statusFilter === "discrepancy" && item.physical_count !== null && item.physical_count !== item.system_quantity);

      const matchesLocation = 
        locationFilter === "all" || item.location_name === locationFilter;

      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [items, searchTerm, statusFilter, locationFilter]);

  // Group items by location
  const groupedItems = useMemo(() => {
    const groups = filteredItems.reduce((acc, item) => {
      const location = item.location_name;
      if (!acc[location]) {
        acc[location] = [];
      }
      acc[location].push(item);
      return acc;
    }, {} as Record<string, ChecklistItem[]>);

    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredItems]);

  const uniqueLocations = useMemo(() => {
    // Only use actual item locations from the database
    return Array.from(new Set(items.map(item => item.location_name).filter(location => location && location.trim() !== ''))).sort();
  }, [items]);

  const uniqueSubLocations = useMemo(() => {
    // Only get sub-locations from actual locations in the service
    return Array.from(new Set(allLocations.flatMap(location => location.subLocations))).sort();
  }, [allLocations]);

  const getStatusBadge = (item: ChecklistItem) => {
    if (item.is_verified) {
      return (
        <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
          <CheckCircle className="h-3 w-3 mr-1" />
          Verified
        </Badge>
      );
    }

    if (item.physical_count !== null && item.physical_count !== item.system_quantity) {
      const diff = Math.abs(item.system_quantity - item.physical_count);
      const isMajor = diff > 2;
      return (
        <Badge className={isMajor ? 
          "bg-red-500/10 text-red-400 border-red-500/20" : 
          "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
        }>
          <AlertTriangle className="h-3 w-3 mr-1" />
          {isMajor ? "Major Diff" : "Minor Diff"}
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="border-border">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const handleQuickVerify = async (item: ChecklistItem) => {
    setConfirmingItems(prev => new Set([...prev, item.id]));
    try {
      await onVerifyLocation(item.id);
    } finally {
      setConfirmingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(item.id);
        return newSet;
      });
    }
  };

  const handleLocationEdit = (item: ChecklistItem) => {
    setEditingLocation({ item, isOpen: true });
  };

  const handleLocationUpdate = (newLocation: string, newSubLocation?: string) => {
    if (editingLocation?.item) {
      onLocationUpdate(editingLocation.item.id, newLocation, newSubLocation);
      setEditingLocation(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Checklist Progress</CardTitle>
            <div className="text-sm text-muted-foreground">
              {stats.verified} of {stats.total} items verified
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={(stats.verified / stats.total) * 100} className="h-2" />
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total Items</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">{stats.verified}</div>
              <div className="text-xs text-muted-foreground">Verified</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-500">{stats.discrepancies}</div>
              <div className="text-xs text-muted-foreground">Discrepancies</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                 <Input
                   placeholder="Search items, part numbers, or locations..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   onKeyDown={(e) => {
                     if (e.key === 'Enter') {
                       e.preventDefault();
                     }
                   }}
                   className="pl-10 bg-background border-border"
                 />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="discrepancy">Discrepancies</SelectItem>
                </SelectContent>
              </Select>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <MapPin className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {uniqueLocations.map(location => (
                    <SelectItem key={location} value={location}>{location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grouped Items Display */}
      <div className="space-y-4">
        {groupedItems.map(([location, locationItems]) => (
          <Card key={location} className="bg-card border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-accent" />
                  <CardTitle className="text-lg">{location}</CardTitle>
                  <Badge variant="outline" className="border-border">
                    {locationItems.length} items
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {locationItems.filter(item => item.is_verified).length} / {locationItems.length} verified
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {locationItems.map((item) => {
                  const inventoryData = (item as any).inventory_items || {};
                  const isConfirming = confirmingItems.has(item.id);
                  
                  return (
                     <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors">
                       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                         <div className="flex-1 min-w-0">
                           <div className="flex items-start gap-3">
                             <Package className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                             <div className="flex-1 min-w-0">
                               <h3 className="font-medium text-foreground truncate">
                                 {inventoryData.name || 'Unknown Item'}
                               </h3>
                               <p className="text-sm text-muted-foreground">
                                 {inventoryData.part_number || 'N/A'}
                               </p>
                               <div className="flex items-center gap-2 mt-1">
                                 <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                                   {inventoryData.category || 'N/A'}
                                 </Badge>
                                 {getStatusBadge(item)}
                               </div>
                               {/* Sub-location display */}
                               {inventoryData.sub_location && (
                                 <div className="flex items-center gap-1 mt-1">
                                   <MapPin className="h-3 w-3 text-muted-foreground" />
                                   <span className="text-xs text-muted-foreground">
                                     {item.location_name} › {inventoryData.sub_location}
                                   </span>
                                 </div>
                               )}
                             </div>
                           </div>
                         </div>

                         <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                           {/* Counts - Stack on mobile, inline on desktop */}
                           <div className="flex gap-4 min-w-0">
                             <div className="text-center">
                               <div className="text-xs text-muted-foreground">System</div>
                               <div className="font-semibold text-lg">{item.system_quantity}</div>
                             </div>
                             
                              {/* Physical Count Input */}
                              <div className="text-center">
                                <div className="text-xs text-muted-foreground">Physical</div>
                                <Input
                                  type="number"
                                  placeholder="Count"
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
                                  className="w-20 text-center bg-background border-border"
                                  disabled={item.is_verified || readonly}
                                />
                              </div>
                           </div>

                           {/* Actions */}
                           <div className="flex gap-2 ml-auto">
                             {!readonly && (
                               <>
                                 <Button
                                   size="sm"
                                   variant="outline"
                                   type="button"
                                   onClick={(e) => {
                                     e.preventDefault();
                                     handleLocationEdit(item);
                                   }}
                                   className="border-border hover:bg-muted whitespace-nowrap"
                                   title="Edit location and sub-location"
                                 >
                                   <Edit3 className="h-3 w-3 sm:mr-2" />
                                   <span className="hidden sm:inline">Edit Location</span>
                                 </Button>
                                 
                                 {item.physical_count !== undefined && item.physical_count !== null && (
                                   <Button
                                     size="sm"
                                     type="button"
                                     onClick={(e) => {
                                       e.preventDefault();
                                       handleQuickVerify(item);
                                     }}
                                     disabled={isConfirming}
                                     className="bg-accent text-accent-foreground hover:bg-accent/90 whitespace-nowrap"
                                     title="Verify count and location"
                                   >
                                     {isConfirming ? (
                                       <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                     ) : (
                                       <>
                                         <Check className="h-3 w-3 sm:mr-2" />
                                         <span className="hidden sm:inline">Verify</span>
                                       </>
                                     )}
                                   </Button>
                                 )}
                               </>
                             )}
                           </div>
                         </div>
                       </div>

                      {/* Additional Info */}
                      {(item.confirmation_notes || item.discrepancy_reason) && (
                        <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border">
                          {item.confirmation_notes && (
                            <p className="text-sm text-muted-foreground">
                              <strong>Notes:</strong> {item.confirmation_notes}
                            </p>
                          )}
                          {item.discrepancy_reason && (
                            <p className="text-sm text-muted-foreground mt-1">
                              <strong>Discrepancy Reason:</strong> {item.discrepancy_reason}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Location Edit Dialog */}
      {editingLocation && (
        <LocationEditDialog
          isOpen={editingLocation.isOpen}
          onOpenChange={(open) => setEditingLocation(open ? editingLocation : null)}
          item={editingLocation.item}
          currentLocation={editingLocation.item.location_name}
          currentSubLocation={(editingLocation.item as any).inventory_items?.sub_location || ""}
          availableLocations={uniqueLocations}
          availableSubLocations={uniqueSubLocations}
          onLocationUpdate={handleLocationUpdate}
        />
      )}

      {/* Empty State */}
      {filteredItems.length === 0 && (
        <Card className="bg-muted/30 border-dashed border-2 border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No Items Found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm || statusFilter !== "all" || locationFilter !== "all" 
                ? "Try adjusting your search or filters" 
                : "No checklist items available"
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};