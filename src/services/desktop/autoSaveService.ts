import * as XLSX from 'xlsx';

interface AutoSaveSettings {
  enabled: boolean;
  folderPath: string;
  intervalMinutes: number;
  lastSaveTime: string | null;
}

const STORAGE_KEY = 'inventory_autosave_settings';
const DEFAULT_SETTINGS: AutoSaveSettings = {
  enabled: false,
  folderPath: '',
  intervalMinutes: 5,
  lastSaveTime: null
};

class AutoSaveService {
  private settings: AutoSaveSettings = DEFAULT_SETTINGS;
  private saveTimer: NodeJS.Timeout | null = null;
  private pendingSave: boolean = false;
  private subscribers: Array<(settings: AutoSaveSettings) => void> = [];

  constructor() {
    this.loadSettings();
  }

  private loadSettings(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Error loading auto-save settings:', error);
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      this.notifySubscribers();
    } catch (error) {
      console.error('Error saving auto-save settings:', error);
    }
  }

  getSettings(): AutoSaveSettings {
    return { ...this.settings };
  }

  isElectron(): boolean {
    return !!(window && (window as any).process && (window as any).process.type);
  }

  async selectSaveFolder(): Promise<string | null> {
    if (!this.isElectron()) {
      console.warn('Folder selection only available in desktop mode');
      return null;
    }

    try {
      const { ipcRenderer } = (window as any).require('electron');
      const result = await ipcRenderer.invoke('show-folder-dialog');
      
      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return null;
      }

      const folderPath = result.filePaths[0];
      this.settings.folderPath = folderPath;
      this.saveSettings();
      return folderPath;
    } catch (error) {
      console.error('Error selecting folder:', error);
      throw error;
    }
  }

  setFolderPath(path: string): void {
    this.settings.folderPath = path;
    this.saveSettings();
  }

  setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
    this.saveSettings();
    
    if (enabled) {
      this.startAutoSave();
    } else {
      this.stopAutoSave();
    }
  }

  setInterval(minutes: number): void {
    this.settings.intervalMinutes = Math.max(1, minutes);
    this.saveSettings();
    
    if (this.settings.enabled) {
      this.restartAutoSave();
    }
  }

  markDataChanged(): void {
    this.pendingSave = true;
  }

  private startAutoSave(): void {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
    }

    if (!this.settings.enabled || !this.settings.folderPath) {
      return;
    }

    const intervalMs = this.settings.intervalMinutes * 60 * 1000;
    this.saveTimer = setInterval(() => {
      if (this.pendingSave) {
        this.performAutoSave();
      }
    }, intervalMs);

    console.log(`Auto-save started with ${this.settings.intervalMinutes} minute interval`);
  }

  private stopAutoSave(): void {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
      this.saveTimer = null;
    }
    console.log('Auto-save stopped');
  }

  private restartAutoSave(): void {
    this.stopAutoSave();
    this.startAutoSave();
  }

  async performAutoSave(): Promise<{ success: boolean; filePath?: string; error?: string }> {
    if (!this.isElectron()) {
      return { success: false, error: 'Not in desktop mode' };
    }

    if (!this.settings.folderPath) {
      return { success: false, error: 'No save folder selected' };
    }

    try {
      const path = (window as any).require('path');
      const fs = (window as any).require('fs');
      
      // Import data service
      const { inventoryDataService } = await import('@/services/inventoryDataService');
      const { localBrandService } = await import('@/services/localStorage/localBrandService');
      const { localCategoryService } = await import('@/services/localStorage/localCategoryService');
      const { locationService } = await import('@/services/cache/locationService');
      const { inventoryLogService } = await import('@/services/inventoryLogService');

      await inventoryDataService.ensureInitialized();
      const inventoryData = inventoryDataService.getAllItems();

      // Create workbook with all data
      const workbook = XLSX.utils.book_new();

      // Sheet 1: Inventory
      const inventoryHeaders = [
        'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
        'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold',
        'Price (RM)', 'Price (USD)'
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
          item.priceUSD || 0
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

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `inventory_autosave_${timestamp}.xlsx`;
      const filePath = path.join(this.settings.folderPath, fileName);

      // Write file
      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      fs.writeFileSync(filePath, buffer);

      // Update last save time
      this.settings.lastSaveTime = new Date().toISOString();
      this.pendingSave = false;
      this.saveSettings();

      console.log('Auto-save completed:', filePath);
      return { success: true, filePath };
    } catch (error) {
      console.error('Auto-save error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Force an immediate save
  async saveNow(): Promise<{ success: boolean; filePath?: string; error?: string }> {
    this.pendingSave = true;
    return this.performAutoSave();
  }

  subscribe(callback: (settings: AutoSaveSettings) => void): () => void {
    this.subscribers.push(callback);
    callback(this.settings);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(cb => cb({ ...this.settings }));
  }

  // Initialize auto-save on startup if enabled
  initialize(): void {
    if (this.settings.enabled && this.settings.folderPath) {
      this.startAutoSave();
    }
  }
}

export const autoSaveService = new AutoSaveService();
