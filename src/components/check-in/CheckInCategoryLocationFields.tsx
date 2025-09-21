
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Location } from "@/services/inventoryDataService";

interface CheckInCategoryLocationFieldsProps {
  formData: {
    category: string;
    quantity: string;
    location: string;
    subLocation: string;
  };
  categories: string[];
  locations: Location[];
  onChange: (field: string, value: string) => void;
}

export const CheckInCategoryLocationFields = ({ 
  formData, 
  categories, 
  locations, 
  onChange 
}: CheckInCategoryLocationFieldsProps) => {
  const selectedLocation = locations.find(loc => loc.id === formData.location);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="new-category">Category *</Label>
          <Select 
            value={formData.category} 
            onValueChange={(value) => onChange('category', value)}
            required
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
          <Label htmlFor="new-quantity">Check-in Quantity *</Label>
          <Input
            id="new-quantity"
            type="number"
            value={formData.quantity}
            onChange={(e) => onChange('quantity', e.target.value)}
            placeholder="0"
            min="1"
            className="bg-background border-border"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-location">Location *</Label>
          <Select 
            value={formData.location} 
            onValueChange={(value) => {
              onChange('location', value);
              onChange('subLocation', '');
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
      </div>

      {selectedLocation && selectedLocation.subLocations.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="new-subLocation">Sub-Location</Label>
          <Select 
            value={formData.subLocation} 
            onValueChange={(value) => onChange('subLocation', value)}
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Select sub-location" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {selectedLocation.subLocations.map((subLoc) => (
                <SelectItem key={subLoc} value={subLoc}>{subLoc}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </>
  );
};
