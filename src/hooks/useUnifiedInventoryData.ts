import { useState, useEffect, useCallback } from "react";
import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";
import { useToast } from "@/hooks/use-toast";

interface UseUnifiedInventoryDataOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  showToasts?: boolean;
}

export const useUnifiedInventoryData = (options: UseUnifiedInventoryDataOptions = {}) => {
  const { autoRefresh = false, refreshInterval = 30000, showToasts = false } = options;
  const [data, setData] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();

  // Add unique identifier for debugging
  const hookId = Math.random().toString(36).substr(2, 9);
  console.log(`useUnifiedInventoryData [${hookId}]: Hook instance created`);

  const loadData = useCallback(async (showToast = false) => {
    try {
      setError(null);
      if (showToast) setIsLoading(true);
      
      // Ensure the service is initialized and get current data
      await inventoryDataService.ensureInitialized();
      const items = inventoryDataService.getAllItems();
      setData(items);
      setLastUpdated(new Date());
      
      if (showToast && showToasts) {
        toast({
          title: "Data Refreshed",
          description: `Loaded ${items.length} items successfully.`,
        });
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error occurred');
      setError(error);
      console.error('Error loading inventory data:', error);
      
      if (showToast && showToasts) {
        toast({
          title: "Error Loading Data",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [toast, showToasts]);

  const refreshData = useCallback(() => {
    loadData(true);
  }, [loadData]);

  const addItem = useCallback(async (item: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => {
    try {
      console.log(`useUnifiedInventoryData [${hookId}]: Adding item:`, item);
      const newItem = await inventoryDataService.addItem(item);
      console.log(`useUnifiedInventoryData [${hookId}]: Item added successfully:`, newItem);
      console.log(`useUnifiedInventoryData [${hookId}]: Current data length:`, data.length);
      // Data will be updated via subscription
      return newItem;
    } catch (error) {
      console.error('useUnifiedInventoryData: Error adding item:', error);
      throw error;
    }
  }, [data.length]);

  const updateItem = useCallback(async (item: InventoryItem): Promise<InventoryItem> => {
    try {
      const updatedItem = await inventoryDataService.updateItem(item);
      // Data will be updated via subscription
      return updatedItem;
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  }, []);

  const deleteItem = useCallback(async (id: number): Promise<void> => {
    try {
      await inventoryDataService.deleteItem(id);
      // Data will be updated via subscription
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  }, []);

  // Initial data load and subscription
  useEffect(() => {
    loadData();
    
    // Subscribe to inventory data service changes for real-time updates
    const unsubscribe = inventoryDataService.subscribe((newData) => {
      console.log(`useUnifiedInventoryData [${hookId}]: Received subscription update, new data length:`, newData.length);
      setData(newData);
      setLastUpdated(new Date());
    });

    return unsubscribe;
  }, [loadData]);

  // Auto-refresh if enabled
  useEffect(() => {
    if (!autoRefresh || refreshInterval <= 0) return;

    const interval = setInterval(() => {
      inventoryDataService.refreshItems().catch(console.error);
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  return {
    data,
    isLoading,
    error,
    lastUpdated,
    refreshData,
    addItem,
    updateItem,
    deleteItem,
    totalItems: data.length,
    // Computed values for common use cases
    lowStockItems: data.filter(item => item.stockAlertEnabled === true && item.quantity <= (item.lowStockThreshold || 5)),
    totalValue: data.reduce((sum, item) => sum + (item.quantity || 0), 0)
  };
};