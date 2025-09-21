import { type InventoryLogEntry } from '@/services/inventoryLogService'

const LOGS_KEY = 'inventory_logs'

export class LocalLogService {
  async getAllLogs(): Promise<InventoryLogEntry[]> {
    try {
      const stored = localStorage.getItem(LOGS_KEY)
      if (!stored) return []
      
      const logs: InventoryLogEntry[] = JSON.parse(stored)
      return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    } catch (error) {
      console.error('Error loading logs from localStorage:', error)
      return []
    }
  }

  async addLogEntry(entry: {
    itemId: number
    itemName: string
    action: InventoryLogEntry['action']
    quantity: number
    user?: string
    reason?: string
    location?: string
    subLocation?: string
    isLoan?: boolean
  }): Promise<void> {
    try {
      console.log('DEBUG: Adding log entry:', entry);
      const logs = await this.getAllLogs()
      const newEntry: InventoryLogEntry = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        itemId: entry.itemId,
        itemName: entry.itemName,
        action: entry.action,
        quantity: entry.quantity,
        user: entry.user || 'System',
        reason: entry.reason || this.getDefaultReason(entry.action),
        timestamp: new Date().toISOString(),
        location: entry.location || 'Unknown',
        subLocation: entry.subLocation,
        isLoan: entry.isLoan
      }
      
      console.log('DEBUG: Created new log entry:', newEntry);
      logs.unshift(newEntry)
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
      console.log('DEBUG: Saved logs to localStorage, total count:', logs.length);
    } catch (error) {
      console.error('Error adding log entry to localStorage:', error)
      throw error
    }
  }

  async deleteAllLogs(): Promise<void> {
    try {
      localStorage.removeItem(LOGS_KEY)
    } catch (error) {
      console.error('Error deleting logs from localStorage:', error)
      throw error
    }
  }

  async deleteLogsByItemId(itemId: number): Promise<void> {
    try {
      const logs = await this.getAllLogs()
      const filteredLogs = logs.filter(log => log.itemId !== itemId)
      localStorage.setItem(LOGS_KEY, JSON.stringify(filteredLogs))
    } catch (error) {
      console.error('Error deleting item logs from localStorage:', error)
      throw error
    }
  }

  private getDefaultReason(action: string): string {
    switch (action) {
      case 'add':
        return 'Item added to inventory'
      case 'update':
        return 'Item details updated'
      case 'delete':
        return 'Item removed from inventory'
      case 'check-in':
        return 'Item checked in'
      case 'check-out':
        return 'Item checked out'
      default:
        return 'Inventory operation'
    }
  }

  // Helper method to log common inventory operations
  async logInventoryOperation(
    itemId: number,
    itemName: string,
    action: InventoryLogEntry['action'],
    quantity: number,
    reason?: string,
    location?: string,
    subLocation?: string,
    userId?: string
  ): Promise<void> {
    await this.addLogEntry({
      itemId,
      itemName,
      action,
      quantity,
      user: userId,
      reason,
      location,
      subLocation
    })
  }
}

export const localLogService = new LocalLogService()