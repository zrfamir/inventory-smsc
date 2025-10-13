import { inventoryDataService } from "@/services/inventoryDataService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { type InventoryItem } from "@/types/inventory";
import { type ExcelRowData } from "./types";

interface ImportResult {
  added: number;
  updated: number;
  skipped: number;
  errors: string[];
  summary: string;
}

interface ExistingItemMatch {
  item: InventoryItem;
  matchType: 'itemId' | 'partNumber' | 'nameAndLocation';
  confidence: number;
}

export class IntelligentImportService {
  
  /**
   * Main import function that intelligently handles existing records
   */
  async importWithIntelligentMerge(importData: ExcelRowData[]): Promise<ImportResult> {
    const result: ImportResult = {
      added: 0,
      updated: 0,
      skipped: 0,
      errors: [],
      summary: ''
    };

    try {
      // Get all existing inventory items for comparison
      await inventoryDataService.ensureInitialized();
      const existingItems = inventoryDataService.getAllItems();
      console.log('Found', existingItems.length, 'existing items for comparison');

      // Ensure categories and brands exist first
      await this.ensureReferencesExist(importData);

      console.log(`Starting batch import of ${importData.length} items...`);

      // Process each imported item in batches to avoid overwhelming the UI
      const batchSize = 10;
      for (let batchStart = 0; batchStart < importData.length; batchStart += batchSize) {
        const batchEnd = Math.min(batchStart + batchSize, importData.length);
        const batch = importData.slice(batchStart, batchEnd);
        
        console.log(`Processing batch ${Math.floor(batchStart / batchSize) + 1}/${Math.ceil(importData.length / batchSize)} (items ${batchStart + 1}-${batchEnd})`);

        // Process batch items without individual notifications
        for (let i = 0; i < batch.length; i++) {
          const excelItem = batch[i];
          const globalIndex = batchStart + i;
          
          try {
            console.log(`Processing item ${globalIndex + 1}/${importData.length}: ${excelItem.itemName}`);
            
            // Find existing match
            const existingMatch = this.findExistingMatch(excelItem, existingItems);
            
            if (existingMatch) {
              // Update existing item without immediate notification
              console.log(`Found existing match for ${excelItem.itemName}: ${existingMatch.matchType}`);
              const updated = await this.updateExistingItemSilent(existingMatch, excelItem);
              if (updated) {
                result.updated++;
                console.log(`Updated existing item: ${excelItem.itemName} (${existingMatch.matchType})`);
              } else {
                result.skipped++;
                console.log(`Skipped item (no changes): ${excelItem.itemName}`);
              }
            } else {
              // Add new item without immediate notification
              console.log(`Adding new item: ${excelItem.itemName}`);
              await this.addNewItemSilent(excelItem);
              result.added++;
              console.log(`Added new item: ${excelItem.itemName}`);
            }
          } catch (error) {
            const errorMsg = `Failed to process ${excelItem.itemName}: ${error instanceof Error ? error.message : 'Unknown error'}`;
            result.errors.push(errorMsg);
            console.error(errorMsg, error);
            // Continue processing other items instead of failing completely
            console.error(`Error details for item ${globalIndex + 1}:`, error);
          }
        }

        // Small delay between batches to prevent UI blocking
        if (batchEnd < importData.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // Trigger a single refresh after all items are processed
      console.log(`Import processing complete. Refreshing inventory data...`);
      await inventoryDataService.refreshItems();
      
      // Force re-initialization to ensure subscribers get notified
      console.log('Import complete. Forcing data sync to all subscribers...');

      result.summary = this.generateSummary(result);
      console.log('Import completed:', result);
      
      return result;
    } catch (error) {
      throw new Error(`Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find existing item that matches the imported data
   */
  private findExistingMatch(excelItem: ExcelRowData, existingItems: InventoryItem[]): ExistingItemMatch | null {
    console.log(`Looking for existing match for item: ${excelItem.itemName} (ID: ${excelItem.itemId})`);
    
    // Priority 1: Exact Item ID match (highest confidence)
    if (excelItem.itemId && excelItem.itemId.trim()) {
      const itemIdMatch = existingItems.find(item => 
        item.itemId && item.itemId.toLowerCase() === excelItem.itemId.toLowerCase()
      );
      if (itemIdMatch) {
        console.log(`Found itemId match: ${itemIdMatch.name} (ID: ${itemIdMatch.id})`);
        return { item: itemIdMatch, matchType: 'itemId', confidence: 100 };
      }
    }

    // Priority 2: Part Number match (high confidence)
    if (excelItem.partNumber && String(excelItem.partNumber).trim()) {
      const partNumberMatch = existingItems.find(item => 
        item.partNumber && 
        String(item.partNumber).toLowerCase() === String(excelItem.partNumber).toLowerCase()
      );
      if (partNumberMatch) {
        return { item: partNumberMatch, matchType: 'partNumber', confidence: 90 };
      }
    }

    // Priority 3: Name + Location match (medium confidence)
    if (excelItem.itemName && excelItem.location) {
      const nameLocationMatch = existingItems.find(item => 
        item.name.toLowerCase() === excelItem.itemName.toLowerCase() &&
        item.location.toLowerCase() === excelItem.location.toLowerCase() &&
        (!excelItem.subLocation || !item.subLocation || 
         item.subLocation.toLowerCase() === excelItem.subLocation.toLowerCase())
      );
      if (nameLocationMatch) {
        return { item: nameLocationMatch, matchType: 'nameAndLocation', confidence: 75 };
      }
    }

    return null;
  }

  /**
   * Update existing item with new data from Excel
   */
  private async updateExistingItem(existingMatch: ExistingItemMatch, excelItem: ExcelRowData): Promise<boolean> {
    const existingItem = existingMatch.item;
    let hasChanges = false;
    const changes: string[] = [];

    console.log(`Updating existing item ${existingItem.name} (ID: ${existingItem.id}) with data:`, excelItem);

    // Create updated item object
    const updatedItem: InventoryItem = { ...existingItem };

    // Check and update each field
    if (excelItem.itemName && excelItem.itemName !== existingItem.name) {
      updatedItem.name = excelItem.itemName;
      changes.push(`name: "${existingItem.name}" → "${excelItem.itemName}"`);
      hasChanges = true;
    }

    if (excelItem.partNumber && String(excelItem.partNumber) !== String(existingItem.partNumber)) {
      updatedItem.partNumber = String(excelItem.partNumber);
      changes.push(`partNumber: "${existingItem.partNumber}" → "${excelItem.partNumber}"`);
      hasChanges = true;
    }

    if (excelItem.category && excelItem.category !== existingItem.category) {
      updatedItem.category = excelItem.category;
      changes.push(`category: "${existingItem.category}" → "${excelItem.category}"`);
      hasChanges = true;
    }

    if (excelItem.brand && excelItem.brand !== existingItem.brand) {
      updatedItem.brand = excelItem.brand;
      changes.push(`brand: "${existingItem.brand}" → "${excelItem.brand}"`);
      hasChanges = true;
    }

    if (excelItem.location && excelItem.location !== existingItem.location) {
      updatedItem.location = excelItem.location;
      changes.push(`location: "${existingItem.location}" → "${excelItem.location}"`);
      hasChanges = true;
    }

    if (excelItem.subLocation !== undefined && excelItem.subLocation !== existingItem.subLocation) {
      updatedItem.subLocation = excelItem.subLocation || undefined;
      changes.push(`subLocation: "${existingItem.subLocation}" → "${excelItem.subLocation}"`);
      hasChanges = true;
    }

    if (excelItem.description !== undefined && excelItem.description !== existingItem.description) {
      updatedItem.description = excelItem.description;
      changes.push(`description: "${existingItem.description}" → "${excelItem.description}"`);
      hasChanges = true;
    }

    // Handle quantity updates (always update if provided)
    if (excelItem.quantity !== undefined && excelItem.quantity !== existingItem.quantity) {
      const oldQuantity = existingItem.quantity;
      updatedItem.quantity = excelItem.quantity;
      changes.push(`quantity: ${oldQuantity} → ${excelItem.quantity}`);
      hasChanges = true;

      // Log the quantity change
      inventoryLogService.addLogEntry({
        itemId: existingItem.itemId || 'Unknown',
        itemName: existingItem.name,
        action: 'check-in',
        quantity: excelItem.quantity - oldQuantity,
        user: 'Excel Import',
        reason: `Quantity updated via Excel import (${existingMatch.matchType} match): ${changes.join(', ')}`,
        location: existingItem.location,
        subLocation: existingItem.subLocation
      });
    }

    if (excelItem.lowStockThreshold !== undefined && excelItem.lowStockThreshold !== existingItem.lowStockThreshold) {
      updatedItem.lowStockThreshold = excelItem.lowStockThreshold;
      changes.push(`lowStockThreshold: ${existingItem.lowStockThreshold} → ${excelItem.lowStockThreshold}`);
      hasChanges = true;
    }

    // Update the item if there are changes
    if (hasChanges) {
      await inventoryDataService.updateItem(updatedItem);
      
      // Log the update operation
      inventoryLogService.addLogEntry({
        itemId: existingItem.itemId || 'Unknown',
        itemName: existingItem.name,
        action: 'update',
        quantity: 0,
        user: 'Excel Import',
        reason: `Item updated via Excel import (${existingMatch.matchType} match, confidence: ${existingMatch.confidence}%): ${changes.join(', ')}`,
        location: existingItem.location,
        subLocation: existingItem.subLocation
      });

      console.log(`Updated item ${existingItem.name}:`, changes);
      return true;
    }

    return false;
  }

  /**
   * Add a new item to the inventory
   */
  private async addNewItem(excelItem: ExcelRowData): Promise<InventoryItem> {
    const newItem = {
      itemId: excelItem.itemId || '',
      name: excelItem.itemName,
      partNumber: String(excelItem.partNumber || ''),
      category: excelItem.category,
      description: excelItem.description || '',
      brand: excelItem.brand || '',
      location: excelItem.location,
      subLocation: excelItem.subLocation,
      quantity: excelItem.quantity,
      lowStockThreshold: excelItem.lowStockThreshold || 5
    };

    const addedItem = await inventoryDataService.addItem(newItem);

    // Log the addition
    inventoryLogService.addLogEntry({
      itemId: addedItem.itemId || 'Unknown',
      itemName: addedItem.name,
      action: 'add',
      quantity: addedItem.quantity,
      user: 'Excel Import',
      reason: `New item added via Excel import`,
      location: addedItem.location,
      subLocation: addedItem.subLocation
    });

    return addedItem;
  }

  /**
   * Add a new item to the inventory without triggering immediate notifications
   */
  private async addNewItemSilent(excelItem: ExcelRowData): Promise<InventoryItem> {
    const newItem = {
      itemId: excelItem.itemId || '',
      name: excelItem.itemName,
      partNumber: String(excelItem.partNumber || ''),
      category: excelItem.category,
      description: excelItem.description || '',
      brand: excelItem.brand || '',
      location: excelItem.location,
      subLocation: excelItem.subLocation,
      quantity: excelItem.quantity,
      lowStockThreshold: excelItem.lowStockThreshold || 5
    };

    // Use the local compatibility service directly to avoid notifications
    const { localCompatibilityService } = await import("@/services/localStorage/localCompatibilityService");
    const addedItem = await localCompatibilityService.addItem(newItem);

    // Log the addition
    inventoryLogService.addLogEntry({
      itemId: addedItem.itemId || 'Unknown',
      itemName: addedItem.name,
      action: 'add',
      quantity: addedItem.quantity,
      user: 'Excel Import',
      reason: `New item added via Excel import`,
      location: addedItem.location,
      subLocation: addedItem.subLocation
    });

    return addedItem;
  }

  /**
   * Update existing item with new data from Excel without triggering immediate notifications
   */
  private async updateExistingItemSilent(existingMatch: ExistingItemMatch, excelItem: ExcelRowData): Promise<boolean> {
    const existingItem = existingMatch.item;
    let hasChanges = false;
    const changes: string[] = [];

    console.log(`Updating existing item ${existingItem.name} (ID: ${existingItem.id}) with data:`, excelItem);

    // Create updated item object
    const updatedItem: InventoryItem = { ...existingItem };

    // Check and update each field
    if (excelItem.itemName && excelItem.itemName !== existingItem.name) {
      updatedItem.name = excelItem.itemName;
      changes.push(`name: "${existingItem.name}" → "${excelItem.itemName}"`);
      hasChanges = true;
    }

    if (excelItem.partNumber && String(excelItem.partNumber) !== String(existingItem.partNumber)) {
      updatedItem.partNumber = String(excelItem.partNumber);
      changes.push(`partNumber: "${existingItem.partNumber}" → "${excelItem.partNumber}"`);
      hasChanges = true;
    }

    if (excelItem.category && excelItem.category !== existingItem.category) {
      updatedItem.category = excelItem.category;
      changes.push(`category: "${existingItem.category}" → "${excelItem.category}"`);
      hasChanges = true;
    }

    if (excelItem.brand && excelItem.brand !== existingItem.brand) {
      updatedItem.brand = excelItem.brand;
      changes.push(`brand: "${existingItem.brand}" → "${excelItem.brand}"`);
      hasChanges = true;
    }

    if (excelItem.location && excelItem.location !== existingItem.location) {
      updatedItem.location = excelItem.location;
      changes.push(`location: "${existingItem.location}" → "${excelItem.location}"`);
      hasChanges = true;
    }

    if (excelItem.subLocation !== undefined && excelItem.subLocation !== existingItem.subLocation) {
      updatedItem.subLocation = excelItem.subLocation || undefined;
      changes.push(`subLocation: "${existingItem.subLocation}" → "${excelItem.subLocation}"`);
      hasChanges = true;
    }

    if (excelItem.description !== undefined && excelItem.description !== existingItem.description) {
      updatedItem.description = excelItem.description;
      changes.push(`description: "${existingItem.description}" → "${excelItem.description}"`);
      hasChanges = true;
    }

    // Handle quantity updates (always update if provided)
    if (excelItem.quantity !== undefined && excelItem.quantity !== existingItem.quantity) {
      const oldQuantity = existingItem.quantity;
      updatedItem.quantity = excelItem.quantity;
      changes.push(`quantity: ${oldQuantity} → ${excelItem.quantity}`);
      hasChanges = true;

      // Log the quantity change
      inventoryLogService.addLogEntry({
        itemId: existingItem.itemId || 'Unknown',
        itemName: existingItem.name,
        action: 'check-in',
        quantity: excelItem.quantity - oldQuantity,
        user: 'Excel Import',
        reason: `Quantity updated via Excel import (${existingMatch.matchType} match): ${changes.join(', ')}`,
        location: existingItem.location,
        subLocation: existingItem.subLocation
      });
    }

    if (excelItem.lowStockThreshold !== undefined && excelItem.lowStockThreshold !== existingItem.lowStockThreshold) {
      updatedItem.lowStockThreshold = excelItem.lowStockThreshold;
      changes.push(`lowStockThreshold: ${existingItem.lowStockThreshold} → ${excelItem.lowStockThreshold}`);
      hasChanges = true;
    }

    // Update the item if there are changes using direct localStorage service
    if (hasChanges) {
      const { localCompatibilityService } = await import("@/services/localStorage/localCompatibilityService");
      await localCompatibilityService.updateItem(updatedItem);
      
      // Log the update operation
      inventoryLogService.addLogEntry({
        itemId: existingItem.itemId || 'Unknown',
        itemName: existingItem.name,
        action: 'update',
        quantity: 0,
        user: 'Excel Import',
        reason: `Item updated via Excel import (${existingMatch.matchType} match, confidence: ${existingMatch.confidence}%): ${changes.join(', ')}`,
        location: existingItem.location,
        subLocation: existingItem.subLocation
      });

      console.log(`Updated item ${existingItem.name}:`, changes);
      return true;
    }

    return false;
  }

  /**
   * Ensure categories and brands exist in the database
   */
  private async ensureReferencesExist(importData: ExcelRowData[]): Promise<void> {
    // Extract unique categories and brands
    const uniqueCategories = new Set<string>();
    const uniqueBrands = new Set<string>();

    importData.forEach(item => {
      if (item.category && item.category.trim()) {
        uniqueCategories.add(item.category.trim());
      }
      if (item.brand && item.brand.trim()) {
        uniqueBrands.add(item.brand.trim());
      }
    });

    // Ensure categories exist
    for (const category of Array.from(uniqueCategories)) {
      await localCategoryService.addCategory(category);
    }

    // Ensure brands exist
    for (const brand of Array.from(uniqueBrands)) {
      await localBrandService.addBrand(brand);
    }

    console.log('Ensured categories exist:', Array.from(uniqueCategories));
    console.log('Ensured brands exist:', Array.from(uniqueBrands));
  }

  /**
   * Generate summary message for the import operation
   */
  private generateSummary(result: ImportResult): string {
    const parts = [];
    
    if (result.added > 0) {
      parts.push(`${result.added} new item${result.added !== 1 ? 's' : ''} added`);
    }
    
    if (result.updated > 0) {
      parts.push(`${result.updated} existing item${result.updated !== 1 ? 's' : ''} updated`);
    }
    
    if (result.skipped > 0) {
      parts.push(`${result.skipped} item${result.skipped !== 1 ? 's' : ''} skipped (no changes)`);
    }
    
    if (result.errors.length > 0) {
      parts.push(`${result.errors.length} error${result.errors.length !== 1 ? 's' : ''}`);
    }

    return parts.join(', ');
  }
}

export const intelligentImportService = new IntelligentImportService();