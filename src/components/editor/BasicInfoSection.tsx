import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowRight, RefreshCw, AlertCircle, Plus, Bell, BellOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AddBrandDialog } from "./AddBrandDialog";
import { ModernCard } from "@/components/ui/modern-card";
import { ImageUpload } from "@/components/ui/image-upload";

interface FormData {
  itemId: string;
  name: string;
  partNumber: string;
  category: string;
  brand: string;
  description: string;
  stockAlertEnabled: boolean;
  images?: string[];
}

interface BasicInfoSectionProps {
  formData: FormData;
  updateFormData: (updates: Partial<FormData>) => void;
  categories: string[];
  brands: string[];
  errors: { [key: string]: string };
  mode: 'add' | 'edit';
  onGenerateId: () => Promise<void>;
  onNext: () => void;
  onBrandAdded?: (brand: string) => void;
}

export const BasicInfoSection = ({
  formData,
  updateFormData,
  categories,
  brands,
  errors,
  mode,
  onGenerateId,
  onNext,
  onBrandAdded
}: BasicInfoSectionProps) => {
  const [showAddBrandDialog, setShowAddBrandDialog] = useState(false);
  const canProceed = formData.name && formData.category;

  const handleBrandAdded = (newBrand: string) => {
    updateFormData({ brand: newBrand });
    onBrandAdded?.(newBrand);
  };

  return (
    <ModernCard 
      variant="elevated"
      className="space-y-lg animate-fade-slide-in"
    >
      <div className="space-y-lg">
        {/* Item ID with Auto-generation */}
        <div className="space-y-3">
          <Label htmlFor="itemId" className="flex items-center gap-3 text-body font-medium">
            Item ID 
            <span className="text-destructive">*</span>
            {mode === 'add' && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onGenerateId}
                className="h-7 px-3 text-xs hover:bg-primary/10 hover:text-primary btn-modern"
              >
                <RefreshCw className="h-3 w-3 mr-2" />
                Auto-generate
              </Button>
            )}
          </Label>
          <Input
            id="itemId"
            value={formData.itemId}
            onChange={(e) => updateFormData({ itemId: e.target.value })}
            placeholder={mode === 'add' ? "Will be auto-generated" : "Enter Item ID"}
            className={`input-modern ${errors.itemId ? "border-destructive focus:ring-destructive/20" : ""}`}
            readOnly={mode === 'edit'}
          />
          {errors.itemId && (
            <Alert variant="destructive" className="status-error py-2 rounded-lg">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{errors.itemId}</AlertDescription>
            </Alert>
          )}
          {mode === 'add' && !formData.itemId && (
            <p className="text-caption">
              ID will be automatically generated in format A000 (sequential numbering)
            </p>
          )}
        </div>

        {/* Item Name and Category */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <Label htmlFor="itemName" className="text-body font-medium">
              Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="itemName"
              value={formData.name}
              onChange={(e) => updateFormData({ name: e.target.value })}
              placeholder="e.g., Arduino Uno R3"
              className={`input-modern ${errors.name ? "border-destructive focus:ring-destructive/20" : ""}`}
            />
            {errors.name && (
              <Alert variant="destructive" className="status-error py-2 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{errors.name}</AlertDescription>
              </Alert>
            )}
          </div>

          <div className="space-y-3">
            <Label htmlFor="category" className="text-body font-medium">
              Category <span className="text-destructive">*</span>
            </Label>
            <Select value={formData.category} onValueChange={(value) => updateFormData({ category: value })}>
              <SelectTrigger className={`input-modern ${errors.category ? "border-destructive" : ""}`}>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-popover/95 backdrop-blur-md border-border/50 z-50">
                {categories.map((category) => (
                  <SelectItem key={category} value={category} className="focus:bg-accent/10">
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <Alert variant="destructive" className="status-error py-2 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">{errors.category}</AlertDescription>
              </Alert>
            )}
          </div>
        </div>

        {/* Part Number and Brand */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <Label htmlFor="partNumber" className="text-body font-medium">Part Number</Label>
            <Input
              id="partNumber"
              value={formData.partNumber}
              onChange={(e) => updateFormData({ partNumber: e.target.value })}
              placeholder="e.g., ARD-UNO-R3"
              className="input-modern"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="brand" className="flex items-center justify-between text-body font-medium">
              Brand
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddBrandDialog(true)}
                className="h-6 px-2 text-xs hover:bg-primary/10 hover:text-primary btn-modern"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add New
              </Button>
            </Label>
            <Select value={formData.brand} onValueChange={(value) => {
              if (value === "__add_new__") {
                setShowAddBrandDialog(true);
              } else {
                updateFormData({ brand: value });
              }
            }}>
              <SelectTrigger className="input-modern">
                <SelectValue placeholder="Select or enter brand" />
              </SelectTrigger>
              <SelectContent className="bg-popover/95 backdrop-blur-md border-border/50 z-50">
                {brands.map((brand) => (
                  <SelectItem key={brand} value={brand} className="focus:bg-accent/10">
                    {brand}
                  </SelectItem>
                ))}
                <SelectItem value="__add_new__" className="text-accent focus:bg-accent/10">
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add New Brand...
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-3">
          <Label htmlFor="description" className="text-body font-medium">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => updateFormData({ description: e.target.value })}
            placeholder="Detailed description, specifications, usage notes..."
            className="min-h-[80px] input-modern resize-none"
          />
        </div>

        {/* Stock Alert Control */}
        <div className="glass-effect rounded-lg p-4 border border-border/30 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className={`p-1 rounded ${formData.stockAlertEnabled ? 'bg-success/20' : 'bg-muted/30'}`}>
                  {formData.stockAlertEnabled ? (
                    <Bell className="h-4 w-4 text-success" />
                  ) : (
                    <BellOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <Label htmlFor="stockAlert" className="text-body font-medium">
                  Enable Stock Alerts
                </Label>
              </div>
              <p className="text-caption ml-7">
                {formData.stockAlertEnabled 
                  ? "This item will trigger low stock notifications when quantities are low"
                  : "This item is excluded from stock alert monitoring (good for tools/equipment with naturally low quantities)"
                }
              </p>
            </div>
            <Switch
              id="stockAlert"
              checked={formData.stockAlertEnabled}
              onCheckedChange={(checked) => updateFormData({ stockAlertEnabled: checked })}
            />
          </div>
        </div>

        {/* Item Images */}
        <ImageUpload
          images={formData.images || []}
          onImagesChange={(images) => updateFormData({ images })}
          maxImages={5}
          maxSizeKB={500}
        />

        {/* Navigation */}
        <div className="flex justify-end pt-6 border-t border-border/30">
          <Button
            type="button"
            onClick={onNext}
            disabled={!canProceed}
            className="btn-primary-gradient flex items-center gap-2 min-w-[160px]"
          >
            Continue to Location
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Add Brand Dialog */}
        <AddBrandDialog
          open={showAddBrandDialog}
          onOpenChange={setShowAddBrandDialog}
          existingBrands={brands}
          onBrandAdded={handleBrandAdded}
        />
      </div>
    </ModernCard>
  );
};