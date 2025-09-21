import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, X, MapPin, Package } from "lucide-react";
import { type Location } from "@/types/inventory";

interface LocationEntry {
  id: string;
  location: string;
  subLocation: string;
  quantity: string;
  lowStockThreshold: string;
}

interface MultiLocationSectionProps {
  locations: Location[];
  locationEntries: LocationEntry[];
  onUpdateLocationEntries: (entries: LocationEntry[]) => void;
  errors?: Record<string, string>;
  onNext?: () => void;
  onBack?: () => void;
}

export const MultiLocationSection = ({
  locations,
  locationEntries,
  onUpdateLocationEntries,
  errors,
  onNext,
  onBack,
}: MultiLocationSectionProps) => {
  const [editingEntry, setEditingEntry] = useState<string | null>(null);

  const generateId = () => `loc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addNewLocation = () => {
    const newEntry: LocationEntry = {
      id: generateId(),
      location: "",
      subLocation: "",
      quantity: "0",
      lowStockThreshold: "10",
    };
    onUpdateLocationEntries([...locationEntries, newEntry]);
    setEditingEntry(newEntry.id);
  };

  const updateLocationEntry = (id: string, field: keyof LocationEntry, value: string) => {
    console.log(`🔧 updateLocationEntry called: id=${id}, field=${field}, value=${value}`);
    console.log('📋 Current locationEntries before update:', locationEntries);
    
    const updated = locationEntries.map(entry => {
      if (entry.id === id) {
        const updatedEntry = { ...entry, [field]: value };
        console.log('✅ Updated entry:', updatedEntry);
        return updatedEntry;
      }
      return entry;
    });
    
    console.log('📤 Calling onUpdateLocationEntries with:', updated);
    onUpdateLocationEntries(updated);
  };

  const removeLocationEntry = (id: string) => {
    const filtered = locationEntries.filter(entry => entry.id !== id);
    onUpdateLocationEntries(filtered);
    if (editingEntry === id) {
      setEditingEntry(null);
    }
  };

  const getSubLocations = (locationName: string) => {
    if (!locationName) return [];
    const selectedLocation = locations.find(loc => loc.name === locationName);
    return selectedLocation?.subLocations || [];
  };

  const validateEntry = (entry: LocationEntry): string[] => {
    const issues: string[] = [];
    
    if (!entry.location) {
      issues.push("Location is required");
    }
    
    if (!entry.quantity || parseInt(entry.quantity) < 0) {
      issues.push("Valid quantity is required");
    }

    // Check for duplicates
    const duplicates = locationEntries.filter(other =>
      other.id !== entry.id &&
      other.location === entry.location &&
      other.subLocation === entry.subLocation
    );
    
    if (duplicates.length > 0) {
      issues.push("Location combination already exists");
    }

    return issues;
  };

  const isFormValid = () => {
    if (locationEntries.length === 0) return false;
    return locationEntries.every(entry => {
      const issues = validateEntry(entry);
      return issues.length === 0;
    });
  };

  const getTotalQuantity = () => {
    return locationEntries.reduce((total, entry) => {
      const qty = parseInt(entry.quantity) || 0;
      return total + qty;
    }, 0);
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <MapPin className="h-5 w-5" />
          Item Locations
        </CardTitle>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Add multiple locations where this item will be stored. Each location can have its own quantity and settings.
          </p>
          <div className="flex items-center gap-4 text-sm">
            <Badge variant="outline" className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {locationEntries.length} Locations
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Package className="h-3 w-3" />
              Total: {getTotalQuantity()}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Add New Location Button */}
        <Button
          type="button"
          variant="outline"
          onClick={addNewLocation}
          className="w-full border-dashed border-2 hover:border-primary/50 hover:bg-primary/5"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Location
        </Button>

        {/* Location Entries */}
        <div className="space-y-4">
          {locationEntries.map((entry, index) => {
            const isEditing = editingEntry === entry.id || !entry.location; // Auto-edit if location not set
            const subLocations = getSubLocations(entry.location);
             const validationIssues = validateEntry(entry);
             const hasErrors = validationIssues.length > 0;

             return (
               <div key={entry.id} className="relative">
                 <Card className={`p-4 ${hasErrors ? 'border-destructive bg-destructive/5' : 'bg-muted/50'}`}>
                   <div className="space-y-4">
                     {/* Header */}
                     <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          Location {index + 1}
                        </Badge>
                        {hasErrors && (
                          <Badge variant="destructive" className="text-xs">
                            Issues: {validationIssues.length}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {!isEditing && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingEntry(entry.id)}
                          >
                            Edit
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLocationEntry(entry.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Location */}
                      <div className="space-y-2">
                        <Label htmlFor={`location-${entry.id}`} className="text-sm font-medium">
                          Location *
                        </Label>
                         {isEditing ? (
                           <Select
                             key={`location-select-${entry.id}`}
                             value={entry.location || ""}
                              onValueChange={(value) => {
                                // Update location and reset sub-location in a single update
                                const updated = locationEntries.map(e => {
                                  if (e.id === entry.id) {
                                    return { ...e, location: value, subLocation: '' };
                                  }
                                  return e;
                                });
                                onUpdateLocationEntries(updated);
                              }}
                           >
                             <SelectTrigger className="bg-background border-border">
                               <SelectValue placeholder="Select location" />
                             </SelectTrigger>
                             <SelectContent className="bg-popover border-border z-[100]">
                               {locations.length === 0 ? (
                                 <SelectItem value="no-options" disabled>No locations available</SelectItem>
                                ) : (
                                  locations.map((loc) => (
                                    <SelectItem key={loc.id} value={loc.name}>
                                      {loc.name}
                                    </SelectItem>
                                  ))
                                )}
                             </SelectContent>
                           </Select>
                          ) : (
                            <div className="p-2 bg-background border border-border rounded-md text-sm">
                              {entry.location || <span className="text-muted-foreground">Not set</span>}
                            </div>
                          )}
                      </div>

                      {/* Sub-Location */}
                      <div className="space-y-2">
                        <Label htmlFor={`subLocation-${entry.id}`} className="text-sm font-medium">
                          Sub-Location
                        </Label>
                        {isEditing ? (
                           <Select
                             key={`sublocation-${entry.id}`}
                             value={entry.subLocation || "none"}
                              onValueChange={(value) => {
                                updateLocationEntry(entry.id, 'subLocation', value === "none" ? "" : value);
                              }}
                             disabled={!entry.location || subLocations.length === 0}
                           >
                             <SelectTrigger className="bg-background border-border">
                               <SelectValue placeholder="Select sub-location" />
                             </SelectTrigger>
                             <SelectContent className="bg-popover border-border z-[100]">
                               <SelectItem value="none">None</SelectItem>
                               {subLocations.map((subLoc) => (
                                 <SelectItem key={subLoc} value={subLoc}>
                                   {subLoc}
                                 </SelectItem>
                               ))}
                             </SelectContent>
                           </Select>
                        ) : (
                          <div className="p-2 bg-background border border-border rounded-md text-sm">
                            {entry.subLocation || <span className="text-muted-foreground">None</span>}
                          </div>
                        )}
                      </div>

                      {/* Quantity */}
                      <div className="space-y-2">
                        <Label htmlFor={`quantity-${entry.id}`} className="text-sm font-medium">
                          Quantity *
                        </Label>
                        {isEditing ? (
                          <Input
                            id={`quantity-${entry.id}`}
                            type="number"
                            min="0"
                            value={entry.quantity}
                            onChange={(e) => updateLocationEntry(entry.id, 'quantity', e.target.value)}
                            className="bg-background border-border"
                            placeholder="0"
                          />
                        ) : (
                          <div className="p-2 bg-background border border-border rounded-md text-sm">
                            {entry.quantity || '0'}
                          </div>
                        )}
                      </div>

                      {/* Low Stock Threshold */}
                      <div className="space-y-2">
                        <Label htmlFor={`threshold-${entry.id}`} className="text-sm font-medium">
                          Low Stock Alert
                        </Label>
                        {isEditing ? (
                          <Input
                            id={`threshold-${entry.id}`}
                            type="number"
                            min="0"
                            value={entry.lowStockThreshold}
                            onChange={(e) => updateLocationEntry(entry.id, 'lowStockThreshold', e.target.value)}
                            className="bg-background border-border"
                            placeholder="10"
                          />
                        ) : (
                          <div className="p-2 bg-background border border-border rounded-md text-sm">
                            {entry.lowStockThreshold || '10'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Validation Errors */}
                    {hasErrors && (
                      <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                        <ul className="text-sm text-destructive space-y-1">
                          {validationIssues.map((issue, idx) => (
                            <li key={idx}>• {issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Edit Actions */}
                    {isEditing && (
                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingEntry(null)}
                        >
                          Done
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        {locationEntries.length > 0 && (
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium text-sm mb-2">Summary</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Total Locations: {locationEntries.length}</div>
              <div>Total Quantity: {getTotalQuantity()}</div>
              <div>
                Status: {isFormValid() ? 
                  <span className="text-green-600">✓ All locations valid</span> : 
                  <span className="text-destructive">Issues need fixing</span>
                }
              </div>
            </div>
          </div>
        )}

        {/* Validation Error */}
        {errors?.locations && (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md p-3">
            {errors.locations}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t">
          {onBack && (
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
          )}
          {onNext && (
            <Button 
              type="button" 
              onClick={onNext}
              disabled={!isFormValid()}
              className="ml-auto"
            >
              Continue
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};