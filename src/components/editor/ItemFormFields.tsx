
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Location } from "@/types/inventory";

interface ItemFormFieldsProps {
  itemId: string;
  setItemId: (value: string) => void;
  itemName: string;
  setItemName: (value: string) => void;
  partNumber: string;
  setPartNumber: (value: string) => void;
  brand: string;
  setBrand: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  quantity: string;
  setQuantity: (value: string) => void;
  location: string;
  setLocation: (value: string) => void;
  subLocation: string;
  setSubLocation: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  lowStockThreshold: string;
  setLowStockThreshold: (value: string) => void;
  locations: Location[];
  categories: string[];
  brands: string[];
  onItemIdSearch?: (itemId: string) => void;
}

export const ItemFormFields = ({
  itemId,
  setItemId,
  itemName,
  setItemName,
  partNumber,
  setPartNumber,
  brand,
  setBrand,
  category,
  setCategory,
  quantity,
  setQuantity,
  location,
  setLocation,
  subLocation,
  setSubLocation,
  description,
  setDescription,
  lowStockThreshold,
  setLowStockThreshold,
  locations,
  categories,
  brands,
  onItemIdSearch
}: ItemFormFieldsProps) => {
  const selectedLocation = locations.find(loc => loc.id === location);

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
        <CardDescription>
          Enter the fundamental details for this inventory item
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="itemId">Item ID *</Label>
            <Input
              id="itemId"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              onBlur={(e) => {
                const value = e.target.value.trim();
                if (value && onItemIdSearch) {
                  onItemIdSearch(value);
                }
              }}
              placeholder="e.g., ARDUINO-001"
              className="bg-background border-border"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="itemName">Item Name *</Label>
            <Input
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g., Arduino Uno R3"
              className="bg-background border-border"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="partNumber">Part Number</Label>
            <Input
              id="partNumber"
              value={partNumber}
              onChange={(e) => setPartNumber(e.target.value)}
              placeholder="e.g., ARD-UNO-R3"
              className="bg-background border-border"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="brand">Brand</Label>
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select brand" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {brands.map((brandOption) => (
                  <SelectItem key={brandOption} value={brandOption}>
                    {brandOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {categories.map((categoryOption) => (
                  <SelectItem key={categoryOption} value={categoryOption}>
                    {categoryOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              className="bg-background border-border"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lowStock">Low Stock Threshold</Label>
            <Input
              id="lowStock"
              type="number"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              placeholder="10"
              className="bg-background border-border"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Select value={location} onValueChange={(value) => {
              setLocation(value);
              setSubLocation("");
            }}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {locations.map((locationOption) => (
                  <SelectItem key={locationOption.id} value={locationOption.id}>
                    {locationOption.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="subLocation">Sub-Location</Label>
            <Select 
              value={subLocation} 
              onValueChange={setSubLocation}
              disabled={!selectedLocation || selectedLocation.subLocations.length === 0}
            >
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select sub-location" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {selectedLocation?.subLocations.map((subLoc) => (
                  <SelectItem key={subLoc} value={subLoc}>
                    {subLoc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description of the item, specifications, usage notes..."
            className="bg-background border-border min-h-[100px]"
          />
        </div>
      </CardContent>
    </Card>
  );
};
