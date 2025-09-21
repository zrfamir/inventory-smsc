import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, ArrowLeft, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { type Location } from "@/types/inventory";

interface FormData {
  location: string;
  subLocation: string;
}

interface LocationSectionProps {
  formData: FormData;
  updateFormData: (updates: Partial<FormData>) => void;
  locations: Location[];
  errors: { [key: string]: string };
  onNext: () => void;
  onBack: () => void;
}

export const LocationSection = ({
  formData,
  updateFormData,
  locations,
  errors,
  onNext,
  onBack
}: LocationSectionProps) => {
  const selectedLocation = locations.find(loc => loc.id === formData.location);
  const canProceed = formData.location;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Location Details</CardTitle>
        <CardDescription>
          Specify where this item will be stored in your facility
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Primary Location */}
        <div className="space-y-2">
          <Label htmlFor="location">
            Primary Location <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.location}
            onValueChange={(value) => updateFormData({ location: value, subLocation: "" })}
          >
            <SelectTrigger className={errors.location ? "border-red-500" : ""}>
              <SelectValue placeholder="Select primary location" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  {location.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.location && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{errors.location}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Sub-Location */}
        <div className="space-y-2">
          <Label htmlFor="subLocation">Sub-Location</Label>
          <Select
            value={formData.subLocation}
            onValueChange={(value) => updateFormData({ subLocation: value })}
            disabled={!selectedLocation || selectedLocation.subLocations.length === 0}
          >
            <SelectTrigger>
              <SelectValue 
                placeholder={
                  !selectedLocation 
                    ? "Select primary location first"
                    : selectedLocation.subLocations.length === 0
                    ? "No sub-locations available"
                    : "Select sub-location (optional)"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {selectedLocation?.subLocations.map((subLocation) => (
                <SelectItem key={subLocation} value={subLocation}>
                  {subLocation}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Sub-locations help organize items within the primary location
          </p>
        </div>

        {/* Selected Location Summary */}
        {formData.location && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="text-sm">
              <div className="font-medium">Selected Location:</div>
              <div className="text-muted-foreground">
                {selectedLocation?.name}
                {formData.subLocation && ` → ${formData.subLocation}`}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Basic Info
          </Button>

          <Button
            type="button"
            onClick={onNext}
            disabled={!canProceed}
            className="flex items-center gap-2"
          >
            Continue to Stock
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};