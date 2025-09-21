import { type InventoryItem } from '@/types/inventory'

const STORAGE_KEY = 'inventory_items'
const ID_COUNTER_KEY = 'inventory_id_counter'

export class LocalInventoryService {
  private getNextId(): number {
    const currentId = parseInt(localStorage.getItem(ID_COUNTER_KEY) || '0', 10)
    const nextId = currentId + 1
    localStorage.setItem(ID_COUNTER_KEY, nextId.toString())
    return nextId
  }

  async getAllItems(): Promise<InventoryItem[]> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) return []
      
      const items: InventoryItem[] = JSON.parse(stored)
      return items.sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      console.error('Error loading items from localStorage:', error)
      return []
    }
  }

  async addItem(item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> {
    try {
      const items = await this.getAllItems()
      const newItem: InventoryItem = {
        ...item,
        id: this.getNextId()
      }
      
      items.push(newItem)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      
      return newItem
    } catch (error) {
      console.error('Error adding item to localStorage:', error)
      throw error
    }
  }

  async updateItem(item: InventoryItem): Promise<InventoryItem> {
    try {
      const items = await this.getAllItems()
      const index = items.findIndex(i => i.id === item.id)
      
      if (index === -1) {
        throw new Error(`Item with ID ${item.id} not found`)
      }
      
      items[index] = item
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      
      return item
    } catch (error) {
      console.error('Error updating item in localStorage:', error)
      throw error
    }
  }

  async deleteItem(id: number): Promise<void> {
    try {
      const items = await this.getAllItems()
      const filteredItems = items.filter(item => item.id !== id)
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredItems))
    } catch (error) {
      console.error('Error deleting item from localStorage:', error)
      throw error
    }
  }

  async getItemByItemId(itemId: string): Promise<InventoryItem | null> {
    try {
      const items = await this.getAllItems()
      return items.find(item => item.itemId === itemId) || null
    } catch (error) {
      console.error('Error finding item by itemId:', error)
      return null
    }
  }
}

export const localInventoryService = new LocalInventoryService()