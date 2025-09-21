
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CheckInItemFieldsProps {
  formData: {
    itemId: string;
    name: string;
    partNumber: string;
    brand: string;
  };
  brands: string[];
  onChange: (field: string, value: string) => void;
}

export const CheckInItemFields = ({ formData, brands, onChange }: CheckInItemFieldsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="new-itemId">Item ID *</Label>
        <Input
          id="new-itemId"
          value={formData.itemId}
          onChange={(e) => onChange('itemId', e.target.value)}
          placeholder="e.g., ARDUINO-001"
          className="bg-background border-border"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-name">Item Name *</Label>
        <Input
          id="new-name"
          value={formData.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="e.g., Arduino Uno R3"
          className="bg-background border-border"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-partNumber">Part Number</Label>
        <Input
          id="new-partNumber"
          value={formData.partNumber}
          onChange={(e) => onChange('partNumber', e.target.value)}
          placeholder="e.g., ARD-UNO-R3"
          className="bg-background border-border"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-brand">Brand</Label>
        <Select 
          value={formData.brand} 
          onValueChange={(value) => onChange('brand', value)}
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
  );
};
