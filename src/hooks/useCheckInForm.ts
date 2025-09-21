import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type Location } from "@/services/inventoryDataService";
import { useCheckInFormState } from "@/hooks/useCheckInFormState";
import { submitCheckInForm } from "@/services/checkInFormSubmission";

export const useCheckInForm = (onItemAdded: (itemId: number) => void) => {
  const { toast } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [lastToastShown, setLastToastShown] = useState<string>("");
  
  const {
    formData,
    setFormData,
    resetForm,
    updateField
  } = useCheckInFormState();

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

  // Auto-fill existing item data when itemId changes, but only for items in the same location
  useEffect(() => {
    if (formData.itemId.trim()) {
      const existingItems = inventoryDataService.getAllItems().filter(
        item => item.itemId === formData.itemId
      );
      
      if (existingItems.length > 0) {
        // If there's an item with the same location, use that
        const sameLocationItem = existingItems.find(
          item => item.location === formData.location && item.subLocation === formData.subLocation
        );
        
        const itemToUse = sameLocationItem || existingItems[0];
        
        setFormData(prev => ({
          ...prev,
          name: itemToUse.name,
          partNumber: itemToUse.partNumber,
          brand: itemToUse.brand || '',
          category: itemToUse.category,
          description: itemToUse.description
        }));
        
        if (sameLocationItem) {
          const toastKey = `same-location-${formData.itemId}-${formData.location}-${formData.subLocation}`;
          if (lastToastShown !== toastKey) {
            setLastToastShown(toastKey);
            toast({
              title: "Item Found in Same Location",
              description: `This item already exists in this location. Consider checking in to existing item.`,
              variant: "destructive",
            });
          }
        } else {
          const toastKey = `similar-item-${formData.itemId}-${itemToUse.id}`;
          if (lastToastShown !== toastKey) {
            setLastToastShown(toastKey);
            toast({
              title: "Similar Item Found",
              description: `Auto-filled information from existing item: ${itemToUse.name}`,
            });
          }
        }
      }
    } else {
      // Clear toast tracking when itemId is cleared
      setLastToastShown("");
    }
  }, [formData.itemId, formData.location, formData.subLocation, setFormData, toast, lastToastShown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await submitCheckInForm(formData);
    
    if (!result.success && result.error) {
      toast({
        title: result.error.title,
        description: result.error.description,
        variant: "destructive",
      });
      return false;
    }

    if (result.success && result.itemId) {
      onItemAdded(result.itemId);
      
      toast({
        title: "Item Added & Checked In",
        description: `${formData.name} has been added to inventory and ${formData.quantity} units have been checked in.`,
      });

      return true;
    }

    return false;
  };

  return {
    formData,
    setFormData,
    locations,
    categories,
    brands,
    resetForm,
    handleSubmit,
    updateField
  };
};
