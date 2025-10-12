import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryDataService, type InventoryItem, type Location } from "@/services/inventoryDataService";
import { categoryPrefixService } from "@/services/categoryPrefixService";
import { userService } from "@/services/userService";

interface FormData {
  itemId: string;
  name: string;
  partNumber: string;
  category: string;
  brand: string;
  quantity: string;
  lowStockThreshold: string;
  location: string;
  subLocation: string;
  description: string;
}

interface FormErrors {
  [key: string]: string;
}

interface UseModernItemFormProps {
  item?: InventoryItem | null;
  onSuccess?: () => void;
}

export const useModernItemForm = ({ item, onSuccess }: UseModernItemFormProps = {}) => {
  const { toast } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState<FormData>({
    itemId: "",
    name: "",
    partNumber: "",
    category: "",
    brand: "",
    quantity: "",
    lowStockThreshold: "5",
    location: "",
    subLocation: "",
    description: ""
  });

  // Load dropdown data
  useEffect(() => {
    const loadData = async () => {
      await inventoryDataService.ensureInitialized();
      setLocations(inventoryDataService.getLocations());
      setCategories(inventoryDataService.getCategories());
      setBrands(inventoryDataService.getBrands());
    };

    loadData();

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
    if (item) {
      setFormData({
        itemId: item.itemId || "",
        name: item.name || "",
        partNumber: item.partNumber || "",
        category: item.category || "",
        brand: item.brand || "",
        quantity: item.quantity?.toString() || "0",
        lowStockThreshold: item.lowStockThreshold?.toString() || "5",
        location: item.location || "",
        subLocation: item.subLocation || "",
        description: item.description || ""
      });
    } else {
      // Clear form for new item, but keep generated ID if exists
      setFormData(prev => ({
        itemId: prev.itemId, // Keep generated ID
        name: "",
        partNumber: "",
        category: "",
        brand: "",
        quantity: "",
        lowStockThreshold: "5",
        location: "",
        subLocation: "",
        description: ""
      }));
    }
    setErrors({});
  }, [item]);

  const updateFormData = (updates: Partial<FormData>) => {
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      
      // Clear related errors when fields are updated
      const newErrors = { ...errors };
      Object.keys(updates).forEach(key => {
        delete newErrors[key];
      });
      setErrors(newErrors);
      
      return newData;
    });
  };

  const generateItemId = (): string => {
    if (!formData.category) {
      toast({
        title: "Category Required",
        description: "Please select a category before generating an Item ID",
        variant: "destructive",
      });
      return "";
    }

    const allItems = inventoryDataService.getAllItems();
    const existingIds = allItems.map(item => item.itemId);
    
    // Get prefix for the selected category
    const prefix = categoryPrefixService.getPrefixForCategory(formData.category);
    
    // Extract numeric parts from existing IDs with this prefix
    const pattern = new RegExp(`^${prefix}(\\d+)$`, 'i');
    const numericIds = existingIds
      .filter(id => pattern.test(id))
      .map(id => {
        const match = id.match(pattern);
        return match ? parseInt(match[1]) : 0;
      })
      .filter(num => num > 0)
      .sort((a, b) => a - b);
    
    // Find the first gap in the sequence, starting from 1
    let nextId = 1;
    for (const id of numericIds) {
      if (id === nextId) {
        nextId++;
      } else if (id > nextId) {
        // Found a gap, use the current nextId
        break;
      }
    }
    
    // Format with prefix and zero-padding
    const formattedId = `${prefix}${nextId.toString().padStart(3, '0')}`;
    
    // Double-check uniqueness to prevent race conditions
    if (existingIds.includes(formattedId)) {
      while (existingIds.includes(`${prefix}${nextId.toString().padStart(3, '0')}`)) {
        nextId++;
      }
      return `${prefix}${nextId.toString().padStart(3, '0')}`;
    }
    
    // Log ID generation to history
    const currentUser = userService.getCurrentUser();
    categoryPrefixService.logIDGeneration(
      formattedId,
      formData.category,
      currentUser?.name
    );
    
    return formattedId;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required field validation
    if (!formData.itemId) newErrors.itemId = "Item ID is required";
    if (!formData.name) newErrors.name = "Item name is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.location) newErrors.location = "Location is required";
    if (!formData.quantity) newErrors.quantity = "Quantity is required";

    // Type validation
    if (formData.quantity && isNaN(Number(formData.quantity))) {
      newErrors.quantity = "Quantity must be a number";
    }

    if (formData.lowStockThreshold && isNaN(Number(formData.lowStockThreshold))) {
      newErrors.lowStockThreshold = "Low stock threshold must be a number";
    }

    // Duplicate ID check (only for new items or when ID changes)
    if (formData.itemId) {
      const existingItem = inventoryDataService.getItemByItemId(formData.itemId);
      if (existingItem && existingItem.id !== item?.id) {
        newErrors.itemId = "An item with this ID already exists";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveItem = async (): Promise<boolean> => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return false;
    }

    setIsLoading(true);
    try {
      // Find location name from location ID
      const selectedLocation = locations.find(loc => loc.id === formData.location);
      const locationName = selectedLocation?.name || formData.location;

      const itemData = {
        itemId: formData.itemId,
        name: formData.name,
        partNumber: formData.partNumber || undefined,
        brand: formData.brand || undefined,
        category: formData.category,
        quantity: parseInt(formData.quantity),
        lowStockThreshold: formData.lowStockThreshold ? parseInt(formData.lowStockThreshold) : 5,
        location: locationName,
        subLocation: formData.subLocation || undefined,
        description: formData.description || undefined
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

  return {
    formData,
    updateFormData,
    locations,
    categories,
    brands,
    errors,
    isLoading,
    saveItem,
    generateItemId
  };
};
