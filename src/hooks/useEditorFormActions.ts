
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";
import { type InventoryItem } from "@/services/inventoryDataService";

interface FormData {
  itemId: string;
  itemName: string;
  partNumber: string;
  brand: string;
  category: string;
  quantity: string;
  lowStockThreshold: number;
  location: string;
  subLocation: string;
  description: string;
}

interface UseEditorFormActionsProps {
  formData: FormData;
  editingItem: InventoryItem | null;
  isNewItem: boolean;
  clearForm: () => void;
  setSearchItemId: (id: string) => void;
  populateForm: (item: InventoryItem) => void;
  searchItemId: string;
}

export const useEditorFormActions = ({
  formData,
  editingItem,
  isNewItem,
  clearForm,
  setSearchItemId,
  populateForm,
  searchItemId
}: UseEditorFormActionsProps) => {
  const { toast } = useToast();

  const handleSearchItem = (searchId?: string) => {
    const idToSearch = searchId || searchItemId;
    console.log('handleSearchItem: Searching for ID:', idToSearch);
    
    if (!idToSearch.trim()) {
      clearForm();
      return;
    }

    const foundItem = inventoryDataService.getItemByItemId(idToSearch.trim());
    console.log('handleSearchItem: Found item:', foundItem);
    
    if (foundItem) {
      populateForm(foundItem);
      toast({
        title: "Item Found",
        description: `Loaded details for ${foundItem.name}`,
      });
    } else {
      toast({
        title: "Item Not Found",
        description: `No item found with ID: ${idToSearch}`,
        variant: "destructive",
      });
      clearForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.itemId || !formData.itemName || !formData.category || !formData.quantity || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Item ID, Name, Category, Quantity, Location).",
        variant: "destructive",
      });
      return;
    }

    const existingItem = inventoryDataService.getItemByItemId(formData.itemId);
    if (existingItem && (isNewItem || existingItem.id !== editingItem?.id)) {
      toast({
        title: "ID Already Exists",
        description: "An item with this ID already exists. Please choose a different ID.",
        variant: "destructive",
      });
      return;
    }

    const itemData = {
      itemId: formData.itemId,
      name: formData.itemName,
      partNumber: formData.partNumber,
      brand: formData.brand || undefined,
      category: formData.category,
      quantity: parseInt(formData.quantity),
      lowStockThreshold: formData.lowStockThreshold || 5, // Default to 5 if not set
      location: formData.location,
      subLocation: formData.subLocation || undefined,
      description: formData.description,
    };

    try {
      if (isNewItem) {
        await inventoryDataService.addItem(itemData);
        toast({
          title: "Item Created",
          description: `${formData.itemName} has been added to inventory.`,
        });
      } else if (editingItem) {
        await inventoryDataService.updateItem({
          ...editingItem,
          ...itemData,
        });
        toast({
          title: "Item Updated",
          description: `${formData.itemName} has been updated successfully.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save item. Please try again.",
        variant: "destructive",
      });
      return;
    }

    clearForm();
  };

  return {
    handleSearchItem,
    handleSubmit
  };
};
