import { localInventoryService } from './localInventoryService'
import { type InventoryItem } from '@/types/inventory'

/**
 * Local storage compatibility service that replaces Supabase operations
 * with localStorage operations while maintaining the same interface.
 */
class LocalCompatibilityService {
  /**
   * Get all inventory items from localStorage
   */
  async getAllItems(): Promise<InventoryItem[]> {
    try {
      console.log('Fetching items from localStorage...')
      const items = await localInventoryService.getAllItems()
      console.log(`Successfully fetched ${items.length} items from localStorage`)
      return items
    } catch (error) {
      console.error('Error fetching inventory items from localStorage:', error)
      throw error
    }
  }

  /**
   * Get item by item ID from localStorage
   */
  async getItemByItemId(itemId: string): Promise<InventoryItem | null> {
    try {
      return await localInventoryService.getItemByItemId(itemId)
    } catch (error) {
      console.error('Error fetching item by ID from localStorage:', error)
      return null
    }
  }

  /**
   * Add item to localStorage
   */
  async addItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
    try {
      console.log('Adding item to localStorage:', item)
      const newItem = await localInventoryService.addItem(item)
      console.log('Item added successfully to localStorage:', newItem)
      return newItem
    } catch (error) {
      console.error('Error adding item to localStorage:', error)
      throw error
    }
  }

  /**
   * Update item in localStorage
   */
  async updateItem(item: InventoryItem): Promise<InventoryItem> {
    try {
      console.log('Updating item in localStorage:', item)
      const updatedItem = await localInventoryService.updateItem(item)
      console.log('Item updated successfully in localStorage:', updatedItem)
      return updatedItem
    } catch (error) {
      console.error('Error updating item in localStorage:', error)
      throw error
    }
  }

  /**
   * Delete item from localStorage
   */
  async deleteItem(id: number): Promise<void> {
    try {
      console.log('Deleting item from localStorage:', id)
      await localInventoryService.deleteItem(id)
      console.log('Item deleted successfully from localStorage')
    } catch (error) {
      console.error('Error deleting item from localStorage:', error)
      throw error
    }
  }
}

export const localCompatibilityService = new LocalCompatibilityService()