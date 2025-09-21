// Central service registry for local storage operations
import { localInventoryService } from './localStorage/localInventoryService';
import { localBrandService } from './localStorage/localBrandService';
import { localCategoryService } from './localStorage/localCategoryService';
import { localLogService } from './localStorage/localLogService';
import { locationService } from './cache/locationService';
import { excelService } from './excel';
import { localChecklistService as checklistService } from './localStorage/localChecklistService';
import { localInventoryAuditService as inventoryAuditService } from './localStorage/localInventoryAuditService';

// Unified service exports with consistent naming
export const services = {
  // Local storage services (localStorage integration)
  inventory: localInventoryService,
  brands: localBrandService,
  categories: localCategoryService,
  logs: localLogService,
  
  // Cache services (with local state management)
  locations: locationService,
  
  // Feature services
  excel: excelService,
  checklist: checklistService,
  audit: inventoryAuditService,
} as const;

// Individual exports for backward compatibility
export { localInventoryService as inventoryService } from './localStorage/localInventoryService';
export { localBrandService as brandService } from './localStorage/localBrandService';
export { localCategoryService as categoryService } from './localStorage/localCategoryService';
export { localLogService as logService } from './localStorage/localLogService';
export { locationService } from './cache/locationService';
export { excelService } from './excel';
export { localChecklistService as checklistService } from './localStorage/localChecklistService';
export { localInventoryAuditService as inventoryAuditService } from './localStorage/localInventoryAuditService';

// Legacy exports for backward compatibility during transition
export { localInventoryService as inventoryDataService } from './localStorage/localInventoryService';
export { inventoryLogService } from './inventoryLogService';

// Type exports
export type { InventoryItem, Location } from '@/types/inventory';
export type { ExcelRowData } from './excel/types';
export type { InventoryLogEntry } from './inventoryLogService';