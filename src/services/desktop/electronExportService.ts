import * as XLSX from 'xlsx';

// Check if running in Electron
const isElectron = () => {
  return !!(window && (window as any).process && (window as any).process.type);
};

export const electronExportService = {
  // Enhanced export with native file save dialog
  exportWithSaveDialog: async (data: any[], exportType: 'complete' | 'inventory' | 'logs') => {
    if (!isElectron()) {
      console.warn('electronExportService should only be used in Electron environment');
      return false;
    }

    try {
      const { ipcRenderer } = (window as any).require('electron');
      const path = (window as any).require('path');
      const fs = (window as any).require('fs');
      
      // Determine default filename based on export type
      const defaultFilenames = {
        complete: `inventory_complete_${new Date().toISOString().split('T')[0]}.xlsx`,
        inventory: `inventory_export_${new Date().toISOString().split('T')[0]}.xlsx`,
        logs: `activity_logs_${new Date().toISOString().split('T')[0]}.xlsx`
      };

      // Show save dialog
      const result = await ipcRenderer.invoke('show-save-dialog', {
        defaultPath: defaultFilenames[exportType]
      });

      if (result.canceled || !result.filePath) {
        return false;
      }

      // Create workbook and export based on type
      let workbook;
      
      if (exportType === 'complete') {
        workbook = await createCompleteWorkbook(data);
      } else if (exportType === 'inventory') {
        workbook = createInventoryWorkbook(data);
      } else if (exportType === 'logs') {
        workbook = createLogsWorkbook(data);
      }

      // Write file to selected location
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      fs.writeFileSync(result.filePath, buffer);

      return { success: true, filePath: result.filePath };
    } catch (error) {
      console.error('Desktop export error:', error);
      throw error;
    }
  },

  // Auto-save to Documents/InventoryManager folder
  autoSaveToDocuments: async (data: any[], exportType: 'complete' | 'inventory' | 'logs') => {
    if (!isElectron()) {
      console.warn('electronExportService should only be used in Electron environment');
      return false;
    }

    try {
      const { app } = (window as any).require('@electron/remote');
      const path = (window as any).require('path');
      const fs = (window as any).require('fs');
      
      // Create InventoryManager folder in Documents
      const documentsPath = app.getPath('documents');
      const inventoryFolder = path.join(documentsPath, 'InventoryManager');
      
      if (!fs.existsSync(inventoryFolder)) {
        fs.mkdirSync(inventoryFolder, { recursive: true });
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
      const filenames = {
        complete: `inventory_complete_${timestamp}.xlsx`,
        inventory: `inventory_export_${timestamp}.xlsx`,
        logs: `activity_logs_${timestamp}.xlsx`
      };

      const filePath = path.join(inventoryFolder, filenames[exportType]);

      // Create and save workbook
      let workbook;
      if (exportType === 'complete') {
        workbook = await createCompleteWorkbook(data);
      } else if (exportType === 'inventory') {
        workbook = createInventoryWorkbook(data);
      } else if (exportType === 'logs') {
        workbook = createLogsWorkbook(data);
      }

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      fs.writeFileSync(filePath, buffer);

      return { success: true, filePath };
    } catch (error) {
      console.error('Auto-save error:', error);
      throw error;
    }
  }
};

// Helper functions for creating different types of workbooks
async function createCompleteWorkbook(inventoryData: any[]) {
  const workbook = XLSX.utils.book_new();
  
  // Import services dynamically to avoid circular dependencies
  const { localBrandService } = await import('@/services/localStorage/localBrandService');
  const { localCategoryService } = await import('@/services/localStorage/localCategoryService');
  const { locationService } = await import('@/services/cache/locationService');
  const { inventoryLogService } = await import('@/services/inventoryLogService');

  // Sheet 1: Inventory
  const inventoryHeaders = [
    'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
    'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold'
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
      item.lowStockThreshold || 10
    ])
  ];
  
  const inventorySheet = XLSX.utils.aoa_to_sheet(inventorySheetData);
  XLSX.utils.book_append_sheet(workbook, inventorySheet, "Inventory");

  // Sheet 2: Activity Logs
  const logs = inventoryLogService.getAllLogs();
  const logsHeaders = ['Date', 'Time', 'Action', 'Item Name', 'Quantity', 'User', 'Location', 'Sub Location', 'Reason'];
  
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
  const brandsSheetData = [['Brand Name'], ...brands.map(brand => [brand])];
  const brandsSheet = XLSX.utils.aoa_to_sheet(brandsSheetData);
  XLSX.utils.book_append_sheet(workbook, brandsSheet, "Brands");

  // Sheet 4: Categories
  const categories = await localCategoryService.getAllCategories();
  const categoriesSheetData = [['Category Name'], ...categories.map(category => [category])];
  const categoriesSheet = XLSX.utils.aoa_to_sheet(categoriesSheetData);
  XLSX.utils.book_append_sheet(workbook, categoriesSheet, "Categories");

  // Sheet 5: Locations
  const locations = locationService.getLocations();
  const locationsSheetData = [
    ['Location Name', 'Sub Locations'],
    ...locations.map(location => [location.name, location.subLocations.join(', ')])
  ];
  const locationsSheet = XLSX.utils.aoa_to_sheet(locationsSheetData);
  XLSX.utils.book_append_sheet(workbook, locationsSheet, "Locations");

  return workbook;
}

function createInventoryWorkbook(data: any[]) {
  const workbook = XLSX.utils.book_new();
  
  const headers = [
    'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
    'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold'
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
      item.lowStockThreshold || 10
    ])
  ];
  
  const sheet = XLSX.utils.aoa_to_sheet(sheetData);
  XLSX.utils.book_append_sheet(workbook, sheet, "Inventory");
  
  return workbook;
}

function createLogsWorkbook(logs: any[]) {
  const workbook = XLSX.utils.book_new();
  
  const headers = ['Date', 'Time', 'Action', 'Item Name', 'Quantity', 'User', 'Location', 'Sub Location', 'Reason'];
  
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
}