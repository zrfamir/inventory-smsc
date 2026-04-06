
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, PackagePlus } from "lucide-react";
import { useCheckInForm } from "@/hooks/useCheckInForm";
import { CheckInItemFields } from "@/components/check-in/CheckInItemFields";
import { CheckInCategoryLocationFields } from "@/components/check-in/CheckInCategoryLocationFields";
import { CheckInTransactionFields } from "@/components/check-in/CheckInTransactionFields";
import { ImageUpload } from "@/components/ui/image-upload";

interface AddItemDuringCheckInProps {
  onItemAdded: (itemId: number) => void;
}

export const AddItemDuringCheckIn = ({ onItemAdded }: AddItemDuringCheckInProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    formData,
    setFormData,
    locations,
    categories,
    brands,
    resetForm,
    handleSubmit
  } = useCheckInForm(onItemAdded);

  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const onSubmit = (e: React.FormEvent) => {
    const success = handleSubmit(e);
    if (success) {
      resetForm();
      setIsExpanded(false);
    }
  };

  if (!isExpanded) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <Button 
            onClick={() => setIsExpanded(true)}
            variant="outline"
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Item & Check In
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <PackagePlus className="h-5 w-5" />
          <span>Add New Item & Check In</span>
        </CardTitle>
        <CardDescription>
          Add a new item to inventory and check it in with transaction details
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <CheckInItemFields
            formData={formData}
            brands={brands}
            onChange={handleFieldChange}
          />

          <CheckInCategoryLocationFields
            formData={formData}
            categories={categories}
            locations={locations}
            onChange={handleFieldChange}
          />

          <div className="space-y-2">
            <Label htmlFor="new-description">Description</Label>
            <Textarea
              id="new-description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Brief description of the item..."
              className="bg-background border-border"
              rows={2}
            />
          </div>

          <ImageUpload
            images={formData.images || []}
            onImagesChange={(images) => setFormData(prev => ({ ...prev, images }))}
            maxImages={5}
            maxSizeKB={500}
          />

          <CheckInTransactionFields
            formData={formData}
            onChange={handleFieldChange}
          />

          <div className="flex gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsExpanded(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <PackagePlus className="h-4 w-4 mr-2" />
              Add & Check In
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
