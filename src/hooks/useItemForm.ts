
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem, type Location } from "@/services/inventoryDataService";

interface UseItemFormProps {
  item?: InventoryItem | null;
  onSuccess?: () => void;
}

export const useItemForm = ({ item, onSuccess }: UseItemFormProps = {}) => {
  const { toast } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    itemId: "",
    name: "",
    partNumber: "",
    category: "",
    quantity: "",
    lowStockThreshold: 5,
    location: "",
    subLocation: "",
    description: "",
    brand: "",
    images: [] as string[],
    stockAlertEnabled: false,
  });

  // Load dropdown data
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

  // Populate form when item changes
  useEffect(() => {
    if (item && locations.length > 0) {
      // Find location ID from location name
      const locationId = locations.find(loc => loc.name === item.location)?.id || item.location || "";
      
      console.log('useItemForm: Populating form for item:', item.itemId);
      console.log('useItemForm: item.location:', item.location);
      console.log('useItemForm: item.subLocation:', item.subLocation);
      console.log('useItemForm: found locationId:', locationId);
      
      setFormData(prev => {
        // Only update if this is actually a different item or if the form is empty
        if (prev.itemId !== item.itemId || !prev.itemId) {
          return {
            itemId: item.itemId || "",
            name: item.name || "",
            partNumber: item.partNumber || "",
            category: item.category || "",
            quantity: item.quantity?.toString() || "0",
            lowStockThreshold: item.lowStockThreshold || 5,
            location: locationId,
            subLocation: item.subLocation || "",
            description: item.description || "",
            brand: item.brand || "",
            images: item.images || [],
            stockAlertEnabled: item.stockAlertEnabled ?? false,
          };
        }
        return prev;
      });
    } else if (!item) {
      // Clear form for new item
      console.log('useItemForm: Clearing form for new item');
      setFormData({
        itemId: "",
        name: "",
        partNumber: "",
        category: "",
        quantity: "",
        lowStockThreshold: 5,
        location: "",
        subLocation: "",
        description: "",
        brand: "",
        images: [],
        stockAlertEnabled: false,
      });
    }
  }, [item?.id, locations.length]); // Only depend on item ID and locations length, not the full objects

  const updateFormData = (updates: Partial<typeof formData>) => {
    console.log('updateFormData called with:', updates);
    setFormData(prev => {
      const newData = {...prev, ...updates};
      console.log('updateFormData: prev data:', prev);
      console.log('updateFormData: new data:', newData);
      return newData;
    });
  };

  const validateForm = () => {
    if (!formData.itemId || !formData.name || !formData.quantity || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Item ID, Name, Quantity, Location).",
        variant: "destructive",
      });
      return false;
    }

    // Check for duplicate item IDs in the same location
    const existingItems = inventoryDataService.getItemsByItemId(formData.itemId);
    const selectedLocationData = locations.find(loc => loc.id === formData.location);
    const locationName = selectedLocationData?.name || formData.location;
    
    const duplicateInLocation = existingItems.find(existingItem => 
      existingItem.location === locationName && 
      existingItem.subLocation === (formData.subLocation || undefined) &&
      existingItem.id !== item?.id
    );
    
    if (duplicateInLocation) {
      toast({
        title: "Item Already Exists in Location",
        description: `An item with ID "${formData.itemId}" already exists in ${locationName}${formData.subLocation ? ` - ${formData.subLocation}` : ''}. Items must be unique per location.`,
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const saveItem = async () => {
    if (!validateForm()) return false;

    setIsLoading(true);
    try {
      // Convert location ID back to location name to preserve original case
      const selectedLocationData = locations.find(loc => loc.id === formData.location);
      const locationName = selectedLocationData?.name || formData.location;
      
      const itemData = {
        itemId: formData.itemId,
        name: formData.name,
        partNumber: formData.partNumber,
        brand: formData.brand || undefined,
        category: formData.category,
        quantity: parseInt(formData.quantity),
        lowStockThreshold: formData.lowStockThreshold || 5,
        stockAlertEnabled: formData.stockAlertEnabled,
        location: locationName,
        subLocation: formData.subLocation || undefined,
        description: formData.description,
        images: formData.images
      };

      if (item) {
        // Update existing item
        const updatedItem = { ...item, ...itemData };
        await inventoryDataService.updateItem(updatedItem);
        toast({
          title: "Item Updated",
          description: `${formData.name} has been updated successfully.`,
        });
      } else {
        // Create new item
        await inventoryDataService.addItem(itemData);
        toast({
          title: "Item Created",
          description: `${formData.name} has been added to inventory.`,
        });
      }

      onSuccess?.();
      return true;
    } catch (error) {
      console.error("Error saving item:", error);
      toast({
        title: "Error",
        description: "Failed to save item. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const isEditing = !!item;

  return {
    formData,
    updateFormData,
    locations,
    categories,
    brands,
    saveItem,
    isLoading,
    isEditing
  };
};
