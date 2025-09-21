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
    
    // Calculate net checkout quantity for each item, but only for loans
    const checkoutMap = new Map<string, {
      checkedOut: number;
      lastUser?: string;
      lastDate?: string;
    }>();
    
    // Process logs in chronological order
    const sortedLogs = logs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    for (const log of sortedLogs) {
      if (log.action === 'check-out' || log.action === 'check-in') {
        const current = checkoutMap.get(log.itemId) || { checkedOut: 0 };
        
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
        
        checkoutMap.set(log.itemId, current);
      }
    }
    
    // Filter items that have positive checkout quantity (only loans)
    const checkedOutItems: CheckedOutItem[] = [];
    
    for (const item of allItems) {
      const checkoutInfo = checkoutMap.get(item.itemId);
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
   * Gets the checkout status for a specific item (only loans that can be returned)
   */
  async getItemCheckoutStatus(itemId: string): Promise<{
    checkedOutQuantity: number;
    lastCheckoutUser?: string;
    lastCheckoutDate?: string;
  }> {
    await inventoryLogService.ensureInitialized();
    
    const logs = inventoryLogService.getAllLogs()
      .filter(log => log.itemId === itemId && (log.action === 'check-out' || log.action === 'check-in'))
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