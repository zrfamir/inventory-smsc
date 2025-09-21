import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PackagePlus, MapPin, AlertCircle, RotateCcw, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { inventoryDataService, type InventoryItem, type Location } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { useToast } from "@/hooks/use-toast";
import { CheckedOutItemSearch } from "./CheckedOutItemSearch";

interface ModernCheckInFormProps {
  onTransactionComplete: (itemName: string, quantity: number) => void;
}

export const ModernCheckInForm = ({ onTransactionComplete }: ModernCheckInFormProps) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [quantity, setQuantity] = useState("");
  const [user, setUser] = useState("");
  const [reason, setReason] = useState("");
  const [useOriginalLocation, setUseOriginalLocation] = useState(true);
  const [newLocation, setNewLocation] = useState("");
  const [newSubLocation, setNewSubLocation] = useState("none");
  const [locations, setLocations] = useState<Location[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Load available locations
  useEffect(() => {
    setLocations(inventoryDataService.getLocations());
    const unsubscribe = inventoryDataService.subscribeToLocations(setLocations);
    return () => unsubscribe();
  }, []);

  const resetForm = useCallback(() => {
    setQuantity("");
    setUser("");
    setReason("");
    setSelectedItem(null);
    setUseOriginalLocation(true);
    setNewLocation("");
    setNewSubLocation("none");
    setIsSubmitting(false);
  }, []);

  // Handle toggle change with proper state management
  const handleLocationToggleChange = useCallback((checked: boolean) => {
    setUseOriginalLocation(!checked);
    if (checked) {
      // Clear location fields when enabling different location
      setNewLocation("");
      setNewSubLocation("none");
    }
  }, []);

  // Get available sub-locations for selected location
  const getAvailableSubLocations = useCallback(() => {
    if (!newLocation) return [];
    const selectedLocationObj = locations.find(loc => loc.id === newLocation);
    return selectedLocationObj?.subLocations || [];
  }, [locations, newLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    if (!selectedItem || !quantity || !user) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Validate location selection if not using original location
    if (!useOriginalLocation && !newLocation) {
      toast({
        title: "Missing Location",
        description: "Please select a location for the returned item.",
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

    setIsSubmitting(true);

    try {
      // Determine the final location and subLocation
      let finalLocation = selectedItem.location;
      let finalSubLocation = selectedItem.subLocation;
      
      if (!useOriginalLocation) {
        const selectedLocationObj = locations.find(loc => loc.id === newLocation);
        finalLocation = selectedLocationObj?.name || newLocation;
        finalSubLocation = newSubLocation === "none" ? undefined : newSubLocation;
      }

      // Update the item with new quantity and location (if changed)
      const updatedItem = {
        ...selectedItem,
        quantity: selectedItem.quantity + quantityNum,
        location: finalLocation,
        subLocation: finalSubLocation
      };
      inventoryDataService.updateItem(updatedItem);

      // Log the transaction
      inventoryLogService.addLogEntry({
        itemId: selectedItem.itemId,
        itemName: selectedItem.name,
        action: 'check-in',
        quantity: quantityNum,
        user: user,
        reason: reason || `Manual check-in of ${quantityNum} units (${useOriginalLocation ? 'returned to original location' : 'moved to new location'})`,
        location: finalLocation,
        subLocation: finalSubLocation
      });

      const locationMsg = useOriginalLocation 
        ? `to original location (${finalLocation}${finalSubLocation ? ` - ${finalSubLocation}` : ''})`
        : `to new location (${finalLocation}${finalSubLocation ? ` - ${finalSubLocation}` : ''})`;

      toast({
        title: "Check In Complete",
        description: `${quantityNum} units of ${selectedItem.name} returned ${locationMsg}`,
      });

      onTransactionComplete(selectedItem.name, quantityNum);
      resetForm();
    } catch (error) {
      console.error('Check-in error:', error);
      toast({
        title: "Check In Failed",
        description: "An error occurred while processing the check-in.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Item Search Section */}
      <CheckedOutItemSearch 
        selectedItem={selectedItem}
        onItemSelect={setSelectedItem}
      />

      {/* Check-in Form */}
      {selectedItem && (
        <Card className="border-success/20 bg-gradient-to-br from-success/5 to-transparent">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-success/10 rounded-lg">
                <PackagePlus className="h-5 w-5 text-success" />
              </div>
              <div>
                <span className="text-lg">Return Item to Inventory</span>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {selectedItem.itemId}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {selectedItem.name}
                  </span>
                </div>
              </div>
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Transaction Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity" className="text-sm font-medium">
                    Quantity to Return *
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    className="h-11"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="user" className="text-sm font-medium">
                    Your Name *
                  </Label>
                  <Input
                    id="user"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="Enter your name"
                    className="h-11"
                    required
                  />
                </div>
              </div>

              {/* Reason Field */}
              <div className="space-y-2">
                <Label htmlFor="reason" className="text-sm font-medium">
                  Reason (Optional)
                </Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Optional: Add notes about this return..."
                  rows={2}
                  className="resize-none"
                />
              </div>

              {/* Location Selection */}
              <div className="space-y-4 p-6 bg-card/50 rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Return Location</h3>
                </div>
                
                {/* Original Location Display */}
                <div className="p-4 bg-muted/50 rounded-lg border border-border/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Original Location</p>
                      <p className="text-sm text-muted-foreground">
                        {inventoryDataService.getLocationName(selectedItem.location)}
                        {selectedItem.subLocation && ` - ${selectedItem.subLocation}`}
                      </p>
                    </div>
                    {useOriginalLocation && (
                      <CheckCircle className="h-5 w-5 text-success" />
                    )}
                  </div>
                </div>

                {/* Location Toggle */}
                <div className="flex items-start gap-4 p-4 bg-background/50 rounded-lg border border-border/50">
                  <Switch
                    id="location-toggle"
                    checked={!useOriginalLocation}
                    onCheckedChange={handleLocationToggleChange}
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-1">
                    <Label htmlFor="location-toggle" className="text-sm font-medium cursor-pointer">
                      Return to different location
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Enable this to return the item to a different location than where it was originally checked out from
                    </p>
                  </div>
                </div>

                {/* New Location Selection */}
                {!useOriginalLocation && (
                  <div className="space-y-4 p-4 bg-warning/5 rounded-lg border border-warning/20">
                    <Alert className="border-warning/30">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-sm">
                        <strong>Location Change:</strong> The item will be returned to a different location than its original checkout location.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="new-location" className="text-sm font-medium">
                          New Location *
                        </Label>
                        <Select
                          value={newLocation}
                          onValueChange={(value) => {
                            setNewLocation(value);
                            setNewSubLocation("none"); // Reset sub-location when location changes
                          }}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select new location" />
                          </SelectTrigger>
                          <SelectContent>
                            {locations.map((location) => (
                              <SelectItem key={location.id} value={location.id}>
                                {location.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="new-sub-location" className="text-sm font-medium">
                          Sub-Location
                        </Label>
                        <Select
                          value={newSubLocation}
                          onValueChange={setNewSubLocation}
                          disabled={!newLocation || getAvailableSubLocations().length === 0}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue 
                              placeholder={
                                !newLocation 
                                  ? "Select location first" 
                                  : getAvailableSubLocations().length === 0 
                                    ? "No sub-locations available"
                                    : "Select sub-location (optional)"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {getAvailableSubLocations().map((subLocation) => (
                              <SelectItem key={subLocation} value={subLocation}>
                                {subLocation}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          {!newLocation 
                            ? "Select a location to see available sub-locations"
                            : getAvailableSubLocations().length === 0 
                              ? "No sub-locations configured for this location"
                              : "Sub-locations help organize items within the location"
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={resetForm}
                  disabled={isSubmitting}
                  className="flex-1 h-11"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-11 bg-success text-success-foreground hover:bg-success/90"
                >
                  <PackagePlus className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Processing..." : "Check In"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};