
import * as XLSX from 'xlsx';
import { inventoryLogService } from "@/services/inventoryLogService";
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { locationService } from "@/services/cache/locationService";

export const exportService = {
  exportAllDataToExcel: async (inventoryData: any[]) => {
    console.log("Starting multi-sheet Excel export");
    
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

  exportToExcel: (data: any[]) => {
    console.log("Starting inventory-only Excel export");
    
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

  exportLogsToExcel: () => {
    console.log("Starting logs-only Excel export");
    
    const workbook = XLSX.utils.book_new();
    const logs = inventoryLogService.getAllLogs();
    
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
  }
};
