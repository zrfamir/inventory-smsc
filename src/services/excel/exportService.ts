
import * as XLSX from 'xlsx';
import { inventoryLogService } from "@/services/inventoryLogService";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { locationService } from "@/services/cache/locationService";

export const exportService = {
  exportAllDataToExcel: async (inventoryData: any[]) => {
    console.log("Starting multi-sheet Excel export");
    
    // Log the export operation
    const { userService } = await import("@/services/userService");
    const { inventoryLogService } = await import("@/services/inventoryLogService");
    const currentUser = userService.getCurrentUser();
    
    await inventoryLogService.addLogEntry({
      itemId: 'EXPORT',
      itemName: 'Complete Data Export',
      action: 'import',
      quantity: inventoryData.length,
      user: currentUser?.name || 'System',
      reason: `Exported complete inventory data (${inventoryData.length} items)`,
      location: 'System'
    });
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Sheet 1: Inventory Data
    const inventoryHeaders = [
      'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
      'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold',
      'Price (RM)', 'Price (USD)', 'Total Value (RM)', 'Total Value (USD)'
    ];
    
    const inventorySheetData = [
      inventoryHeaders,
      ...inventoryData.map(item => [
        item.itemId || '',
        item.name || '',
        item.partNumber || '',
        item.category || '',
        item.description || '',
        item.brand || '',
        item.location || '',
        item.subLocation || '',
        item.quantity || 0,
        item.lowStockThreshold || 10,
        item.priceRM || 0,
        item.priceUSD || 0,
        ((item.priceRM || 0) * (item.quantity || 0)).toFixed(2),
        ((item.priceUSD || 0) * (item.quantity || 0)).toFixed(2)
      ])
    ];
    
    const inventorySheet = XLSX.utils.aoa_to_sheet(inventorySheetData);
    XLSX.utils.book_append_sheet(workbook, inventorySheet, "Inventory");
    
    // Sheet 2: Activity Logs
    const logs = inventoryLogService.getAllLogs();
    const logsHeaders = [
      'Date', 'Time', 'Action', 'Item Name', 'Quantity',
      'User', 'Location', 'Sub Location', 'Reason'
    ];
    
    const logsSheetData = [
      logsHeaders,
      ...logs.map(log => {
        const date = new Date(log.timestamp);
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          log.action,
          log.itemName,
          log.quantity || '',
          log.user,
          log.location,
          log.subLocation || '',
          log.reason
        ];
      })
    ];
    
    const logsSheet = XLSX.utils.aoa_to_sheet(logsSheetData);
    XLSX.utils.book_append_sheet(workbook, logsSheet, "Activity Logs");
    
    // Sheet 3: Brands
    const brands = await localBrandService.getAllBrands();
    const brandsSheetData = [
      ['Brand Name'],
      ...brands.map(brand => [brand])
    ];
    
    const brandsSheet = XLSX.utils.aoa_to_sheet(brandsSheetData);
    XLSX.utils.book_append_sheet(workbook, brandsSheet, "Brands");
    
    // Sheet 4: Categories
    const categories = await localCategoryService.getAllCategories();
    const categoriesSheetData = [
      ['Category Name'],
      ...categories.map(category => [category])
    ];
    
    const categoriesSheet = XLSX.utils.aoa_to_sheet(categoriesSheetData);
    XLSX.utils.book_append_sheet(workbook, categoriesSheet, "Categories");
    
    // Sheet 5: Locations
    const locations = locationService.getLocations();
    const locationsSheetData = [
      ['Location Name', 'Sub Locations'],
      ...locations.map(location => [
        location.name,
        location.subLocations.join(', ')
      ])
    ];
    
    const locationsSheet = XLSX.utils.aoa_to_sheet(locationsSheetData);
    XLSX.utils.book_append_sheet(workbook, locationsSheet, "Locations");
    
    // Write and download the file
    const fileName = `inventory_complete_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    return true;
  },

  exportToExcel: async (data: any[]) => {
    console.log("Starting inventory-only Excel export");
    
    // Log the export operation
    const { userService } = await import("@/services/userService");
    const { inventoryLogService } = await import("@/services/inventoryLogService");
    const currentUser = userService.getCurrentUser();
    
    await inventoryLogService.addLogEntry({
      itemId: 'EXPORT',
      itemName: 'Inventory Data Export',
      action: 'import',
      quantity: data.length,
      user: currentUser?.name || 'System',
      reason: `Exported inventory data (${data.length} items)`,
      location: 'System'
    });
    
    const workbook = XLSX.utils.book_new();
    
    const headers = [
      'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
      'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold',
      'Price (RM)', 'Price (USD)', 'Total Value (RM)', 'Total Value (USD)'
    ];
    
    const sheetData = [
      headers,
      ...data.map(item => [
        item.itemId || '',
        item.name || '',
        item.partNumber || '',
        item.category || '',
        item.description || '',
        item.brand || '',
        item.location || '',
        item.subLocation || '',
        item.quantity || 0,
        item.lowStockThreshold || 10,
        item.priceRM || 0,
        item.priceUSD || 0,
        ((item.priceRM || 0) * (item.quantity || 0)).toFixed(2),
        ((item.priceUSD || 0) * (item.quantity || 0)).toFixed(2)
      ])
    ];
    
    const sheet = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(workbook, sheet, "Inventory");
    
    const fileName = `inventory_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    return true;
  },

  exportLogsToExcel: async () => {
    console.log("Starting logs-only Excel export");
    
    // Log the export operation
    const { userService } = await import("@/services/userService");
    const currentUser = userService.getCurrentUser();
    
    const workbook = XLSX.utils.book_new();
    const logs = inventoryLogService.getAllLogs();
    
    await inventoryLogService.addLogEntry({
      itemId: 'EXPORT',
      itemName: 'Activity Logs Export',
      action: 'import',
      quantity: logs.length,
      user: currentUser?.name || 'System',
      reason: `Exported activity logs (${logs.length} entries)`,
      location: 'System'
    });
    
    const headers = [
      'Date', 'Time', 'Action', 'Item Name', 'Quantity',
      'User', 'Location', 'Sub Location', 'Reason'
    ];
    
    const sheetData = [
      headers,
      ...logs.map(log => {
        const date = new Date(log.timestamp);
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          log.action,
          log.itemName,
          log.quantity || '',
          log.user,
          log.location,
          log.subLocation || '',
          log.reason
        ];
      })
    ];
    
    const sheet = XLSX.utils.aoa_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(workbook, sheet, "Activity Logs");
    
    const fileName = `activity_logs_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    return true;
  },

  exportAuditDataToExcel: async (sessionId?: string) => {
    console.log("Starting audit data Excel export", sessionId ? `for session: ${sessionId}` : "(all sessions)");
    
    // Log the export operation
    const { userService } = await import("@/services/userService");
    const { localInventoryAuditService } = await import("@/services/localStorage/localInventoryAuditService");
    const currentUser = userService.getCurrentUser();
    
    const workbook = XLSX.utils.book_new();
    
    // Get all adjustments
    let adjustments = await localInventoryAuditService.getAdjustmentHistory(undefined, 10000);
    
    // Filter by session if specified
    if (sessionId && sessionId !== 'all') {
      adjustments = adjustments.filter(adj => adj.session_id === sessionId);
    }
    
    // Get all audit logs
    let logs = await localInventoryAuditService.getAllLogs();
    
    // Filter by session if specified
    if (sessionId && sessionId !== 'all') {
      logs = logs.filter(log => log.session_id === sessionId);
    }
    
    // Sheet 1: Inventory Adjustments
    const adjustmentHeaders = [
      'Date', 'Time', 'Item Name', 'Old Quantity', 'New Quantity', 
      'Adjustment Type', 'Reason', 'Notes', 'Session ID', 
      'Adjusted By', 'Requires Approval', 'Approval Status', 
      'Approved By', 'Approved At'
    ];
    
    const adjustmentSheetData = [
      adjustmentHeaders,
      ...adjustments.map(adj => {
        const date = new Date(adj.created_at || '');
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          adj.item_name,
          adj.old_quantity,
          adj.new_quantity,
          adj.adjustment_type,
          adj.reason,
          adj.notes || '',
          adj.session_id || '',
          adj.adjusted_by,
          adj.requires_approval ? 'Yes' : 'No',
          adj.approval_status,
          adj.approved_by || '',
          adj.approved_at ? new Date(adj.approved_at).toLocaleString() : ''
        ];
      })
    ];
    
    const adjustmentSheet = XLSX.utils.aoa_to_sheet(adjustmentSheetData);
    XLSX.utils.book_append_sheet(workbook, adjustmentSheet, "Inventory Adjustments");
    
    // Sheet 2: Audit Logs
    const logHeaders = [
      'Date', 'Time', 'Action', 'Old Quantity', 'New Quantity',
      'Session ID', 'Notes'
    ];
    
    const logSheetData = [
      logHeaders,
      ...logs.map(log => {
        const date = new Date(log.created_at);
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          log.action,
          log.old_quantity,
          log.new_quantity,
          log.session_id || '',
          log.notes || ''
        ];
      })
    ];
    
    const logSheet = XLSX.utils.aoa_to_sheet(logSheetData);
    XLSX.utils.book_append_sheet(workbook, logSheet, "Audit Logs");
    
    // Log the export operation
    await inventoryLogService.addLogEntry({
      itemId: 'EXPORT',
      itemName: 'Audit Data Export',
      action: 'import',
      quantity: adjustments.length + logs.length,
      user: currentUser?.name || 'System',
      reason: `Exported audit data${sessionId && sessionId !== 'all' ? ` for session ${sessionId}` : ''} (${adjustments.length} adjustments, ${logs.length} logs)`,
      location: 'System'
    });
    
    const fileName = `audit_data${sessionId && sessionId !== 'all' ? `_${sessionId}` : ''}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    return true;
  }
};
