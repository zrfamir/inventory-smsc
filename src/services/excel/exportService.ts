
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
    
    // Return workbook for custom save handling
    return workbook;
  },

  saveWorkbook: async (workbook: XLSX.WorkBook, defaultFileName: string) => {
    // Check for File System Access API support
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: defaultFileName,
          types: [{
            description: 'Excel Files',
            accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] }
          }]
        });
        const writable = await handle.createWritable();
        const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        await writable.write(buffer);
        await writable.close();
        return { success: true, filePath: handle.name };
      } catch (err: any) {
        if (err.name === 'AbortError') {
          return { success: false, cancelled: true };
        }
        throw err;
      }
    } else {
      // Fallback to standard download
      XLSX.writeFile(workbook, defaultFileName);
      return { success: true, filePath: defaultFileName };
    }
  },

  exportAllDataWithPicker: async (inventoryData: any[]) => {
    const workbook = await exportService.exportAllDataToExcel(inventoryData);
    const fileName = `inventory_complete_${new Date().toISOString().split('T')[0]}.xlsx`;
    return exportService.saveWorkbook(workbook, fileName);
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
    
    return workbook;
  },

  exportToExcelWithPicker: async (data: any[]) => {
    const workbook = await exportService.exportToExcel(data);
    const fileName = `inventory_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    return exportService.saveWorkbook(workbook, fileName);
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
    
    return workbook;
  },

  exportLogsToExcelWithPicker: async () => {
    const workbook = await exportService.exportLogsToExcel();
    const fileName = `activity_logs_${new Date().toISOString().split('T')[0]}.xlsx`;
    return exportService.saveWorkbook(workbook, fileName);
  },

  exportAuditDataToExcel: async (sessionId?: string) => {
    console.log("Starting audit data Excel export", sessionId ? `for session: ${sessionId}` : "(all sessions)");
    
    // Log the export operation
    const { userService } = await import("@/services/userService");
    const { localChecklistService } = await import("@/services/localStorage/localChecklistService");
    const currentUser = userService.getCurrentUser();
    
    const workbook = XLSX.utils.book_new();
    
    // Get sessions data
    let sessions = await localChecklistService.getAllSessions();
    console.log(`Found ${sessions.length} audit sessions`);
    
    // Filter by session if specified
    if (sessionId && sessionId !== 'all') {
      sessions = sessions.filter(s => s.id === sessionId);
      console.log(`Filtered to ${sessions.length} sessions for session ID: ${sessionId}`);
    }
    
    if (sessions.length === 0) {
      console.warn("No audit sessions found to export");
      throw new Error("No audit sessions found. Please create an audit session first.");
    }
    
    // Sheet 1: Sessions
    const sessionHeaders = [
      'Session ID', 'Session Name', 'Status', 'Started At', 'Completed At',
      'Total Items', 'Verified Items', 'Items with Discrepancies', 'Notes'
    ];
    
    const sessionSheetData = [
      sessionHeaders,
      ...sessions.map(session => [
        session.id,
        session.session_name,
        session.status,
        session.started_at ? new Date(session.started_at).toLocaleString() : '',
        session.completed_at ? new Date(session.completed_at).toLocaleString() : '',
        session.total_items || 0,
        session.verified_items || 0,
        session.items_with_discrepancies || 0,
        session.notes || ''
      ])
    ];
    
    const sessionSheet = XLSX.utils.aoa_to_sheet(sessionSheetData);
    XLSX.utils.book_append_sheet(workbook, sessionSheet, "Sessions");
    
    // Sheet 2: Checklist Items
    const itemHeaders = [
      'Item ID', 'Session ID', 'Inventory Item ID', 'Item Name', 'Part Number',
      'Category', 'Brand', 'Location', 'Sub-Location',
      'System Quantity', 'Physical Count', 'Discrepancy Amount', 'Discrepancy Type',
      'Is Verified', 'Verified At', 'Verified By', 'Confirmation Notes',
      'Discrepancy Reason', 'Requires Recount'
    ];
    
    let allItems: any[] = [];
    for (const session of sessions) {
      const items = await localChecklistService.getSessionItems(session.id);
      console.log(`Session ${session.id}: Found ${items.length} checklist items`);
      allItems = allItems.concat(items);
    }
    
    console.log(`Total ${allItems.length} checklist items to export`);
    
    const itemSheetData = [
      itemHeaders,
      ...allItems.map(item => [
        item.id,
        item.session_id,
        item.inventory_item_id,
        item.inventory_items?.name || 'N/A',
        item.inventory_items?.part_number || '',
        item.inventory_items?.category || '',
        item.inventory_items?.brand || '',
        item.location_name || item.location_id || '',
        item.inventory_items?.sub_location || '',
        item.system_quantity || 0,
        item.physical_count || 0,
        item.discrepancy_amount || 0,
        item.discrepancy_type || 'pending',
        item.is_verified ? 'Yes' : 'No',
        item.verified_at ? new Date(item.verified_at).toLocaleString() : '',
        item.verified_by || '',
        item.confirmation_notes || '',
        item.discrepancy_reason || '',
        item.requires_recount ? 'Yes' : 'No'
      ])
    ];
    
    const itemSheet = XLSX.utils.aoa_to_sheet(itemSheetData);
    XLSX.utils.book_append_sheet(workbook, itemSheet, "Checklist Items");
    
    // Log the export operation
    await inventoryLogService.addLogEntry({
      itemId: 'EXPORT',
      itemName: 'Audit Data Export',
      action: 'import',
      quantity: sessions.length + allItems.length,
      user: currentUser?.name || 'System',
      reason: `Exported audit data${sessionId && sessionId !== 'all' ? ` for session ${sessionId}` : ''} (${sessions.length} sessions, ${allItems.length} items)`,
      location: 'System'
    });
    
    return workbook;
  },

  exportAuditDataWithPicker: async (sessionId?: string) => {
    const workbook = await exportService.exportAuditDataToExcel(sessionId);
    const fileName = `audit_data${sessionId && sessionId !== 'all' ? `_${sessionId}` : ''}_${new Date().toISOString().split('T')[0]}.xlsx`;
    return exportService.saveWorkbook(workbook, fileName);
  }
};
