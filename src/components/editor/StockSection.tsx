import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, AlertCircle, Package, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FormData {
  quantity: string;
  lowStockThreshold: string;
}

interface StockSectionProps {
  formData: FormData;
  updateFormData: (updates: Partial<FormData>) => void;
  errors: { [key: string]: string };
  onBack: () => void;
}

export const StockSection = ({
  formData,
  updateFormData,
  errors,
  onBack
}: StockSectionProps) => {
  const quantity = parseInt(formData.quantity) || 0;
  const threshold = parseInt(formData.lowStockThreshold) || 5;
  const isLowStock = quantity <= threshold && quantity > 0;
  const isOutOfStock = quantity === 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stock Management</CardTitle>
        <CardDescription>
          Set current quantity and configure low stock alerts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Quantity */}
        <div className="space-y-2">
          <Label htmlFor="quantity">
            Current Quantity <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => updateFormData({ quantity: e.target.value })}
              placeholder="0"
              min="0"
              className={`pl-10 ${errors.quantity ? "border-red-500" : ""}`}
            />
          </div>
          {errors.quantity && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{errors.quantity}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Low Stock Threshold */}
        <div className="space-y-2">
          <Label htmlFor="lowStockThreshold">Low Stock Alert Threshold</Label>
          <div className="relative">
            <AlertTriangle className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="lowStockThreshold"
              type="number"
              value={formData.lowStockThreshold}
              onChange={(e) => updateFormData({ lowStockThreshold: e.target.value })}
              placeholder="5"
              min="0"
              className={`pl-10 ${errors.lowStockThreshold ? "border-red-500" : ""}`}
            />
          </div>
          {errors.lowStockThreshold && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{errors.lowStockThreshold}</AlertDescription>
            </Alert>
          )}
          <p className="text-xs text-muted-foreground">
            You'll be notified when stock falls to or below this level
          </p>
        </div>

        {/* Stock Status Indicators */}
        <div className="space-y-3">
          {isOutOfStock && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Out of Stock:</strong> This item has zero quantity
              </AlertDescription>
            </Alert>
          )}

          {isLowStock && !isOutOfStock && (
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <strong>Low Stock Warning:</strong> Current quantity ({quantity}) is at or below the threshold ({threshold})
              </AlertDescription>
            </Alert>
          )}

          {!isLowStock && !isOutOfStock && quantity > 0 && (
            <Alert className="border-green-200 bg-green-50">
              <Package className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>Good Stock Level:</strong> Current quantity ({quantity}) is above the threshold ({threshold})
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Stock Summary */}
        <div className="p-4 bg-muted rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium text-muted-foreground">Current Stock</div>
              <div className="text-2xl font-bold">{formData.quantity || '0'}</div>
            </div>
            <div>
              <div className="font-medium text-muted-foreground">Alert Threshold</div>
              <div className="text-2xl font-bold">{formData.lowStockThreshold || '5'}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Location
          </Button>

          <div className="text-sm text-muted-foreground flex items-center">
            Ready to save item
          </div>
        </div>
      </CardContent>
    </Card>
  );
};