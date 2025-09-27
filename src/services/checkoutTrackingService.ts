import { inventoryLogService, type InventoryLogEntry } from "./inventoryLogService";
import { inventoryDataService, type InventoryItem } from "./inventoryDataService";

export interface CheckedOutItem extends InventoryItem {
  checkedOutQuantity: number;
  lastCheckoutUser?: string;
  lastCheckoutDate?: string;
}

class CheckoutTrackingService {
  
  /**
   * Gets all items that are currently checked out as loans (can be returned)
   */
  async getCheckedOutItems(): Promise<CheckedOutItem[]> {
    await inventoryLogService.ensureInitialized();
    await inventoryDataService.ensureInitialized();
    
    const logs = inventoryLogService.getAllLogs();
    const allItems = inventoryDataService.getAllItems();
    
    // Calculate net checkout quantity for each specific item instance, but only for loans
    const checkoutMap = new Map<number, {
      checkedOut: number;
      lastUser?: string;
      lastDate?: string;
    }>();
    
    // Process logs in chronological order
    const sortedLogs = logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    for (const log of sortedLogs) {
      if (log.action === 'check-out' || log.action === 'check-in') {
        // Find the specific item instance that matches the log's itemId and location
        const matchingItem = allItems.find(item => 
          item.itemId === log.itemId && 
          item.location === log.location && 
          item.subLocation === log.subLocation
        );
        
        if (matchingItem) {
          const current = checkoutMap.get(matchingItem.id) || { checkedOut: 0 };
          
          if (log.action === 'check-out') {
            // Only count loan checkouts for return tracking
            if (log.isLoan) {
              current.checkedOut += log.quantity;
              current.lastUser = log.user;
              current.lastDate = log.timestamp;
            }
          } else if (log.action === 'check-in') {
            // Check-ins always reduce the loaned amount
            current.checkedOut -= log.quantity;
          }
          
          checkoutMap.set(matchingItem.id, current);
        }
      }
    }
    
    // Filter items that have positive checkout quantity (only loans)
    const checkedOutItems: CheckedOutItem[] = [];
    
    for (const item of allItems) {
      const checkoutInfo = checkoutMap.get(item.id);
      if (checkoutInfo && checkoutInfo.checkedOut > 0) {
        checkedOutItems.push({
          ...item,
          checkedOutQuantity: checkoutInfo.checkedOut,
          lastCheckoutUser: checkoutInfo.lastUser,
          lastCheckoutDate: checkoutInfo.lastDate
        });
      }
    }
    
    return checkedOutItems;
  }
  
  /**
   * Gets the checkout status for a specific item instance (only loans that can be returned)
   */
  async getItemCheckoutStatus(itemId: string, location?: string, subLocation?: string): Promise<{
    checkedOutQuantity: number;
    lastCheckoutUser?: string;
    lastCheckoutDate?: string;
  }> {
    await inventoryLogService.ensureInitialized();
    await inventoryDataService.ensureInitialized();
    
    const allItems = inventoryDataService.getAllItems();
    
    // Find the specific item instance
    const targetItem = allItems.find(item => 
      item.itemId === itemId && 
      (!location || item.location === location) && 
      (!subLocation || item.subLocation === subLocation)
    );
    
    if (!targetItem) {
      return { checkedOutQuantity: 0 };
    }
    
    const logs = inventoryLogService.getAllLogs()
      .filter(log => 
        log.itemId === itemId && 
        log.location === targetItem.location && 
        log.subLocation === targetItem.subLocation &&
        (log.action === 'check-out' || log.action === 'check-in')
      )
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    let checkedOut = 0;
    let lastUser: string | undefined;
    let lastDate: string | undefined;
    
    for (const log of logs) {
      if (log.action === 'check-out') {
        // Only count loan checkouts for return tracking
        if (log.isLoan) {
          checkedOut += log.quantity;
          lastUser = log.user;
          lastDate = log.timestamp;
        }
      } else if (log.action === 'check-in') {
        // Check-ins always reduce the loaned amount
        checkedOut -= log.quantity;
      }
    }
    
    return {
      checkedOutQuantity: Math.max(0, checkedOut),
      lastCheckoutUser: lastUser,
      lastCheckoutDate: lastDate
    };
  }
}

export const checkoutTrackingService = new CheckoutTrackingService();