import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { locationService } from "@/services/cache/locationService";

interface AddItemDuringAuditProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemAdded: (inventoryItemId: number, physicalCount: number, location: string, subLocation?: string) => void;
  prefilledLocation?: string;
  prefilledSubLocation?: string;
}

export const AddItemDuringAudit = ({ 
  open, 
  onOpenChange, 
  onItemAdded,
  prefilledLocation = "",
  prefilledSubLocation = ""
}: AddItemDuringAuditProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    itemId: "",
    name: "",
    partNumber: "",
    category: "",
    physicalCount: "1",
    location: prefilledLocation,
    subLocation: prefilledSubLocation,
    description: "",
    brand: ""
  });

  const locations = locationService.getLocations();
  const selectedLocation = locations.find(loc => loc.name === formData.location);
  const subLocations = selectedLocation?.subLocations || [];

  const handleFieldChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const resetForm = () => {
    setFormData({
      itemId: "",
      name: "",
      partNumber: "",
      category: "",
      physicalCount: "1",
      location: prefilledLocation,
      subLocation: prefilledSubLocation,
      description: "",
      brand: ""
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.itemId || !formData.name || !formData.category || !formData.physicalCount || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Item ID, Name, Category, Count, Location).",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicate in location
    const existingItems = inventoryDataService.getItemsByItemId(formData.itemId);
    const duplicateInLocation = existingItems.find(existingItem => 
      existingItem.location === formData.location && 
      existingItem.subLocation === (formData.subLocation || undefined)
    );
    
    if (duplicateInLocation) {
      toast({
        title: "Item Already Exists",
        description: `Item "${formData.itemId}" already exists in ${formData.location}${formData.subLocation ? ` - ${formData.subLocation}` : ''}.`,
        variant: "destructive",
      });
      return;
    }

    try {
      // Add to inventory
      const newItem = await inventoryDataService.addItem({
        itemId: formData.itemId,
        name: formData.name,
        partNumber: formData.partNumber,
        category: formData.category,
        quantity: parseInt(formData.physicalCount),
        lowStockThreshold: 5,
        location: formData.location,
        subLocation: formData.subLocation || undefined,
        description: formData.description,
        brand: formData.brand,
        images: []
      });

      toast({
        title: "Item Added",
        description: `${formData.name} has been added to inventory and checklist.`,
      });

      // Notify parent to add to checklist session
      onItemAdded(
        newItem.id, 
        parseInt(formData.physicalCount), 
        formData.location,
        formData.subLocation || undefined
      );

      resetForm();
      onOpenChange(false);
    } catch (error) {
      console.error('Error adding item:', error);
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Add New Item During Audit</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Found an unlisted item? Add it to inventory and include it in this audit session.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="itemId">Item ID *</Label>
              <Input
                id="itemId"
                value={formData.itemId}
                onChange={(e) => handleFieldChange('itemId', e.target.value)}
                placeholder="e.g., RES-001"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="physicalCount">Physical Count *</Label>
              <Input
                id="physicalCount"
                type="number"
                min="0"
                value={formData.physicalCount}
                onChange={(e) => handleFieldChange('physicalCount', e.target.value)}
                className="bg-background border-border"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Item Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              placeholder="e.g., 10kΩ Resistor"
              className="bg-background border-border"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                placeholder="e.g., Resistors"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="partNumber">Part Number</Label>
              <Input
                id="partNumber"
                value={formData.partNumber}
                onChange={(e) => handleFieldChange('partNumber', e.target.value)}
                placeholder="Optional"
                className="bg-background border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Select value={formData.location} onValueChange={(value) => handleFieldChange('location', value)}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.name}>
                      {loc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subLocation">Sub-Location</Label>
              <Select 
                value={formData.subLocation} 
                onValueChange={(value) => handleFieldChange('subLocation', value)}
                disabled={!formData.location || subLocations.length === 0}
              >
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Optional" />
                </SelectTrigger>
                <SelectContent>
                  {subLocations.map((subLoc) => (
                    <SelectItem key={subLoc} value={subLoc}>
                      {subLoc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="brand">Brand</Label>
            <Input
              id="brand"
              value={formData.brand}
              onChange={(e) => handleFieldChange('brand', e.target.value)}
              placeholder="Optional"
              className="bg-background border-border"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Optional notes or details..."
              className="bg-background border-border"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="border-border text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Add & Verify
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
