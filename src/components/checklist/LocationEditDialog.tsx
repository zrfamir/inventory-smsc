import { useState, useMemo, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MapPin, Package, AlertTriangle, Plus } from "lucide-react";
import { ChecklistItem } from "@/types/database-checklist";
import { locationService } from "@/services/cache/locationService";

interface LocationEditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: ChecklistItem;
  currentLocation: string;
  currentSubLocation?: string;
  availableLocations: string[];
  availableSubLocations: string[];
  onLocationUpdate: (newLocation: string, newSubLocation?: string) => void;
}

export const LocationEditDialog = ({
  isOpen,
  onOpenChange,
  item,
  currentLocation,
  currentSubLocation = "",
  availableLocations,
  availableSubLocations,
  onLocationUpdate
}: LocationEditDialogProps) => {
  const [selectedLocation, setSelectedLocation] = useState(currentLocation);
  const [selectedSubLocation, setSelectedSubLocation] = useState(currentSubLocation);
  const [newLocationName, setNewLocationName] = useState("");
  const [newSubLocationName, setNewSubLocationName] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [allLocations, setAllLocations] = useState(locationService.getLocations());

  // Subscribe to location service updates
  useEffect(() => {
    const unsubscribe = locationService.subscribe(setAllLocations);
    return unsubscribe;
  }, []);

  // Reset selectedSubLocation when location changes
  useEffect(() => {
    setSelectedSubLocation("");
  }, [selectedLocation]);

  const inventoryData = (item as any).inventory_items || {};

  // Filter sub-locations based on selected location
  const filteredSubLocations = useMemo(() => {
    const targetLocation = isCreatingNew ? newLocationName.trim() : selectedLocation;
    return locationService.getSubLocationsByName(targetLocation);
  }, [selectedLocation, newLocationName, isCreatingNew]);

  const handleConfirm = () => {
    const locationToUpdate = isCreatingNew ? newLocationName.trim() : selectedLocation;
    const subLocationToUpdate = isCreatingNew ? newSubLocationName.trim() : selectedSubLocation;
    
    if (locationToUpdate && (locationToUpdate !== currentLocation || subLocationToUpdate !== currentSubLocation)) {
      onLocationUpdate(locationToUpdate, subLocationToUpdate);
    }
    handleCancel();
  };

  const handleCancel = () => {
    setSelectedLocation(currentLocation);
    setSelectedSubLocation(currentSubLocation);
    setNewLocationName("");
    setNewSubLocationName("");
    setIsCreatingNew(false);
    onOpenChange(false);
  };

  const hasChanges = isCreatingNew ? 
    (newLocationName.trim() !== "" && newLocationName.trim() !== currentLocation) ||
    (newSubLocationName.trim() !== currentSubLocation) :
    selectedLocation !== currentLocation || selectedSubLocation !== currentSubLocation;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" />
            Edit Item Location
          </DialogTitle>
          <DialogDescription>
            Update the physical location for this inventory item
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Item Information */}
          <div className="p-4 bg-muted/30 rounded-lg border border-border">
            <div className="flex items-start gap-3">
              <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{inventoryData.name || 'Unknown Item'}</h3>
                <p className="text-sm text-muted-foreground">{inventoryData.part_number || 'N/A'}</p>
                <Badge className="mt-1 bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                  {inventoryData.category || 'N/A'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Current Location */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">Current Location</Label>
            <div className="p-3 bg-muted/30 rounded-lg border border-border">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">{currentLocation}</span>
                {currentSubLocation && (
                  <>
                    <span className="text-muted-foreground">›</span>
                    <span className="text-sm text-muted-foreground">{currentSubLocation}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Location Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">New Location</Label>
            
            {!isCreatingNew ? (
              <div className="space-y-3">
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="bg-background border-border">
                    <SelectValue placeholder="Select a location" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border z-50">
                    {availableLocations.length > 0 ? (
                      availableLocations.map(location => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="" disabled>
                        No locations available
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreatingNew(true)}
                  className="w-full border-dashed border-border hover:bg-muted"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Location
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Input
                  value={newLocationName}
                  onChange={(e) => setNewLocationName(e.target.value)}
                  placeholder="Enter new location name..."
                  className="bg-background border-border"
                  autoFocus
                />
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsCreatingNew(false);
                      setNewLocationName("");
                      setNewSubLocationName("");
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsCreatingNew(false)}
                    disabled={!newLocationName.trim()}
                    className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    Use This Location
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Sub-Location Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Sub-Location (Optional)</Label>
            
            {!isCreatingNew ? (
              <Select 
                value={selectedSubLocation || "none"} 
                onValueChange={(value) => setSelectedSubLocation(value === "none" ? "" : value)}
                disabled={!selectedLocation || filteredSubLocations.length === 0}
              >
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder={
                    !selectedLocation 
                      ? "Select a location first" 
                      : filteredSubLocations.length === 0 
                        ? "No sub-locations available"
                        : "Select a sub-location (optional)"
                  } />
                </SelectTrigger>
                <SelectContent className="bg-background border-border z-50">
                  <SelectItem value="none">None</SelectItem>
                  {filteredSubLocations.map(subLocation => (
                    <SelectItem key={subLocation} value={subLocation}>
                      {subLocation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={newSubLocationName}
                onChange={(e) => setNewSubLocationName(e.target.value)}
                placeholder="Enter sub-location (optional)..."
                className="bg-background border-border"
              />
            )}
            
            {!isCreatingNew && selectedLocation && filteredSubLocations.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No sub-locations available for "{selectedLocation}". You can create one by editing the location settings.
              </p>
            )}
          </div>

          {/* Warning for location change */}
          {hasChanges && (
            <div className="p-3 rounded-lg border bg-yellow-500/10 border-yellow-500/20 text-yellow-500 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">Location Change</p>
                <p className="text-xs opacity-90">
                  This will update the item's location in the system. Make sure the physical item has been moved to the new location.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={!hasChanges}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <MapPin className="h-4 w-4 mr-2" />
            Update Location
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};