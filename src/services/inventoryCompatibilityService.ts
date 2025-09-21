import { localMultiLocationInventoryService as multiLocationInventoryService } from "@/services/localStorage/localMultiLocationInventoryService";
import { type InventoryItem } from "@/types/inventory";
import { type MultiLocationItem } from "@/types/multiLocationInventory";

/**
 * Compatibility service that transforms new multi-location inventory data
 * into the old InventoryItem format for backward compatibility.
 * This ensures the dashboard works exactly the same while using the new system.
 */
class InventoryCompatibilityService {
  /**
   * Transforms MultiLocationItem to multiple InventoryItems (one per location)
   * This maintains the same data structure the dashboard expects.
   */
  private transformMultiLocationToInventoryItems(multiLocationItem: MultiLocationItem): InventoryItem[] {
    return multiLocationItem.locations.map(location => ({
      // Use location.id as a unique identifier (converted to number for compatibility)
      id: this.locationIdToNumber(location.id),
      itemId: multiLocationItem.template.itemId,
      name: multiLocationItem.template.name,
      partNumber: multiLocationItem.template.partNumber || "",
      category: multiLocationItem.template.category,
      quantity: location.quantity,
      lowStockThreshold: location.lowStockThreshold,
      location: location.location,
      subLocation: location.subLocation,
      description: multiLocationItem.template.description || "",
      brand: multiLocationItem.template.brand || "",
      stockAlertEnabled: multiLocationItem.template.stockAlertEnabled, // Include stock alert setting from template
    }));
  }

  /**
   * Convert string UUID to number for backward compatibility
   * Uses a simple hash function to ensure uniqueness
   */
  private locationIdToNumber(uuid: string): number {
    let hash = 0;
    for (let i = 0; i < uuid.length; i++) {
      const char = uuid.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get all inventory items in the old format
   * This replaces the old getAllItems() method with new multi-location data
   */
  async getAllItems(): Promise<InventoryItem[]> {
    try {
      const multiLocationItems = await multiLocationInventoryService.getAllItemsWithLocations();
      
      const inventoryItems: InventoryItem[] = [];
      
      for (const multiLocationItem of multiLocationItems) {
        const transformedItems = this.transformMultiLocationToInventoryItems(multiLocationItem);
        inventoryItems.push(...transformedItems);
      }
      
      // Sort by name for consistency with old behavior
      return inventoryItems.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      console.error('Error fetching inventory items from new system:', error);
      throw error;
    }
  }

  /**
   * Get item by item ID - returns first location found
   * Maintains compatibility with old single-location lookups
   */
  async getItemByItemId(itemId: string): Promise<InventoryItem | null> {
    try {
      const multiLocationItem = await multiLocationInventoryService.getItemByItemId(itemId);
      if (!multiLocationItem || multiLocationItem.locations.length === 0) {
        return null;
      }
      
      const transformedItems = this.transformMultiLocationToInventoryItems(multiLocationItem);
      return transformedItems[0]; // Return first location for compatibility
    } catch (error) {
      console.error('Error fetching item by ID from new system:', error);
      return null;
    }
  }

  /**
   * Add item - creates both template and location
   * Maintains compatibility with old add item functionality
   */
  async addItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
    try {
      // Create template
      const template = await multiLocationInventoryService.createItemTemplate({
        itemId: item.itemId,
        name: item.name,
        partNumber: item.partNumber,
        category: item.category,
        brand: item.brand,
        description: item.description,
      });

      // Create location
      const location = await multiLocationInventoryService.createItemLocation({
        itemTemplateId: template.id,
        location: item.location,
        subLocation: item.subLocation,
        quantity: item.quantity,
        lowStockThreshold: item.lowStockThreshold,
      });

      // Return in old format
      return {
        id: this.locationIdToNumber(location.id),
        itemId: template.itemId,
        name: template.name,
        partNumber: template.partNumber || "",
        category: template.category,
        quantity: location.quantity,
        lowStockThreshold: location.lowStockThreshold,
        location: location.location,
        subLocation: location.subLocation,
        description: template.description || "",
        brand: template.brand || "",
        stockAlertEnabled: template.stockAlertEnabled, // Include stock alert setting from template
      };
    } catch (error) {
      console.error('Error adding item to new system:', error);
      throw error;
    }
  }

  /**
   * Update item - updates the location data
   * Maintains compatibility with old update functionality
   */
  async updateItem(item: InventoryItem): Promise<InventoryItem> {
    try {
      // Find the multi-location item
      const multiLocationItem = await multiLocationInventoryService.getItemByItemId(item.itemId);
      if (!multiLocationItem) {
        throw new Error(`Item with ID ${item.itemId} not found`);
      }

      // Update template
      await multiLocationInventoryService.updateItemTemplate(multiLocationItem.template.id, {
        itemId: item.itemId,
        name: item.name,
        partNumber: item.partNumber,
        category: item.category,
        brand: item.brand,
        description: item.description,
      });

      // Find the specific location to update (by matching location and subLocation)
      const targetLocation = multiLocationItem.locations.find(loc => 
        loc.location === item.location && 
        (loc.subLocation || "") === (item.subLocation || "")
      );

      if (targetLocation) {
        // Update existing location
        await multiLocationInventoryService.updateItemLocation(targetLocation.id, {
          itemTemplateId: multiLocationItem.template.id,
          location: item.location,
          subLocation: item.subLocation,
          quantity: item.quantity,
          lowStockThreshold: item.lowStockThreshold,
        });
      } else {
        // Create new location if not found
        await multiLocationInventoryService.createItemLocation({
          itemTemplateId: multiLocationItem.template.id,
          location: item.location,
          subLocation: item.subLocation,
          quantity: item.quantity,
          lowStockThreshold: item.lowStockThreshold,
        });
      }

      return item;
    } catch (error) {
      console.error('Error updating item in new system:', error);
      throw error;
    }
  }

  /**
   * Delete item - removes location or entire item if last location
   * Maintains compatibility with old delete functionality
   */
  async deleteItem(id: number): Promise<void> {
    try {
      // This is tricky - we need to find the location by the hashed ID
      // For now, we'll implement a workaround by getting all items and finding the match
      const allItems = await this.getAllItems();
      const targetItem = allItems.find(item => item.id === id);
      
      if (!targetItem) {
        throw new Error(`Item with ID ${id} not found`);
      }

      const multiLocationItem = await multiLocationInventoryService.getItemByItemId(targetItem.itemId);
      if (!multiLocationItem) {
        throw new Error(`Multi-location item with ID ${targetItem.itemId} not found`);
      }

      // Find the specific location to delete
      const targetLocation = multiLocationItem.locations.find(loc => 
        loc.location === targetItem.location && 
        (loc.subLocation || "") === (targetItem.subLocation || "")
      );

      if (targetLocation) {
        await multiLocationInventoryService.deleteItemLocation(targetLocation.id);
        
        // If this was the last location, delete the template too
        if (multiLocationItem.locations.length === 1) {
          await multiLocationInventoryService.deleteItemTemplate(multiLocationItem.template.id);
        }
      }
    } catch (error) {
      console.error('Error deleting item from new system:', error);
      throw error;
    }
  }
}

export const inventoryCompatibilityService = new InventoryCompatibilityService();