
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ui/image-upload";
import { PriceInput } from "@/components/ui/price-input";
import { Switch } from "@/components/ui/switch";
import { type Location } from "@/services/inventoryDataService";

interface FormData {
  itemId: string;
  name: string;
  partNumber: string;
  brand: string;
  category: string;
  quantity: string;
  lowStockThreshold: number;
  location: string;
  subLocation: string;
  description: string;
  images?: string[];
  priceRM?: number;
  priceUSD?: number;
  stockAlertEnabled?: boolean;
}

interface EditItemFormFieldsProps {
  formData: FormData;
  setFormData: (updates: Partial<FormData>) => void;
  locations: Location[];
  categories: string[];
  brands: string[];
}

export const EditItemFormFields = ({ 
  formData, 
  setFormData, 
  locations, 
  categories, 
  brands 
}: EditItemFormFieldsProps) => {
  const selectedLocation = locations.find(loc => loc.id === formData.location);
  console.log('EditItemFormFields: selectedLocation for', formData.location, ':', selectedLocation);
  console.log('EditItemFormFields: formData.subLocation:', formData.subLocation);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-itemId" className="text-foreground">Item ID *</Label>
          <Input
            id="edit-itemId"
            value={formData.itemId}
            onChange={(e) => setFormData({ itemId: e.target.value })}
            placeholder="e.g. ARDUINO-001"
            className="bg-background border-border"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="edit-name" className="text-foreground">Item Name *</Label>
          <Input
            id="edit-name"
            value={formData.name}
            onChange={(e) => setFormData({ name: e.target.value })}
            placeholder="e.g. Arduino Uno R3"
            className="bg-background border-border"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-partNumber" className="text-foreground">Part Number</Label>
          <Input
            id="edit-partNumber"
            value={formData.partNumber}
            onChange={(e) => setFormData({ partNumber: e.target.value })}
            placeholder="e.g. ARD-UNO-R3"
            className="bg-background border-border"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-brand" className="text-foreground">Brand</Label>
          <Select 
            value={formData.brand} 
            onValueChange={(value) => setFormData({ brand: value })}
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select brand" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {brands.map((brand) => (
                <SelectItem key={brand} value={brand}>{brand}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-category" className="text-foreground">Category</Label>
          <Select 
            value={formData.category} 
            onValueChange={(value) => setFormData({ category: value })}
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {categories.map((category) => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-quantity" className="text-foreground">Quantity *</Label>
          <Input
            id="edit-quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ quantity: e.target.value })}
            placeholder="0"
            min="0"
            className="bg-background border-border"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-location" className="text-foreground">Location *</Label>
          <Select 
            value={formData.location} 
            onValueChange={(value) => {
              const selectedLoc = locations.find(loc => loc.id === value);
              // Only auto-fill sub-location if there isn't already one set, or if the current one is invalid for the new location
              const currentSubLocationValid = selectedLoc?.subLocations.includes(formData.subLocation);
              const newSubLocation = currentSubLocationValid ? formData.subLocation : (selectedLoc?.subLocations[0] || "");
              setFormData({ location: value, subLocation: newSubLocation });
            }}
            required
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select location" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>{location.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-subLocation" className="text-foreground">Sub-Location</Label>
          <Select 
            value={formData.subLocation} 
            onValueChange={(value) => setFormData({ subLocation: value })}
            disabled={!selectedLocation || selectedLocation.subLocations.length === 0}
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select sub-location" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {selectedLocation?.subLocations.map((subLoc) => (
                <SelectItem key={subLoc} value={subLoc}>{subLoc}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-description" className="text-foreground">Description</Label>
        <Textarea
          id="edit-description"
          value={formData.description}
          onChange={(e) => setFormData({ description: e.target.value })}
          placeholder="Brief description of the item..."
          className="bg-background border-border resize-none"
          rows={3}
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border p-3">
        <div className="space-y-0.5">
          <Label className="text-foreground text-sm font-medium">Stock Alert</Label>
          <p className="text-xs text-muted-foreground">
            Enable low stock notifications for this item
          </p>
        </div>
        <Switch
          checked={formData.stockAlertEnabled ?? false}
          onCheckedChange={(checked) => setFormData({ stockAlertEnabled: checked })}
        />
      </div>

      {formData.stockAlertEnabled && (
        <div className="space-y-2">
          <Label htmlFor="edit-lowStockThreshold" className="text-foreground">Low Stock Threshold</Label>
          <Input
            id="edit-lowStockThreshold"
            type="number"
            value={formData.lowStockThreshold}
            onChange={(e) => setFormData({ lowStockThreshold: parseInt(e.target.value) || 5 })}
            placeholder="5"
            min="1"
            className="bg-background border-border"
          />
        </div>
      )}

      <PriceInput
        priceRM={formData.priceRM || 0}
        priceUSD={formData.priceUSD || 0}
        onPriceChange={(priceRM, priceUSD) => setFormData({ priceRM, priceUSD })}
        label="Unit Price"
      />

      <ImageUpload
        images={formData.images || []}
        onImagesChange={(images) => setFormData({ images })}
        maxImages={5}
        maxSizeKB={500}
      />
    </>
  );
};
