
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EditItemFormFields } from "@/components/edit-item/EditItemFormFields";
import { useItemForm } from "@/hooks/useItemForm";
import { type InventoryItem } from "@/services/inventoryDataService";
import { InfoTooltip } from "@/components/ui/info-tooltip";

interface EditItemDialogProps {
  item: InventoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateItem: (item: InventoryItem) => void;
}

export const EditItemDialog = ({ item, open, onOpenChange, onUpdateItem }: EditItemDialogProps) => {
  const { 
    formData, 
    updateFormData, 
    locations, 
    categories, 
    brands, 
    saveItem, 
    isLoading 
  } = useItemForm({
    item,
    onSuccess: () => {
      onOpenChange(false);
      // The table should refresh automatically through the data service subscription
      // No need to manually call onUpdateItem as the service will notify all subscribers
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveItem();
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] card-modern max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle className="text-foreground heading-secondary">Edit Inventory Item</DialogTitle>
            <InfoTooltip content={`Update item details including name, category, location, quantity, and other properties. You are currently editing ${item.name}. Changes will be saved immediately.`} />
          </div>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-lg">
          <EditItemFormFields
            formData={formData}
            setFormData={updateFormData}
            locations={locations}
            categories={categories}
            brands={brands}
          />

          <DialogFooter className="gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="btn-modern"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              className="btn-primary-gradient"
              disabled={isLoading}
            >
              {isLoading ? "Updating..." : "Update Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
