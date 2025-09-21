import { useState, useMemo, useEffect } from "react";
import { type InventoryLogEntry } from "@/services/inventoryLogService";

export type ActivityLogSortField = 'timestamp' | 'action' | 'itemName' | 'itemId' | 'quantity' | 'user' | 'location';
export type SortDirection = 'asc' | 'desc';

export interface ActivityLogSortConfig {
  field: ActivityLogSortField | null;
  direction: SortDirection;
}

const SORT_STORAGE_KEY = 'activity-logs-table-sort';

// Default sort configuration
const DEFAULT_SORT_CONFIG: ActivityLogSortConfig = {
  field: 'timestamp',
  direction: 'desc'
};

export const useActivityLogsSorting = (data: InventoryLogEntry[]) => {
  // Initialize with default sort, then check localStorage
  const [sortConfig, setSortConfig] = useState<ActivityLogSortConfig>(() => {
    try {
      const savedSort = localStorage.getItem(SORT_STORAGE_KEY);
      if (savedSort) {
        const parsed = JSON.parse(savedSort) as ActivityLogSortConfig;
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
          const aValue = new Date(a.timestamp).getTime();
          const bValue = new Date(b.timestamp).getTime();
          return DEFAULT_SORT_CONFIG.direction === 'desc' ? bValue - aValue : aValue - bValue;
        });
      }
      return data;
    }

    return [...data].sort((a, b) => {
      const { field, direction } = sortConfig;
      let aValue: any = a[field];
      let bValue: any = b[field];

      // Handle special cases
      if (field === 'quantity' || field === 'itemId') {
        aValue = Number(aValue) || 0;
        bValue = Number(bValue) || 0;
      } else if (field === 'timestamp') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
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

  const handleSort = (field: ActivityLogSortField) => {
    setSortConfig(prevConfig => ({
      field,
      direction: prevConfig.field === field && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (field: ActivityLogSortField) => {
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