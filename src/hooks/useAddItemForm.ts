
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService } from "@/services/inventoryDataService";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";

interface FormData {
  itemId: string;
  name: string;
  partNumber: string;
  category: string;
  quantity: string;
  lowStockThreshold: number;
  location: string;
  subLocation: string;
  description: string;
  brand: string;
  images?: string[];
  priceRM?: number;
  priceUSD?: number;
}

export const useAddItemForm = () => {
  const { toast } = useToast();
  const { addItem } = useUnifiedInventoryData();
  const [formData, setFormData] = useState<FormData>({
    itemId: "",
    name: "",
    partNumber: "",
    category: "",
    quantity: "",
    lowStockThreshold: 5, // Default threshold
    location: "",
    subLocation: "",
    description: "",
    brand: "",
    images: [],
    priceRM: 0,
    priceUSD: 0
  });

  const resetForm = () => {
    setFormData({
      itemId: "",
      name: "",
      partNumber: "",
      category: "",
      quantity: "",
      lowStockThreshold: 5, // Default threshold
      location: "",
      subLocation: "",
      description: "",
      brand: "",
      images: [],
      priceRM: 0,
      priceUSD: 0
    });
  };

  const validateForm = (): boolean => {
    if (!formData.itemId || !formData.name || !formData.category || !formData.quantity || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return false;
    }

    // Check for duplicate item IDs in the same location
    const existingItems = inventoryDataService.getItemsByItemId(formData.itemId);
    const duplicateInLocation = existingItems.find(existingItem => 
      existingItem.location === formData.location && 
      existingItem.subLocation === (formData.subLocation || undefined)
    );
    
    if (duplicateInLocation) {
      toast({
        title: "Item Already Exists in Location",
        description: `An item with ID "${formData.itemId}" already exists in ${formData.location}${formData.subLocation ? ` - ${formData.subLocation}` : ''}. Items must be unique per location.`,
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const submitForm = async () => {
    if (!validateForm()) return false;

    try {
      const newItem = {
        itemId: formData.itemId,
        name: formData.name,
        partNumber: formData.partNumber,
        category: formData.category,
        quantity: parseInt(formData.quantity),
        lowStockThreshold: formData.lowStockThreshold,
        stockAlertEnabled: false, // Default to disabled for new items
        location: formData.location,
        subLocation: formData.subLocation || undefined,
        description: formData.description,
        brand: formData.brand,
        images: formData.images,
        priceRM: formData.priceRM || 0,
        priceUSD: formData.priceUSD || 0
      };
      
      await addItem(newItem);
      
      toast({
        title: "Item Added Successfully",
        description: `${formData.name} has been added to the inventory.`,
      });

      return true;
    } catch (error) {
      console.error('Error adding item:', error);
      toast({
        title: "Error Adding Item",
        description: "Failed to add item to inventory. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    formData,
    setFormData,
    resetForm,
    submitForm
  };
};
