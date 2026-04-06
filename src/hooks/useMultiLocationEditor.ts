import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { localMultiLocationInventoryService as multiLocationInventoryService } from "@/services/localStorage/localMultiLocationInventoryService";
import { inventoryDataService } from "@/services/inventoryDataService";
import { categoryPrefixService } from "@/services/categoryPrefixService";
import { userService } from "@/services/userService";

import { type MultiLocationItem, type CreateItemTemplateData } from "@/types/multiLocationInventory";
import { type Location } from "@/types/inventory";

interface LocationEntry {
  id: string;
  location: string;
  subLocation: string;
  quantity: string;
  lowStockThreshold: string;
}

interface FormData {
  itemId: string;
  name: string;
  partNumber: string;
  brand: string;
  category: string;
  description: string;
  stockAlertEnabled: boolean;
  images?: string[];
}

interface UseMultiLocationEditorProps {
  item?: MultiLocationItem | null;
  onSuccess?: () => void;
}

export const useMultiLocationEditor = ({ item, onSuccess }: UseMultiLocationEditorProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Form data for item template
  const [formData, setFormData] = useState<FormData>({
    itemId: "",
    name: "",
    partNumber: "",
    brand: "",
    category: "",
    description: "",
    stockAlertEnabled: true,
    images: [],
  });

  // Location entries
  const [locationEntries, setLocationEntries] = useState<LocationEntry[]>([]);

  // Debug wrapper for setLocationEntries
  const debugSetLocationEntries = (newEntries: LocationEntry[] | ((prev: LocationEntry[]) => LocationEntry[])) => {
    setLocationEntries(prev => {
      const result = typeof newEntries === 'function' ? newEntries(prev) : newEntries;
      return result;
    });
  };

  // Available options
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);

  // Load available options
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

  // Track if we've initialized for add mode to prevent clearing existing entries
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (item) {
      setFormData({
        itemId: item.template.itemId,
        name: item.template.name,
        partNumber: item.template.partNumber || "",
        brand: item.template.brand || "",
        category: item.template.category,
        description: item.template.description || "",
        stockAlertEnabled: item.template.stockAlertEnabled ?? true,
        images: item.template.images || [],
      });

      const entries: LocationEntry[] = item.locations.map(loc => ({
        id: loc.id,
        location: loc.location,
        subLocation: loc.subLocation || "",
        quantity: loc.quantity.toString(),
        lowStockThreshold: loc.lowStockThreshold.toString(),
      }));
      setLocationEntries(entries);
      console.log('📍 useMultiLocationEditor: Set entries from item:', entries);
      setIsInitialized(true);
    } else if (!isInitialized) {
      // Only clear state when first entering add mode, not on every re-render
      setFormData({
        itemId: "",
        name: "",
        partNumber: "",
        brand: "",
        category: "",
        description: "",
        stockAlertEnabled: true,
        images: [],
      });
      setLocationEntries([]);
      console.log('🧹 useMultiLocationEditor: Cleared entries for add mode');
      setIsInitialized(true);
    }
  }, [item, isInitialized]);

  // Debug useEffect to monitor locationEntries changes
  useEffect(() => {
    console.log('🔍 locationEntries state changed:', locationEntries);
  }, [locationEntries]);

  const updateFormData = useCallback((updates: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
    // Clear related errors
    setErrors(prev => {
      const newErrors = { ...prev };
      Object.keys(updates).forEach(key => {
        delete newErrors[key];
      });
      return newErrors;
    });
  }, []);

  const generateItemId = useCallback(async () => {
    try {
      if (!formData.category) {
        toast({
          title: "Category Required",
          description: "Please select a category before generating an Item ID",
          variant: "destructive",
        });
        return;
      }

      // Use local storage-based ID generation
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
      
      // Double-check uniqueness
      if (existingIds.includes(formattedId)) {
        while (existingIds.includes(`${prefix}${nextId.toString().padStart(3, '0')}`)) {
          nextId++;
        }
        const finalId = `${prefix}${nextId.toString().padStart(3, '0')}`;
        updateFormData({ itemId: finalId });
        
        // Log ID generation to history
        const currentUser = userService.getCurrentUser();
        categoryPrefixService.logIDGeneration(finalId, formData.category, currentUser?.name);
        
        toast({
          title: "ID Generated",
          description: `Generated unique item ID: ${finalId}`,
        });
        
        return;
      }
      
      updateFormData({ itemId: formattedId });
      
      // Log ID generation to history
      const currentUser = userService.getCurrentUser();
      categoryPrefixService.logIDGeneration(formattedId, formData.category, currentUser?.name);
      
      toast({
        title: "ID Generated",
        description: `Generated unique item ID: ${formattedId}`,
      });
    } catch (error) {
      console.error('Error in generateItemId:', error);
      toast({
        title: "ID Generation Error",
        description: "Failed to generate item ID.",
        variant: "destructive",
      });
    }
  }, [formData.category, toast, updateFormData]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate basic info
    if (!formData.itemId.trim()) newErrors.itemId = "Item ID is required";
    if (!formData.name.trim()) newErrors.name = "Item name is required";
    if (!formData.category.trim()) newErrors.category = "Category is required";

    // Validate locations
    if (locationEntries.length === 0) {
      newErrors.locations = "At least one location is required";
    } else {
      // Check for duplicates and invalid entries
      const locationCombos = new Set<string>();
      let hasInvalidEntry = false;

      for (const entry of locationEntries) {
        if (!entry.location.trim()) {
          newErrors.locations = "All locations must have a location selected";
          hasInvalidEntry = true;
          break;
        }

        if (!entry.quantity || parseInt(entry.quantity) < 0) {
          newErrors.locations = "All locations must have valid quantities";
          hasInvalidEntry = true;
          break;
        }

        const combo = `${entry.location}|${entry.subLocation}`;
        if (locationCombos.has(combo)) {
          newErrors.locations = "Duplicate location combinations are not allowed";
          hasInvalidEntry = true;
          break;
        }
        locationCombos.add(combo);
      }
    }

    // Check if item ID already exists (for new items)
    if (!item && formData.itemId) {
      // Check both old and new inventory systems
      const existingOld = inventoryDataService.getItemByItemId(formData.itemId);
      if (existingOld) {
        newErrors.itemId = "Item ID already exists in legacy inventory";
      } else {
        // Check new multi-location system
        try {
          // This will be checked server-side, but we can add a client-side check if needed
          // For now, we'll rely on server-side validation and show a better error message
        } catch (error) {
          // Server-side will catch duplicates
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveItem = useCallback(async (): Promise<boolean> => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors before saving",
        variant: "destructive",
      });
      return false;
    }

    setIsLoading(true);
    
    try {
      if (item) {
        // Update existing item
        await multiLocationInventoryService.updateItemTemplate(item.template.id, {
          itemId: formData.itemId,
          name: formData.name,
          partNumber: formData.partNumber,
          category: formData.category,
          brand: formData.brand,
          description: formData.description,
          stockAlertEnabled: formData.stockAlertEnabled,
        });

        // Handle location updates (simplified - you might want more sophisticated sync)
        const currentLocationIds = item.locations.map(loc => loc.id);
        const updatedLocationIds = locationEntries.filter(entry => 
          currentLocationIds.includes(entry.id)
        ).map(entry => entry.id);

        // Remove deleted locations
        for (const currentId of currentLocationIds) {
          if (!updatedLocationIds.includes(currentId)) {
            await multiLocationInventoryService.deleteItemLocation(currentId);
          }
        }

        // Update existing and create new locations
        for (const entry of locationEntries) {
          if (currentLocationIds.includes(entry.id)) {
            // Update existing
            await multiLocationInventoryService.updateItemLocation(entry.id, {
              itemTemplateId: item.template.id,
              location: entry.location,
              subLocation: entry.subLocation || undefined,
              quantity: parseInt(entry.quantity),
              lowStockThreshold: parseInt(entry.lowStockThreshold),
            });
          } else {
            // Create new
            await multiLocationInventoryService.createItemLocation({
              itemTemplateId: item.template.id,
              location: entry.location,
              subLocation: entry.subLocation || undefined,
              quantity: parseInt(entry.quantity),
              lowStockThreshold: parseInt(entry.lowStockThreshold),
            });
          }
        }

        toast({
          title: "Item Updated",
          description: `${formData.name} has been updated successfully`,
        });
      } else {
        // Create new item
        const template = await multiLocationInventoryService.createItemTemplate({
          itemId: formData.itemId,
          name: formData.name,
          partNumber: formData.partNumber,
          category: formData.category,
          brand: formData.brand,
          description: formData.description,
          stockAlertEnabled: formData.stockAlertEnabled,
        });

        // Create locations
        for (const entry of locationEntries) {
          await multiLocationInventoryService.createItemLocation({
            itemTemplateId: template.id,
            location: entry.location,
            subLocation: entry.subLocation || undefined,
            quantity: parseInt(entry.quantity),
            lowStockThreshold: parseInt(entry.lowStockThreshold),
          });
        }

        // Also add to main inventory system for dashboard compatibility
        const totalQuantity = locationEntries.reduce((sum, entry) => sum + parseInt(entry.quantity), 0);
        const primaryLocation = locationEntries[0]; // Use first location as primary
        
        await inventoryDataService.addItem({
          itemId: formData.itemId,
          name: formData.name,
          partNumber: formData.partNumber,
          brand: formData.brand,
          category: formData.category,
          quantity: totalQuantity,
          lowStockThreshold: parseInt(primaryLocation.lowStockThreshold),
          location: primaryLocation.location,
          subLocation: primaryLocation.subLocation || undefined,
          description: formData.description,
          stockAlertEnabled: formData.stockAlertEnabled,
          images: formData.images || [],
        });

        toast({
          title: "Item Created",
          description: `${formData.name} has been added to inventory`,
        });
      }

      onSuccess?.();
      return true;
    } catch (error) {
      console.error('Error saving item:', error);
      
      // Handle specific database errors
      let errorMessage = "Failed to save item";
      if (error && typeof error === 'object' && 'code' in error) {
        switch (error.code) {
          case '23505':
            if (error.message?.includes('item_id_key')) {
              errorMessage = `Item ID "${formData.itemId}" already exists. Please use a different ID or generate a new one.`;
            } else {
              errorMessage = "This item configuration already exists";
            }
            break;
          default:
            errorMessage = error.message || "Failed to save item";
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Save Error",
        description: errorMessage,
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [formData, locationEntries, item, toast, onSuccess]);

  const refreshBrands = useCallback(async () => {
    try {
      await inventoryDataService.refreshBrands();
      setBrands(inventoryDataService.getBrands());
    } catch (error) {
      console.error('Error refreshing brands:', error);
      toast({
        title: "Error",
        description: "Failed to refresh brands list",
        variant: "destructive",
      });
    }
  }, [toast]);

  return {
    formData,
    updateFormData,
    locationEntries,
    setLocationEntries: debugSetLocationEntries,
    locations,
    categories,
    brands,
    errors,
    isLoading,
    saveItem,
    generateItemId,
    refreshBrands,
  };
};