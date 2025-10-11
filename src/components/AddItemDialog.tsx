
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAddItemForm } from "@/hooks/useAddItemForm";
import { BasicItemFields } from "@/components/add-item/BasicItemFields";
import { CategoryLocationFields } from "@/components/add-item/CategoryLocationFields";
import { QuantityLocationFields } from "@/components/add-item/QuantityLocationFields";
import { DescriptionField } from "@/components/add-item/DescriptionField";
import { PriceInput } from "@/components/ui/price-input";

interface AddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddItemDialog = ({ open, onOpenChange }: AddItemDialogProps) => {
  const { formData, setFormData, resetForm, submitForm } = useAddItemForm();

  const handleFieldChange = (field: string, value: string | number) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await submitForm();
    if (success) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">Add New Inventory Item</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add a new component, tool, or part to your inventory system.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <BasicItemFields 
            formData={formData} 
            onChange={handleFieldChange} 
          />

          <CategoryLocationFields 
            formData={formData} 
            onChange={handleFieldChange} 
          />

          <QuantityLocationFields 
            formData={formData} 
            onChange={handleFieldChange} 
          />

          <DescriptionField 
            value={formData.description}
            onChange={(value) => handleFieldChange('description', value)}
          />

          <PriceInput
            priceRM={formData.priceRM || 0}
            priceUSD={formData.priceUSD || 0}
            onPriceChange={(priceRM, priceUSD) => {
              setFormData({ ...formData, priceRM, priceUSD });
            }}
            label="Unit Price"
          />

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="border-border text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Add Item
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
