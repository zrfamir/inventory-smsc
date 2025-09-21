
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { inventoryDataService } from "@/services/inventoryDataService";
import { type Location } from "@/types/inventory";
import { useEditorFormState } from "./useEditorFormState";
import { useEditorFormActions } from "./useEditorFormActions";

export const useEditorForm = () => {
  const [searchParams] = useSearchParams();
  const [locations, setLocations] = useState<Location[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);

  const formState = useEditorFormState();
  
  const formActions = useEditorFormActions({
    formData: {
      itemId: formState.itemId,
      itemName: formState.itemName,
      partNumber: formState.partNumber,
      brand: formState.brand,
      category: formState.category,
      quantity: formState.quantity,
      lowStockThreshold: formState.lowStockThreshold,
      location: formState.location,
      subLocation: formState.subLocation,
      description: formState.description,
    },
    editingItem: formState.editingItem,
    isNewItem: formState.isNewItem,
    clearForm: formState.clearForm,
    setSearchItemId: formState.setSearchItemId,
    populateForm: formState.populateForm,
    searchItemId: formState.searchItemId
  });

  useEffect(() => {
    setLocations(inventoryDataService.getLocations());
    setCategories(inventoryDataService.getCategories());
    setBrands(inventoryDataService.getBrands());

    const unsubscribeLocations = inventoryDataService.subscribeToLocations(setLocations);
    const unsubscribeCategories = inventoryDataService.subscribeToCategories(setCategories);
    const unsubscribeBrands = inventoryDataService.subscribeToBrands(setBrands);

    const urlItemId = searchParams.get('itemId');
    if (urlItemId) {
      formState.setSearchItemId(urlItemId);
      formActions.handleSearchItem(urlItemId);
    }

    return () => {
      unsubscribeLocations();
      unsubscribeCategories();
      unsubscribeBrands();
    };
  }, [searchParams]);

  return {
    ...formState,
    ...formActions,
    locations,
    categories,
    brands,
  };
};
