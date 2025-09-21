
import { InventoryItem } from "@/types/checklist";
import { inventoryDataService } from "@/services/inventoryDataService";

export const getChecklistData = (): InventoryItem[] => {
  const inventoryItems = inventoryDataService.getAllItems();
  
  return inventoryItems.map(item => ({
    id: item.id,
    name: item.name,
    partNumber: item.partNumber,
    category: item.category,
    description: item.description,
    stockLocations: [
      {
        locationId: item.location,
        locationName: inventoryDataService.getLocationName(item.location),
        quantity: item.quantity,
        lowStockThreshold: 10,
        isVerified: false,
        subLocation: item.subLocation
      }
    ]
  }));
};
