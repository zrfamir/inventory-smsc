
import * as XLSX from 'xlsx';
import { localBrandService } from "@/services/localStorage/localBrandService";
import { localCategoryService } from "@/services/localStorage/localCategoryService";
import { locationService } from "@/services/cache/locationService";
import { inventoryLogService } from "@/services/inventoryLogService";
import { ExcelRowData } from "./types";

export const importService = {
  importFromExcel: async (file: File): Promise<ExcelRowData[]> => {
    return new Promise((resolve, reject) => {
      console.log("Starting intelligent Excel import with file:", file.name);
      
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const result = e.target?.result;
          if (!result) {
            reject(new Error("Failed to read file content"));
            return;
          }

          let inventoryData: ExcelRowData[] = [];
          
          // Handle Excel files
          if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            if (!(result instanceof ArrayBuffer)) {
              reject(new Error("Expected ArrayBuffer for Excel file"));
              return;
            }
            
            const data = new Uint8Array(result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Import from Inventory sheet (if exists)
            if (workbook.SheetNames.includes('Inventory')) {
              const inventorySheet = workbook.Sheets['Inventory'];
              const inventoryRows = XLSX.utils.sheet_to_json(inventorySheet, { header: 1 }) as any[][];
              
              // Skip header row
              for (let i = 1; i < inventoryRows.length; i++) {
                const row = inventoryRows[i];
                if (row && row.length > 0 && row[1]) { // Ensure we have at least item name
                  inventoryData.push({
                    itemId: row[0] || '',
                    itemName: row[1] || '',
                    partNumber: row[2] || '',
                    category: row[3] || '',
                    description: row[4] || '',
                    brand: row[5] || '',
                    location: row[6] || '',
                    subLocation: row[7] || '',
                    quantity: parseInt(row[8]) || 0,
                    lowStockThreshold: parseInt(row[9]) || 10,
                    priceRM: parseFloat(row[10]) || 0,
                    priceUSD: parseFloat(row[11]) || 0
                  });
                }
              }
            }
            
            // Import Brands (if sheet exists)
            if (workbook.SheetNames.includes('Brands')) {
              const brandsSheet = workbook.Sheets['Brands'];
              const brandsRows = XLSX.utils.sheet_to_json(brandsSheet, { header: 1 }) as any[][];
              const existingBrands = await localBrandService.getAllBrands();
              
              for (let i = 1; i < brandsRows.length; i++) {
                const row = brandsRows[i];
                if (row && row[0] && !existingBrands.includes(row[0])) {
                  await localBrandService.addBrand(row[0]);
                  console.log(`Brand imported: ${row[0]}`);
                }
              }
            }
            
            // Import Categories (if sheet exists)
            if (workbook.SheetNames.includes('Categories')) {
              const categoriesSheet = workbook.Sheets['Categories'];
              const categoriesRows = XLSX.utils.sheet_to_json(categoriesSheet, { header: 1 }) as any[][];
              const existingCategories = await localCategoryService.getAllCategories();
              
              for (let i = 1; i < categoriesRows.length; i++) {
                const row = categoriesRows[i];
                if (row && row[0] && !existingCategories.includes(row[0])) {
                  await localCategoryService.addCategory(row[0]);
                  console.log(`Category imported: ${row[0]}`);
                }
              }
            }
            
            // Import Locations (if sheet exists)
            if (workbook.SheetNames.includes('Locations')) {
              const locationsSheet = workbook.Sheets['Locations'];
              const locationsRows = XLSX.utils.sheet_to_json(locationsSheet, { header: 1 }) as any[][];
              const existingLocations = locationService.getLocations();
              
              for (let i = 1; i < locationsRows.length; i++) {
                const row = locationsRows[i];
                if (row && row[0]) {
                  const locationName = row[0];
                  const subLocationsString = row[1] || '';
                  
                  // Check if location already exists
                  const locationExists = existingLocations.some(loc => loc.name === locationName);
                  if (!locationExists) {
                    await locationService.addLocation(locationName);
                    console.log(`Location imported: ${locationName}`);
                  }
                  
                  // Handle sub-locations
                  if (subLocationsString) {
                    const subLocations = subLocationsString.split(',').map((s: string) => s.trim()).filter((s: string) => s);
                    const locationId = locationName.toLowerCase().replace(/\s+/g, '-');
                    const currentLocation = locationService.getLocations().find(loc => loc.id === locationId);
                    
                    for (const subLoc of subLocations) {
                      // Check if sub-location already exists
                      if (currentLocation && !currentLocation.subLocations.includes(subLoc)) {
                        await locationService.addSubLocation(locationId, subLoc);
                        console.log(`Sub-location imported: ${subLoc}`);
                      }
                    }
                  }
                }
              }
            }
          }
          
          // Handle CSV files or fallback
          if (inventoryData.length === 0) {
            let textContent: string = '';
            
            if (typeof result === 'string') {
              textContent = result;
            } else if (result instanceof ArrayBuffer) {
              // Convert ArrayBuffer to string for CSV fallback
              const decoder = new TextDecoder('utf-8');
              textContent = decoder.decode(new Uint8Array(result));
            }
            
            if (textContent) {
              inventoryData = importService.parseCSVFallback(textContent);
            } else {
              reject(new Error("Unable to process file content"));
              return;
            }
          }
          
          resolve(inventoryData);
        } catch (error) {
          console.error("Error parsing Excel file:", error);
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error("File reading failed"));
      
      // Try to read as binary first (for Excel files)
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        reader.readAsArrayBuffer(file);
      } else {
        reader.readAsText(file);
      }
    });
  },

  parseCSVFallback: (text: string): ExcelRowData[] => {
    const lines = text.split('\n');
    const inventoryData: ExcelRowData[] = [];
    let isInventorySection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.includes('=== INVENTORY DATA ===') || line.includes('Item ID')) {
        isInventorySection = true;
        if (line.includes('Item ID')) {
          continue; // Skip header line
        }
        i++; // Skip next line if it's a header
        continue;
      } else if (line.includes('=== ACTIVITY LOGS ===') || line.includes('=== SETTINGS DATA ===')) {
        isInventorySection = false;
        continue;
      }
      
      if (line && isInventorySection && line.includes(',')) {
        const values = line.split(',').map(v => v.replace(/"/g, '').trim());
        
        if (values[1]) { // Ensure we have at least item name
          inventoryData.push({
            itemId: values[0] || '',
            itemName: values[1] || '',
            partNumber: values[2] || '',
            category: values[3] || '',
            description: values[4] || '',
            brand: values[5] || '',
            location: values[6] || '',
            subLocation: values[7] || '',
            quantity: parseInt(values[8]) || 0,
            lowStockThreshold: parseInt(values[9]) || 10
          });
        }
      }
    }
    
    return inventoryData;
  }
};
