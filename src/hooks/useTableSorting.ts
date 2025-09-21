import { useState, useMemo, useEffect } from "react";
import { type InventoryItem } from "@/services/inventoryDataService";

export type SortField = 'name' | 'itemId' | 'location' | 'quantity' | 'category' | 'brand' | 'partNumber';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField | null;
  direction: SortDirection;
}

const SORT_STORAGE_KEY = 'inventory-table-sort';

// Default sort configuration
const DEFAULT_SORT_CONFIG: SortConfig = {
  field: 'itemId',
  direction: 'asc'
};

export const useTableSorting = (data: InventoryItem[]) => {
  // Initialize with default sort, then check localStorage
  const [sortConfig, setSortConfig] = useState<SortConfig>(() => {
    try {
      const savedSort = localStorage.getItem(SORT_STORAGE_KEY);
      if (savedSort) {
        const parsed = JSON.parse(savedSort) as SortConfig;
        // Validate the saved config
        if (parsed.field && parsed.direction) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Failed to parse saved sort configuration:', error);
    }
    return DEFAULT_SORT_CONFIG;
  });

  // Save sort configuration to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(sortConfig));
    } catch (error) {
      console.warn('Failed to save sort configuration:', error);
    }
  }, [sortConfig]);

  const sortedData = useMemo(() => {
    if (!sortConfig.field || !data) {
      // If no sort field is specified, apply default sort
      if (!sortConfig.field && data) {
        return [...data].sort((a, b) => {
          const aValue = (a[DEFAULT_SORT_CONFIG.field!] || '').toString().toLowerCase();
          const bValue = (b[DEFAULT_SORT_CONFIG.field!] || '').toString().toLowerCase();
          
          let result = 0;
          if (aValue < bValue) {
            result = -1;
          } else if (aValue > bValue) {
            result = 1;
          }
          
          return DEFAULT_SORT_CONFIG.direction === 'desc' ? -result : result;
        });
      }
      return data;
    }

    return [...data].sort((a, b) => {
      const { field, direction } = sortConfig;
      let aValue: any = a[field];
      let bValue: any = b[field];

      // Handle special cases
      if (field === 'quantity') {
        aValue = Number(a.quantity) || 0;
        bValue = Number(b.quantity) || 0;
      } else {
        // Convert to string and handle null/undefined
        aValue = (aValue || '').toString().toLowerCase();
        bValue = (bValue || '').toString().toLowerCase();
      }

      let result = 0;
      if (aValue < bValue) {
        result = -1;
      } else if (aValue > bValue) {
        result = 1;
      }

      return direction === 'desc' ? -result : result;
    });
  }, [data, sortConfig]);

  const handleSort = (field: SortField) => {
    setSortConfig(prevConfig => ({
      field,
      direction: prevConfig.field === field && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (field: SortField) => {
    // Always show the current sort state for the active field
    if (sortConfig.field === field) {
      return sortConfig.direction;
    }
    return null;
  };

  // Function to reset sort to default
  const resetSort = () => {
    setSortConfig(DEFAULT_SORT_CONFIG);
  };

  return {
    sortedData,
    sortConfig,
    handleSort,
    getSortIcon,
    resetSort
  };
};