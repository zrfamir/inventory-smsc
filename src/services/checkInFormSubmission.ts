
import { inventoryDataService } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { type CheckInFormData } from "@/types/checkInForm";
import { validateCheckInForm } from "@/utils/checkInFormValidation";

export interface SubmissionResult {
  success: boolean;
  error?: {
    title: string;
    description: string;
  };
  itemId?: number;
}

export const submitCheckInForm = async (formData: CheckInFormData): Promise<SubmissionResult> => {
  // Validate form
  const validationError = validateCheckInForm(formData);
  if (validationError) {
    return {
      success: false,
      error: validationError
    };
  }

  // Check if item with same itemId exists in the same location
  const existingItems = inventoryDataService.getAllItems().filter(
    item => item.itemId === formData.itemId && 
             item.location === formData.location && 
             item.subLocation === formData.subLocation
  );
  
  if (existingItems.length > 0) {
    return {
      success: false,
      error: {
        title: "Item Already Exists in Location",
        description: "An item with this ID already exists in this location. Please choose a different ID or location."
      }
    };
  }

  const quantityNum = parseInt(formData.quantity);

  // Create the new item
  const newItem = {
    itemId: formData.itemId,
    name: formData.name,
    partNumber: formData.partNumber,
    brand: formData.brand || undefined,
    category: formData.category,
    quantity: quantityNum,
    lowStockThreshold: 5, // Default threshold for new items created during check-in
    location: formData.location,
    subLocation: formData.subLocation || undefined,
    description: formData.description,
  };
  
  await inventoryDataService.addItem(newItem);
  
  // Get the newly added item
  const addedItems = inventoryDataService.getAllItems().filter(
    item => item.itemId === formData.itemId && 
             item.location === formData.location && 
             item.subLocation === formData.subLocation
  );
  
  if (addedItems.length > 0) {
    const addedItem = addedItems[addedItems.length - 1]; // Get the most recently added item
    
    // Log the check-in transaction
    inventoryLogService.addLogEntry({
      itemId: addedItem.itemId,
      itemName: addedItem.name,
      action: 'check-in',
      quantity: quantityNum,
      user: formData.user,
      reason: formData.reason || `Initial inventory addition: ${quantityNum} units added to ${addedItem.location}${addedItem.subLocation ? ` - ${addedItem.subLocation}` : ''}`,
      location: addedItem.location,
      subLocation: addedItem.subLocation
    });

    return {
      success: true,
      itemId: addedItem.id
    };
  }

  return {
    success: false,
    error: {
      title: "Submission Error",
      description: "Failed to add item to inventory."
    }
  };
};
