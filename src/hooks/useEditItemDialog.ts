
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem, type Location } from "@/services/inventoryDataService";

export const useEditItemDialog = (item: InventoryItem | null, open: boolean) => {
  const { toast } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    itemId: "",
    name: "",
    partNumber: "",
    category: "",
    quantity: "",
    location: "",
    subLocation: "",
    description: "",
    brand: ""
  });

  useEffect(() => {
    setLocations(inventoryDataService.getLocations());
    setCategories(inventoryDataService.getCategories());
    setBrands(inventoryDataService.getBrands());

    const unsubscribeLocations = inventoryDataService.subscribeToLocations(setLocations);
    const unsubscribeCategories = inventoryDataService.subscribeToCategories(setCategories);
    const unsubscribeBrands = inventoryDataService.subscribeToBrands(setBrands);

    return () => {
      unsubscribeLocations();
      unsubscribeCategories();
      unsubscribeBrands();
    };
  }, []);

  // Separate effect to handle form population when item changes
  useEffect(() => {
    if (item) {
      console.log('EditItemDialog: Populating form with item:', item);
      setFormData({
        itemId: item.itemId || "",
        name: item.name || "",
        partNumber: item.partNumber || "",
        category: item.category || "",
        quantity: item.quantity?.toString() || "0",
        location: item.location || "",
        subLocation: item.subLocation || "",
        description: item.description || "",
        brand: item.brand || ""
      });
    } else {
      // Clear form when no item is selected
      setFormData({
        itemId: "",
        name: "",
        partNumber: "",
        category: "",
        quantity: "",
        location: "",
        subLocation: "",
        description: "",
        brand: ""
      });
    }
  }, [item]); // Only depend on item, not open

  const validateAndSubmit = (onUpdateItem: (item: InventoryItem) => void) => {
    if (!item) {
      toast({
        title: "Error",
        description: "No item selected for editing.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!formData.itemId || !formData.name || !formData.category || !formData.quantity || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return false;
    }

    const existingItem = inventoryDataService.getItemByItemId(formData.itemId);
    if (existingItem && existingItem.id !== item.id) {
      toast({
        title: "ID Already Exists",
        description: "An item with this ID already exists. Please choose a different ID.",
        variant: "destructive",
      });
      return false;
    }

    const updatedItem: InventoryItem = {
      ...item,
      itemId: formData.itemId,
      name: formData.name,
      partNumber: formData.partNumber,
      category: formData.category,
      quantity: parseInt(formData.quantity),
      location: formData.location,
      subLocation: formData.subLocation || undefined,
      description: formData.description,
      brand: formData.brand || undefined
    };

    console.log('EditItemDialog: Submitting updated item:', updatedItem);
    onUpdateItem(updatedItem);
    return true;
  };

  return {
    formData,
    setFormData,
    locations,
    categories,
    brands,
    validateAndSubmit
  };
};
