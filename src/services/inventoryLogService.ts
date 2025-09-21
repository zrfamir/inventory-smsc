import { localLogService } from './localStorage/localLogService';

export interface InventoryLogEntry {
  id: string;
  itemId: string; // Custom item ID that users see
  itemName: string;
  action: 'add' | 'update' | 'delete' | 'check-in' | 'check-out' | 'import';
  quantity: number;
  user: string;
  reason: string;
  timestamp: string;
  location: string;
  subLocation?: string;
  isLoan?: boolean; // New field to distinguish loans from other checkouts
}

class InventoryLogService {
  private logs: InventoryLogEntry[] = [];
  private subscribers: Array<(logs: InventoryLogEntry[]) => void> = [];
  private isInitialized = false;

  async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.loadAllLogs();
    }
  }

  async loadAllLogs(): Promise<InventoryLogEntry[]> {
    try {
      this.logs = await localLogService.getAllLogs();
      this.isInitialized = true;
      this.notify();
      return this.logs;
    } catch (error) {
      console.error('Error loading logs:', error);
      this.logs = [];
      this.isInitialized = true;
      this.notify();
      return this.logs;
    }
  }

  getAllLogs(): InventoryLogEntry[] {
    return this.logs;
  }

  async addLogEntry(entry: {
    itemId: string; // Custom item ID
    itemName: string;
    action: InventoryLogEntry['action'];
    quantity: number;
    user?: string;
    reason?: string;
    location?: string;
    subLocation?: string;
    isLoan?: boolean;
  }): Promise<void> {
    try {
      console.log('DEBUG: InventoryLogService.addLogEntry called with:', entry);
      await localLogService.addLogEntry(entry);
      
      // Update local cache
      this.logs = await localLogService.getAllLogs();
      console.log('DEBUG: Updated local cache, new log count:', this.logs.length);
      this.notify();
      console.log('DEBUG: Notified all subscribers');
    } catch (error) {
      console.error('Error adding log entry:', error);
      throw error;
    }
  }

  async resetLogs(): Promise<void> {
    try {
      await localLogService.deleteAllLogs();
      this.logs = [];
      this.notify();
    } catch (error) {
      console.error('Error resetting logs:', error);
      throw error;
    }
  }

  subscribe(callback: (logs: InventoryLogEntry[]) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notify() {
    this.subscribers.forEach(callback => callback([...this.logs]));
  }

  // Convenience methods for common log operations
  logItemAdd(itemId: string, itemName: string, quantity: number, user = 'System', reason = 'New item manually added to inventory', location?: string, subLocation?: string): void {
    this.addLogEntry({
      itemId,
      itemName,
      action: 'add',
      quantity,
      user,
      reason,
      location,
      subLocation,
    });
  }

  logItemUpdate(itemId: string, itemName: string, user = 'System', reason = 'Item details modified', location?: string, subLocation?: string): void {
    this.addLogEntry({
      itemId,
      itemName,
      action: 'update',
      quantity: 0,
      user,
      reason,
      location,
      subLocation,
    });
  }

  logItemDelete(itemId: string, itemName: string, quantity: number, user = 'System', reason = 'Item permanently removed from inventory', location?: string, subLocation?: string): void {
    this.addLogEntry({
      itemId,
      itemName,
      action: 'delete',
      quantity,
      user,
      reason,
      location,
      subLocation,
    });
  }
}

export const inventoryLogService = new InventoryLogService();