
import { locationService } from "@/services/cache/locationService";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { localCompatibilityService } from "@/services/localStorage/localCompatibilityService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { userService } from "@/services/userService";
import { type InventoryItem, type Location } from "@/types/inventory";

class InventoryDataService {
  private items: InventoryItem[] = [];
  private subscribers: Array<(data: InventoryItem[]) => void> = [];
  private isInitialized: boolean = false;

  // Location methods
  getLocations() {
    return locationService.getLocations();
  }

  getLocationName(locationId: string) {
    return locationService.getLocationName(locationId);
  }

  addLocation(name: string) {
    return locationService.addLocation(name);
  }

  removeLocation(id: string) {
    return locationService.removeLocation(id);
  }

  addSubLocation(locationId: string, subLocation: string) {
    return locationService.addSubLocation(locationId, subLocation);
  }

  removeSubLocation(locationId: string, subLocation: string) {
    return locationService.removeSubLocation(locationId, subLocation);
  }

  setLocationPhoto(id: string, photo: string | null) {
    return locationService.setLocationPhoto(id, photo);
  }

  getLocationPhoto(id: string) {
    return locationService.getLocationPhoto(id);
  }

  setSubLocationPhoto(locationId: string, subLocation: string, photo: string | null) {
    return locationService.setSubLocationPhoto(locationId, subLocation, photo);
  }

  getSubLocationPhoto(locationId: string, subLocation: string) {
    return locationService.getSubLocationPhoto(locationId, subLocation);
  }

  getLocationByName(name: string) {
    return locationService.getLocationByName(name);
  }

  getLocationCount() {
    return locationService.getLocationCount();
  }

  subscribeToLocations(callback: any) {
    return locationService.subscribe(callback);
  }

  // Category methods - cached for synchronous access
  private categories: string[] = [];
  private brands: string[] = [];
  private categorySubscribers: Array<(categories: string[]) => void> = [];
  private brandSubscribers: Array<(brands: string[]) => void> = [];

  getCategories(): string[] {
    return this.categories;
  }

  async addCategory(category: string) {
    const result = await localCategoryService.addCategory(category);
    await this.refreshCategoriesAndBrands(); // Refresh cache
    this.notifyCategorySubscribers();
    return result;
  }

  async removeCategory(category: string) {
    const result = await localCategoryService.removeCategory(category);
    await this.refreshCategoriesAndBrands(); // Refresh cache
    this.notifyCategorySubscribers();
    return result;
  }

  getCategoryCount(): number {
    return this.categories.length;
  }

  subscribeToCategories(callback: (categories: string[]) => void) {
    this.categorySubscribers.push(callback);
    // Immediately call with current data
    callback(this.categories);
    return () => {
      this.categorySubscribers = this.categorySubscribers.filter(cb => cb !== callback);
    };
  }

  private notifyCategorySubscribers() {
    this.categorySubscribers.forEach(callback => callback(this.categories));
  }

  // Brand methods - cached for synchronous access
  getBrands(): string[] {
    return this.brands;
  }

  async addBrand(brand: string) {
    const result = await localBrandService.addBrand(brand);
    await this.refreshCategoriesAndBrands(); // Refresh cache
    this.notifyBrandSubscribers();
    return result;
  }

  async removeBrand(brand: string) {
    const result = await localBrandService.removeBrand(brand);
    await this.refreshCategoriesAndBrands(); // Refresh cache
    this.notifyBrandSubscribers();
    return result;
  }

  subscribeToBrands(callback: (brands: string[]) => void) {
    this.brandSubscribers.push(callback);
    // Immediately call with current data
    callback(this.brands);
    return () => {
      this.brandSubscribers = this.brandSubscribers.filter(cb => cb !== callback);
    };
  }

  private notifyBrandSubscribers() {
    this.brandSubscribers.forEach(callback => callback(this.brands));
  }

  async refreshBrands(): Promise<void> {
    try {
      this.brands = await localBrandService.getAllBrands();
    } catch (error) {
      console.error('Error refreshing brands:', error);
      throw error;
    }
  }

  // Helper method to refresh categories and brands cache
  async refreshCategoriesAndBrands(): Promise<void> {
    try {
      const newCategories = await localCategoryService.getAllCategories();
      const newBrands = await localBrandService.getAllBrands();
      
      // Always update with localStorage data (can be empty arrays)
      this.categories = newCategories;
      this.brands = newBrands;
    } catch (error) {
      console.error('Error refreshing categories and brands:', error);
    }
  }

  // Item methods - fully async with localStorage
  async loadAllItems(): Promise<InventoryItem[]> {
    try {
      console.log('Loading all items from localStorage...');
      this.items = await localCompatibilityService.getAllItems();
      this.isInitialized = true;
      console.log(`Loaded ${this.items.length} items from localStorage`);
      
      // Extract and populate locations/sub-locations from loaded items
      this.populateLocationsFromItems();
      
      // Load categories and brands from localStorage
      await this.populateCategoriesAndBrandsFromItems();
      
      this.notify();
      return this.items;
    } catch (error) {
      console.error('Error loading items:', error);
      // Initialize with empty state instead of throwing
      this.items = [];
      this.categories = [];
      this.brands = [];
      this.isInitialized = true; // Mark as initialized to prevent further hanging
      console.warn('App initialized with empty data due to loading error');
      this.notify();
      return this.items;
    }
  }
  
  private populateLocationsFromItems(): void {
    const locationMap = new Map<string, Set<string>>();
    
    // Group items by location and collect sub-locations
    this.items.forEach(item => {
      if (item.location) {
        if (!locationMap.has(item.location)) {
          locationMap.set(item.location, new Set());
        }
        if (item.subLocation) {
          locationMap.get(item.location)!.add(item.subLocation);
        }
      }
    });
    
    console.log('Location map from items:', Array.from(locationMap.entries()));
    
    // Add locations and sub-locations to locationService
    locationMap.forEach((subLocations, locationName) => {
      // Add location if it doesn't exist
      const existingLocation = locationService.getLocations().find(loc => loc.name === locationName);
      if (!existingLocation) {
        locationService.addLocation(locationName);
      }
      
      // Add sub-locations
      const locationId = locationName.toLowerCase().replace(/\s+/g, '-');
      subLocations.forEach(subLocation => {
        locationService.addSubLocation(locationId, subLocation);
      });
    });
    
    console.log('Populated locations:', locationService.getLocations());
  }
  
  private async populateCategoriesAndBrandsFromItems(): Promise<void> {
    try {
      const uniqueCategories = new Set<string>();
      const uniqueBrands = new Set<string>();
      
      // Extract unique categories and brands from items
      this.items.forEach(item => {
        if (item.category) {
          uniqueCategories.add(item.category);
        }
        if (item.brand) {
          uniqueBrands.add(item.brand);
        }
      });
      
      console.log('Categories from items:', Array.from(uniqueCategories));
      console.log('Brands from items:', Array.from(uniqueBrands));
      
      // Ensure categories and brands exist in localStorage
      try {
        await localCategoryService.ensureCategoriesExist(Array.from(uniqueCategories));
        await localBrandService.ensureBrandsExist(Array.from(uniqueBrands));
        
        // Update local cache
        this.categories = await localCategoryService.getAllCategories();
        this.brands = await localBrandService.getAllBrands();
      } catch (storageError) {
        console.warn('Failed to sync categories/brands with localStorage, using extracted data:', storageError);
        // Fallback to using extracted data
        this.categories = Array.from(uniqueCategories);
        this.brands = Array.from(uniqueBrands);
      }
      
      console.log('Populated categories:', this.categories);
      console.log('Populated brands:', this.brands);
    } catch (error) {
      console.error('Error populating categories and brands:', error);
      // Set empty arrays as fallback
      this.categories = [];
      this.brands = [];
    }
  }

  // Synchronous method to get cached items
  getAllItems(): InventoryItem[] {
    return this.items;
  }

  // Async method to refresh from database
  async refreshItems(): Promise<InventoryItem[]> {
    return await this.loadAllItems();
  }

  getItemByItemId(itemId: string): InventoryItem | undefined {
    return this.items.find(item => item.itemId === itemId);
  }

  // Get ALL items with the same itemId (for multi-location support)
  getItemsByItemId(itemId: string): InventoryItem[] {
    return this.items.filter(item => item.itemId === itemId);
  }

  async addItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
    try {
      console.log('Adding item to localStorage:', item);
      const newItem = await localCompatibilityService.addItem(item);
      this.items.unshift(newItem);
      
      // Log the add operation to activity logs
      const currentUser = userService.getCurrentUser();
      await inventoryLogService.addLogEntry({
        itemId: newItem.itemId,
        itemName: newItem.name,
        action: 'add',
        quantity: newItem.quantity,
        user: currentUser?.name || 'System',
        reason: 'New item manually added to inventory',
        location: newItem.location,
        subLocation: newItem.subLocation
      });
      
      this.notify();
      console.log('Item added successfully:', newItem);
      return newItem;
    } catch (error) {
      console.error('Error adding item:', error);
      throw error;
    }
  }

  async updateItem(item: InventoryItem): Promise<InventoryItem> {
    try {
      console.log('Updating item in localStorage:', item);
      
      // Get original item for comparison
      const originalItem = this.items.find(i => i.id === item.id);
      
      const updatedItem = await localCompatibilityService.updateItem(item);
      const index = this.items.findIndex(i => i.id === item.id);
      if (index !== -1) {
        this.items[index] = updatedItem;
        this.notify();
      }
      
      // Log the update with specific changes
      if (originalItem) {
        let logReason = 'Item updated';
        let logQuantity = 0;
        
        // Check for quantity changes specifically
        if (originalItem.quantity !== updatedItem.quantity) {
          const quantityDiff = updatedItem.quantity - originalItem.quantity;
          logQuantity = quantityDiff;
          
          if (quantityDiff > 0) {
            logReason = `Quantity increased by ${quantityDiff} (${originalItem.quantity} → ${updatedItem.quantity})`;
          } else {
            logReason = `Quantity decreased by ${Math.abs(quantityDiff)} (${originalItem.quantity} → ${updatedItem.quantity})`;
          }
        }
        
        // Check for other notable changes
        const changes: string[] = [];
        if (originalItem.name !== updatedItem.name) changes.push(`name: ${originalItem.name} → ${updatedItem.name}`);
        if (originalItem.location !== updatedItem.location) changes.push(`location: ${originalItem.location} → ${updatedItem.location}`);
        if (originalItem.category !== updatedItem.category) changes.push(`category: ${originalItem.category} → ${updatedItem.category}`);
        
        if (changes.length > 0 && originalItem.quantity === updatedItem.quantity) {
          logReason = `Item details updated: ${changes.join(', ')}`;
        } else if (changes.length > 0 && originalItem.quantity !== updatedItem.quantity) {
          logReason += ` and ${changes.join(', ')}`;
        }
        
        // Log the update
        inventoryLogService.addLogEntry({
          itemId: updatedItem.itemId,
          itemName: updatedItem.name,
          action: 'update',
          quantity: logQuantity,
          user: userService.getCurrentUserName(),
          reason: logReason,
          location: updatedItem.location,
          subLocation: updatedItem.subLocation
        });
      }
      
      console.log('Item updated successfully and logged:', updatedItem);
      return updatedItem;
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  }

  async deleteItem(id: number): Promise<void> {
    try {
      console.log('Deleting item from localStorage:', id);
      
      // Get item data before deletion for logging
      const itemToDelete = this.items.find(item => item.id === id);
      if (!itemToDelete) {
        throw new Error(`Item with ID ${id} not found`);
      }
      
      // Delete the item from legacy storage
      await localCompatibilityService.deleteItem(id);
      
      // Also clean up multi-location templates with the same itemId
      try {
        const { localMultiLocationInventoryService } = await import('@/services/localStorage/localMultiLocationInventoryService');
        const multiLocationItem = await localMultiLocationInventoryService.getItemByItemId(itemToDelete.itemId);
        if (multiLocationItem) {
          await localMultiLocationInventoryService.deleteItemTemplate(multiLocationItem.template.id);
          console.log('Also deleted multi-location template for itemId:', itemToDelete.itemId);
        }
      } catch (mlError) {
        console.warn('Failed to clean up multi-location data:', mlError);
      }
      
      // Log the deletion
      inventoryLogService.logItemDelete(
        itemToDelete.itemId, 
        itemToDelete.name, 
        itemToDelete.quantity, 
        userService.getCurrentUserName(),
        `Item "${itemToDelete.name}" completely removed from inventory (${itemToDelete.quantity} units deleted)`,
        itemToDelete.location,
        itemToDelete.subLocation
      );
      
      this.items = this.items.filter(item => item.id !== id);
      this.notify();
      console.log('Item deleted successfully and logged');
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  }

  // Subscription methods
  subscribe(callback: (data: InventoryItem[]) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private async notify() {
    console.log('inventoryDataService: Notifying subscribers with', this.items.length, 'items');
    this.subscribers.forEach(callback => callback([...this.items]));
    
    // Mark data changed for auto-save
    try {
      const { autoSaveService } = await import('@/services/desktop/autoSaveService');
      autoSaveService.markDataChanged();
    } catch (error) {
      // Auto-save service not available, ignore
    }
  }

  // Quantity management methods
  async checkInItem(itemId: number, quantity: number): Promise<void> {
    const item = this.items.find(item => item.id === itemId);
    if (item) {
      const updatedItem = { ...item, quantity: item.quantity + quantity };
      await this.updateItem(updatedItem);
    }
  }

  async checkOutItem(itemId: number, quantity: number): Promise<boolean> {
    const item = this.items.find(item => item.id === itemId);
    if (item && item.quantity >= quantity) {
      const updatedItem = { ...item, quantity: item.quantity - quantity };
      await this.updateItem(updatedItem);
      return true;
    }
    return false;
  }

  // Utility methods
  getTotalItems(): number {
    return this.items.length;
  }

  getLastUpdated(): string {
    return new Date().toLocaleString();
  }

  // Helper method to ensure data is loaded
  async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.loadAllItems();
    }
  }
}

export const inventoryDataService = new InventoryDataService();
export type { InventoryItem, Location } from "@/types/inventory";
