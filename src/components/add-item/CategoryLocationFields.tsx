
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inventoryDataService } from "@/services/inventoryDataService";

interface CategoryLocationFieldsProps {
  formData: {
    category: string;
    location: string;
  };
  onChange: (field: string, value: string) => void;
}

export const CategoryLocationFields = ({ formData, onChange }: CategoryLocationFieldsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="category" className="text-foreground">Category *</Label>
        <Select 
          value={formData.category} 
          onValueChange={(value) => onChange('category', value)}
          required
        >
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {inventoryDataService.getCategories().map((category) => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location" className="text-foreground">Location *</Label>
        <Select 
          value={formData.location} 
          onValueChange={(value) => onChange('location', value)}
          required
        >
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            {inventoryDataService.getLocations().map((location) => (
              <SelectItem key={location.id} value={location.id}>{location.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
