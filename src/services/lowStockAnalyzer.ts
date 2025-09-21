import { type InventoryItem } from "@/types/inventory";

/**
 * Categories of items that typically have low quantities by design
 */
const HIGH_VALUE_CATEGORIES = [
  'tools',
  'equipment', 
  'machinery',
  'electronics',
  'instruments',
  'hardware',
  'testing equipment',
  'calibration tools'
];

/**
 * Categories that should have regular stock monitoring
 */
const CONSUMABLE_CATEGORIES = [
  'supplies',
  'consumables',
  'materials',
  'chemicals',
  'safety',
  'office supplies',
  'maintenance supplies',
  'cleaning supplies'
];

export interface LowStockAnalysis {
  isLowStock: boolean;
  isOutOfStock: boolean;
  severity: 'critical' | 'warning' | 'normal';
  reason?: string;
  recommendation?: string;
}

export class LowStockAnalyzer {
  /**
   * Analyzes an item's stock status with context-aware logic
   */
  static analyzeItem(item: InventoryItem): LowStockAnalysis {
    const quantity = item.quantity || 0;
    const threshold = item.lowStockThreshold;
    const category = item.category?.toLowerCase() || '';
    const stockAlertEnabled = item.stockAlertEnabled !== false; // Default to true if undefined

    // If stock alerts are disabled for this item, never trigger alerts
    if (!stockAlertEnabled) {
      return {
        isLowStock: false,
        isOutOfStock: false,
        severity: 'normal',
        reason: 'Stock alerts disabled for this item',
        recommendation: 'This item is excluded from stock monitoring'
      };
    }

    // Out of stock is always critical (when alerts are enabled)
    if (quantity === 0) {
      return {
        isLowStock: true,
        isOutOfStock: true,
        severity: 'critical',
        reason: 'Item is completely out of stock',
        recommendation: 'Immediate restocking required'
      };
    }

    // If no threshold is set, apply intelligent defaults based on category
    if (!threshold) {
      const isHighValue = HIGH_VALUE_CATEGORIES.some(cat => 
        category.includes(cat.toLowerCase())
      );
      
      if (isHighValue) {
        // High-value items: only alert if completely out or at 1
        if (quantity <= 1) {
          return {
            isLowStock: true,
            isOutOfStock: false,
            severity: 'warning',
            reason: 'High-value item at minimum quantity',
            recommendation: 'Consider setting a custom threshold for this item'
          };
        }
        return {
          isLowStock: false,
          isOutOfStock: false,
          severity: 'normal'
        };
      }

      // Consumables: use default threshold of 5
      if (quantity <= 5) {
        return {
          isLowStock: true,
          isOutOfStock: false,
          severity: 'warning',
          reason: 'Below default threshold for consumable items',
          recommendation: 'Set a custom threshold for better monitoring'
        };
      }
      
      return {
        isLowStock: false,
        isOutOfStock: false,
        severity: 'normal'
      };
    }

    // Use the set threshold
    if (quantity <= threshold) {
      const severity = quantity <= Math.ceil(threshold * 0.5) ? 'critical' : 'warning';
      
      return {
        isLowStock: true,
        isOutOfStock: false,
        severity,
        reason: `Below custom threshold of ${threshold}`,
        recommendation: severity === 'critical' ? 'Urgent restocking needed' : 'Plan restocking soon'
      };
    }

    return {
      isLowStock: false,
      isOutOfStock: false,
      severity: 'normal'
    };
  }

  /**
   * Gets all items that need attention with their analysis
   */
  static getItemsNeedingAttention(items: InventoryItem[]): Array<InventoryItem & { analysis: LowStockAnalysis }> {
    return items
      .map(item => ({
        ...item,
        analysis: this.analyzeItem(item)
      }))
      .filter(item => item.analysis.isLowStock || item.analysis.isOutOfStock)
      .sort((a, b) => {
        // Sort by severity: critical first, then warning
        const severityOrder = { critical: 0, warning: 1, normal: 2 };
        const aSeverity = severityOrder[a.analysis.severity];
        const bSeverity = severityOrder[b.analysis.severity];
        
        if (aSeverity !== bSeverity) {
          return aSeverity - bSeverity;
        }
        
        // Within same severity, sort by quantity (lowest first)
        return a.quantity - b.quantity;
      });
  }

  /**
   * Gets items that have stock alerts disabled
   */
  static getItemsWithAlertsDisabled(items: InventoryItem[]): InventoryItem[] {
    return items.filter(item => item.stockAlertEnabled === false);
  }

  /**
   * Suggests optimal thresholds for items that don't have them set
   */
  static suggestThreshold(item: InventoryItem): number {
    const category = item.category?.toLowerCase() || '';
    
    const isHighValue = HIGH_VALUE_CATEGORIES.some(cat => 
      category.includes(cat.toLowerCase())
    );
    
    const isConsumable = CONSUMABLE_CATEGORIES.some(cat => 
      category.includes(cat.toLowerCase())
    );

    if (isHighValue) {
      return 1; // High-value items: alert when down to 1
    }
    
    if (isConsumable) {
      return Math.max(5, Math.ceil(item.quantity * 0.2)); // 20% of current stock or minimum 5
    }
    
    // Default for unknown categories
    return 3;
  }
}