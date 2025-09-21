import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, MapPin, Save, ArrowLeft, AlertCircle } from "lucide-react";
import { LocationSection } from "./LocationSection";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";
import { localMultiLocationInventoryService as multiLocationInventoryService } from "@/services/localStorage/localMultiLocationInventoryService";
import { type MultiLocationItem } from "@/types/multiLocationInventory";
import { type Location } from "@/types/inventory";

interface AddToExistingEditorProps {
  onSuccess: () => void;
  onCancel: () => void;
}

interface LocationEntry {
  id: string;
  location: string;
  subLocation: string;
  quantity: string;
  lowStockThreshold: string;
}

export const AddToExistingEditor = ({ onSuccess, onCancel }: AddToExistingEditorProps) => {
  const { toast } = useToast();
  const [step, setStep] = useState<'search' | 'add-location'>('search');
  const [searchId, setSearchId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [foundItem, setFoundItem] = useState<MultiLocationItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Location form data
  const [locations, setLocations] = useState<Location[]>([]);
  const [newLocation, setNewLocation] = useState({
    location: "",
    subLocation: "",
    quantity: "",
    lowStockThreshold: "5"
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load available locations
  useEffect(() => {
    setLocations(inventoryDataService.getLocations());
    const unsubscribe = inventoryDataService.subscribeToLocations(setLocations);
    return () => unsubscribe();
  }, []);

  const handleSearch = async () => {
    const inputId = searchId.trim();
    if (!inputId) {
      setSearchError("Please enter an Item ID to search");
      return;
    }

    setIsSearching(true);
    setSearchError("");

    try {
      // Search in multi-location inventory
      let foundItem = await multiLocationInventoryService.getItemByItemId(inputId);

      // Try case-insensitive match
      if (!foundItem) {
        const all = await multiLocationInventoryService.getAllItemsWithLocations();
        foundItem = all.find(i => i.template.itemId.toLowerCase() === inputId.toLowerCase()) || null;
      }

      // Fallback: check legacy inventory and migrate if needed
      if (!foundItem) {
        await inventoryDataService.ensureInitialized();
        const legacyItems = inventoryDataService
          .getAllItems()
          .filter(i => i.itemId?.toLowerCase() === inputId.toLowerCase());

        if (legacyItems.length > 0) {
          // Migrate legacy item to multi-location system
          const base = legacyItems[0];
          try {
            const template = await multiLocationInventoryService.createItemTemplate({
              itemId: base.itemId,
              name: base.name || base.partNumber || base.itemId,
              partNumber: base.partNumber,
              category: base.category || 'Stock',
              brand: base.brand,
              description: base.description,
              stockAlertEnabled: base.stockAlertEnabled ?? true,
            });

            // Create locations for legacy items
            for (const item of legacyItems) {
              await multiLocationInventoryService.createItemLocation({
                itemTemplateId: template.id,
                location: item.location,
                subLocation: item.subLocation,
                quantity: item.quantity,
                lowStockThreshold: item.lowStockThreshold,
              });
            }

            foundItem = await multiLocationInventoryService.getItemByItemId(base.itemId);
            if (foundItem) {
              toast({ 
                title: 'Item Migrated', 
                description: `Imported ${foundItem.template.name} from legacy inventory.` 
              });
            }
          } catch (error) {
            console.error('Migration error:', error);
          }
        }
      }

      if (foundItem) {
        setFoundItem(foundItem);
        setStep('add-location');
        toast({
          title: "Item Found",
          description: `Found ${foundItem.template.name} with ${foundItem.locations.length} existing location(s)`,
        });
      } else {
        setSearchError(`No item found with ID: ${searchId}`);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("An error occurred while searching for the item");
    } finally {
      setIsSearching(false);
    }
  };

  const validateLocationForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!newLocation.location) {
      newErrors.location = "Location is required";
    }

    if (!newLocation.quantity) {
      newErrors.quantity = "Quantity is required";
    } else if (isNaN(Number(newLocation.quantity)) || Number(newLocation.quantity) < 0) {
      newErrors.quantity = "Quantity must be a non-negative number";
    }

    if (newLocation.lowStockThreshold && (isNaN(Number(newLocation.lowStockThreshold)) || Number(newLocation.lowStockThreshold) < 0)) {
      newErrors.lowStockThreshold = "Threshold must be a non-negative number";
    }

    // Check for duplicate location
    if (foundItem && newLocation.location) {
      const isDuplicate = foundItem.locations.some(loc => 
        loc.location === newLocation.location && 
        (loc.subLocation || '') === (newLocation.subLocation || '')
      );
      if (isDuplicate) {
        newErrors.location = "This item already exists at this location";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddLocation = async () => {
    if (!validateLocationForm() || !foundItem) return;

    setIsLoading(true);
    try {
      // Find location name from location ID
      const selectedLocation = locations.find(loc => loc.id === newLocation.location);
      const locationName = selectedLocation?.name || newLocation.location;

      // Add new location to existing item
      await multiLocationInventoryService.createItemLocation({
        itemTemplateId: foundItem.template.id,
        location: locationName,
        subLocation: newLocation.subLocation || undefined,
        quantity: parseInt(newLocation.quantity),
        lowStockThreshold: parseInt(newLocation.lowStockThreshold) || 5,
      });

      // Update legacy inventory system for dashboard compatibility
      await inventoryDataService.addItem({
        itemId: foundItem.template.itemId,
        name: foundItem.template.name,
        partNumber: foundItem.template.partNumber,
        brand: foundItem.template.brand,
        category: foundItem.template.category,
        quantity: parseInt(newLocation.quantity),
        lowStockThreshold: parseInt(newLocation.lowStockThreshold) || 5,
        location: locationName,
        subLocation: newLocation.subLocation || undefined,
        description: foundItem.template.description,
      });

      toast({
        title: "Location Added",
        description: `Added ${foundItem.template.name} to ${locationName}${newLocation.subLocation ? ` - ${newLocation.subLocation}` : ''}`,
      });

      onSuccess();
    } catch (error) {
      console.error('Error adding location:', error);
      toast({
        title: "Error",
        description: "Failed to add item to location. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-3xl">
      {/* Header */}
      <div className="relative overflow-hidden rounded-xl border border-accent/20 bg-gradient-to-br from-accent/5 via-background to-accent/10 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-transparent opacity-50" />
        <div className="relative px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 rounded-xl blur-sm" />
                <div className="relative p-3 bg-accent/10 rounded-xl border border-accent/30 backdrop-blur-sm">
                  <MapPin className="h-6 w-6 text-accent" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold text-foreground tracking-tight">
                    Add to Existing Item
                  </h1>
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                  Add an existing item to a new location in your inventory system
                </p>
              </div>
            </div>
            <div className="flex-shrink-0">
              <Badge 
                variant="secondary" 
                className="bg-accent/15 text-accent border-accent/30 backdrop-blur-sm font-medium px-3 py-1 shadow-sm"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-accent mr-2 animate-pulse" />
                Add Location Mode
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Search for Item */}
      {step === 'search' && (
        <div className="glass-effect rounded-xl p-8 backdrop-blur-md border border-border/50 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                <Search className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="heading-secondary">Find Existing Item</h2>
                <p className="text-caption">Search for an existing item by its ID to add it to a new location</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              <Label htmlFor="searchId" className="text-body font-medium">Item ID</Label>
              <div className="flex gap-3">
                <Input
                  id="searchId"
                  value={searchId}
                  onChange={(e) => {
                    setSearchId(e.target.value);
                    if (searchError) setSearchError("");
                  }}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., A001, ARDUINO-001"
                  className="flex-1 input-modern focus:ring-primary/20 focus:border-primary/50"
                />
                <Button 
                  type="button" 
                  onClick={handleSearch}
                  disabled={isSearching || !searchId.trim()}
                  className="min-w-[120px] btn-primary-gradient"
                >
                  {isSearching ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </div>
            </div>

            {searchError && (
              <Alert variant="destructive" className="status-error rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{searchError}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-start pt-4 border-t border-border/30">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="border-border/50 hover:bg-muted/50 btn-modern"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Add Location */}
      {step === 'add-location' && foundItem && (
        <div className="space-y-xl">
          {/* Item Summary */}
          <div className="glass-effect rounded-xl p-6 backdrop-blur-md border border-border/50">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-success/10 rounded-lg border border-success/20">
                  <MapPin className="h-5 w-5 text-success" />
                </div>
                <div className="flex-1">
                  <h3 className="heading-secondary">Adding Location for: {foundItem.template.name}</h3>
                  <p className="text-caption mt-1">
                    <strong>ID:</strong> {foundItem.template.itemId} • 
                    <strong>Category:</strong> {foundItem.template.category} • 
                    <strong>Locations:</strong> {foundItem.locations.length} existing
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="text-body font-medium">Current Locations:</h4>
                <div className="grid gap-2">
                  {foundItem.locations.map((loc, index) => (
                    <div key={loc.id} className="glass-effect rounded-lg px-4 py-3 border border-border/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <MapPin className="h-4 w-4 text-accent" />
                          <div>
                            <span className="text-body font-medium">{loc.location}</span>
                            {loc.subLocation && <span className="text-caption ml-2">• {loc.subLocation}</span>}
                          </div>
                        </div>
                        <div className="text-caption">
                          <strong>Qty:</strong> {loc.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Add New Location Form */}
          <div className="glass-effect rounded-xl p-6 backdrop-blur-md border border-border/50 space-y-6">
            <div className="space-y-2">
              <h3 className="heading-secondary">Add New Location</h3>
              <p className="text-caption">Specify where this item should be added and in what quantity</p>
            </div>
            
            <div className="grid gap-6">
              <div className="space-y-3">
                <Label htmlFor="location" className="text-body font-medium">Location *</Label>
                <select
                  id="location"
                  value={newLocation.location}
                  onChange={(e) => {
                    setNewLocation(prev => ({ ...prev, location: e.target.value, subLocation: "" }));
                    if (errors.location) {
                      setErrors(prev => ({ ...prev, location: "" }));
                    }
                  }}
                  className={`
                    w-full px-4 py-3 border rounded-lg bg-background text-foreground z-50 input-modern
                    focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50
                    ${errors.location ? 'border-destructive focus:ring-destructive/20' : ''}
                  `}
                >
                  <option value="">Select a location...</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
                {errors.location && (
                  <p className="text-sm text-destructive">{errors.location}</p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="subLocation" className="text-body font-medium">Sub-Location</Label>
                {(() => {
                  const selectedLocation = locations.find(loc => loc.id === newLocation.location);
                  const availableSubLocations = selectedLocation?.subLocations || [];
                  
                  return (
                    <select
                      id="subLocation"
                      value={newLocation.subLocation}
                      onChange={(e) => setNewLocation(prev => ({ ...prev, subLocation: e.target.value }))}
                      disabled={!selectedLocation || availableSubLocations.length === 0}
                      className={`
                        w-full px-4 py-3 border rounded-lg bg-background text-foreground z-40 input-modern
                        focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50
                        ${!selectedLocation || availableSubLocations.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                    >
                      <option value="">
                        {!selectedLocation 
                          ? "Select a location first" 
                          : availableSubLocations.length === 0 
                            ? "No sub-locations available"
                            : "Select sub-location (optional)"
                        }
                      </option>
                      {availableSubLocations.map((subLocation) => (
                        <option key={subLocation} value={subLocation}>
                          {subLocation}
                        </option>
                      ))}
                    </select>
                  );
                })()}
                <p className="text-xs text-muted-foreground">
                  {(() => {
                    const selectedLocation = locations.find(loc => loc.id === newLocation.location);
                    if (!selectedLocation) {
                      return "Select a location to see available sub-locations";
                    } else if (selectedLocation.subLocations.length === 0) {
                      return "No sub-locations configured for this location. You can add one in Settings.";
                    } else {
                      return "Sub-locations help organize items within the primary location";
                    }
                  })()}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="quantity" className="text-body font-medium">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0"
                    value={newLocation.quantity}
                    onChange={(e) => {
                      setNewLocation(prev => ({ ...prev, quantity: e.target.value }));
                      if (errors.quantity) {
                        setErrors(prev => ({ ...prev, quantity: "" }));
                      }
                    }}
                    placeholder="0"
                    className={`input-modern ${errors.quantity ? 'border-destructive focus:ring-destructive/20' : ''}`}
                  />
                  {errors.quantity && (
                    <p className="text-sm text-destructive">{errors.quantity}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="lowStockThreshold" className="text-body font-medium">Low Stock Threshold</Label>
                  <Input
                    id="lowStockThreshold"
                    type="number"
                    min="0"
                    value={newLocation.lowStockThreshold}
                    onChange={(e) => setNewLocation(prev => ({ ...prev, lowStockThreshold: e.target.value }))}
                    placeholder="5"
                    className="input-modern"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-border/30">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('search')}
                className="border-border/50 hover:bg-muted/50 btn-modern"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Search
              </Button>

              <Button
                type="button"
                onClick={handleAddLocation}
                disabled={isLoading || !!Object.keys(errors).length}
                className="min-w-[160px] btn-primary-gradient"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-2" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Add Location
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};