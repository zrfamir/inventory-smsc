
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/ui/image-upload";

interface BasicItemFieldsProps {
  formData: {
    itemId: string;
    name: string;
    partNumber: string;
    brand: string;
    lowStockThreshold: number;
    images?: string[];
  };
  onChange: (field: string, value: string | number | string[]) => void;
}

export const BasicItemFields = ({ formData, onChange }: BasicItemFieldsProps) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="itemId" className="text-foreground">Item ID *</Label>
          <Input
            id="itemId"
            value={formData.itemId}
            onChange={(e) => onChange('itemId', e.target.value)}
            placeholder="e.g. ITEM-001"
            className="bg-background border-border"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="name" className="text-foreground">Item Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="e.g. Arduino Uno R3"
            className="bg-background border-border"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="partNumber" className="text-foreground">Part Number</Label>
          <Input
            id="partNumber"
            value={formData.partNumber}
            onChange={(e) => onChange('partNumber', e.target.value)}
            placeholder="e.g. ARD-UNO-R3"
            className="bg-background border-border"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand" className="text-foreground">Brand</Label>
          <Input
            id="brand"
            value={formData.brand}
            onChange={(e) => onChange('brand', e.target.value)}
            placeholder="e.g. Arduino"
            className="bg-background border-border"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lowStockThreshold" className="text-foreground">Low Stock Threshold</Label>
        <Input
          id="lowStockThreshold"
          type="number"
          min="0"
          value={formData.lowStockThreshold}
          onChange={(e) => onChange('lowStockThreshold', parseInt(e.target.value) || 1)}
          placeholder="e.g. 5"
          className="bg-background border-border"
        />
        <p className="text-sm text-muted-foreground">
          Alert when quantity falls to or below this number
        </p>
      </div>

      <ImageUpload
        images={formData.images || []}
        onImagesChange={(images) => onChange('images', images)}
        maxImages={5}
        maxSizeKB={500}
      />
    </>
  );
};
