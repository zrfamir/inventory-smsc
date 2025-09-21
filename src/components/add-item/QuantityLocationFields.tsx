
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface QuantityLocationFieldsProps {
  formData: {
    quantity: string;
    subLocation: string;
  };
  onChange: (field: string, value: string) => void;
}

export const QuantityLocationFields = ({ formData, onChange }: QuantityLocationFieldsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="quantity" className="text-foreground">Initial Quantity *</Label>
        <Input
          id="quantity"
          type="number"
          value={formData.quantity}
          onChange={(e) => onChange('quantity', e.target.value)}
          placeholder="0"
          min="0"
          className="bg-background border-border"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subLocation" className="text-foreground">Sub-Location</Label>
        <Input
          id="subLocation"
          value={formData.subLocation}
          onChange={(e) => onChange('subLocation', e.target.value)}
          placeholder="e.g. Shelf B, Level 2"
          className="bg-background border-border"
        />
      </div>
    </div>
  );
};
