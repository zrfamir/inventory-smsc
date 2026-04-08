import * as XLSX from 'xlsx';
import JSZip from 'jszip';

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

// Folder structure for organized data storage
const DATA_FOLDERS = {
  root: 'InventoryManagerData',
  inventory: 'Inventory',
  audit: 'Audit',
  sop: 'SOP',
  logs: 'ActivityLogs',
  settings: 'Settings',
  backups: 'Backups',
  images: 'Images'
} as const;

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
      const path = (window as any).require('path');
      const fs = (window as any).require('fs');

      // Pass current folder path as default so dialog opens there
      const dialogOptions: any = {};
      if (this.settings.folderPath) {
        // Use the parent of the InventoryManagerData folder so dialog opens at the user's chosen location
        const parentDir = path.dirname(this.settings.folderPath);
        if (fs.existsSync(parentDir)) {
          dialogOptions.defaultPath = parentDir;
        }
      }

      const result = await ipcRenderer.invoke('show-folder-dialog', dialogOptions);

      if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
        return null;
      }

      const selectedPath = path.resolve(result.filePaths[0]);

      // Create the main data folder inside selected folder
      const dataFolderPath = path.join(selectedPath, DATA_FOLDERS.root);

      // Verify write access by creating the folder
      if (!fs.existsSync(dataFolderPath)) {
        fs.mkdirSync(dataFolderPath, { recursive: true });
      }

      const oldPath = this.settings.folderPath;
      this.settings.folderPath = dataFolderPath;
      this.saveSettings();

      // Initialize folder structure
      try {
        await this.initializeFolderStructure();
      } catch (initError) {
        console.error('Failed to initialize folder structure, rolling back:', initError);
        this.settings.folderPath = oldPath;
        this.saveSettings();
        throw initError;
      }

      console.log('Folder selected successfully:', dataFolderPath);
      return dataFolderPath;
    } catch (error) {
      console.error('Error selecting folder:', error);
      throw error;
    }
  }

  async setFolderPathManually(folderPath: string): Promise<string | null> {
    if (!this.isElectron() || !folderPath.trim()) return null;

    try {
      const path = (window as any).require('path');
      const fs = (window as any).require('fs');

      // Resolve and normalize the path to handle relative paths and mixed separators
      const resolvedPath = path.resolve(folderPath.trim());

      // If the path doesn't already end with the data folder name, append it
      const dataFolderPath = resolvedPath.endsWith(DATA_FOLDERS.root)
        ? resolvedPath
        : path.join(resolvedPath, DATA_FOLDERS.root);

      // Verify we can create the directory structure BEFORE saving settings
      const parentDir = path.dirname(dataFolderPath);
      if (!fs.existsSync(parentDir)) {
        // Try to create parent directories
        fs.mkdirSync(parentDir, { recursive: true });
      }

      // Create the data folder itself to verify write access
      if (!fs.existsSync(dataFolderPath)) {
        fs.mkdirSync(dataFolderPath, { recursive: true });
      }

      // Only save settings after confirming the path is valid and writable
      const oldPath = this.settings.folderPath;
      this.settings.folderPath = dataFolderPath;
      this.saveSettings();

      // Initialize full folder structure
      try {
        await this.initializeFolderStructure();
      } catch (initError) {
        // Roll back if folder structure creation fails
        console.error('Failed to initialize folder structure, rolling back:', initError);
        this.settings.folderPath = oldPath;
        this.saveSettings();
        throw initError;
      }

      console.log('Manual folder path set successfully:', dataFolderPath);
      return dataFolderPath;
    } catch (error) {
      console.error('Error setting manual folder path:', error);
      throw error;
    }
  }

  private async initializeFolderStructure(): Promise<void> {
    if (!this.isElectron() || !this.settings.folderPath) return;

    try {
      const fs = (window as any).require('fs');
      const path = (window as any).require('path');

      // Create main folder and subfolders
      const folders = [
        this.settings.folderPath,
        path.join(this.settings.folderPath, DATA_FOLDERS.inventory),
        path.join(this.settings.folderPath, DATA_FOLDERS.audit),
        path.join(this.settings.folderPath, DATA_FOLDERS.sop),
        path.join(this.settings.folderPath, DATA_FOLDERS.logs),
        path.join(this.settings.folderPath, DATA_FOLDERS.settings),
        path.join(this.settings.folderPath, DATA_FOLDERS.backups),
        path.join(this.settings.folderPath, DATA_FOLDERS.images)
      ];

      for (const folder of folders) {
        if (!fs.existsSync(folder)) {
          fs.mkdirSync(folder, { recursive: true });
        }
      }

      console.log('Folder structure initialized:', this.settings.folderPath);
    } catch (error) {
      console.error('Error initializing folder structure:', error);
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
      
      // Ensure folder structure exists
      await this.initializeFolderStructure();

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const dateOnly = new Date().toISOString().split('T')[0];

      // Save all data types in parallel
      await Promise.all([
        this.saveInventoryData(path, fs, dateOnly),
        this.saveActivityLogs(path, fs, dateOnly),
        this.saveAuditData(path, fs, dateOnly),
        this.saveSOPData(path, fs, dateOnly),
        this.saveSettingsData(path, fs, dateOnly),
        this.saveImagesData(path, fs, dateOnly),
        this.createBackup(path, fs, timestamp)
      ]);

      // Update last save time
      this.settings.lastSaveTime = new Date().toISOString();
      this.pendingSave = false;
      this.saveSettings();

      console.log('Auto-save completed:', this.settings.folderPath);
      return { success: true, filePath: this.settings.folderPath };
    } catch (error) {
      console.error('Auto-save error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private async saveInventoryData(path: any, fs: any, dateOnly: string): Promise<void> {
    const { inventoryDataService } = await import('@/services/inventoryDataService');
    const { localBrandService } = await import('@/services/localStorage/localBrandService');
    const { localCategoryService } = await import('@/services/localStorage/localCategoryService');
    const { locationService } = await import('@/services/cache/locationService');

    await inventoryDataService.ensureInitialized();
    const inventoryData = inventoryDataService.getAllItems();

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Inventory Items
    const inventoryHeaders = [
      'Item ID', 'Item Name', 'Part Number', 'Category', 'Description',
      'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold',
      'Stock Alert Enabled', 'Price (RM)', 'Price (USD)'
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
        item.lowStockThreshold || 0,
        item.stockAlertEnabled === true ? 'Yes' : 'No',
        item.priceRM || 0,
        item.priceUSD || 0
      ])
    ];
    
    const inventorySheet = XLSX.utils.aoa_to_sheet(inventorySheetData);
    XLSX.utils.book_append_sheet(workbook, inventorySheet, "Inventory");

    // Sheet 2: Brands
    const brands = await localBrandService.getAllBrands();
    const brandsSheetData = [['Brand Name'], ...brands.map(brand => [brand])];
    const brandsSheet = XLSX.utils.aoa_to_sheet(brandsSheetData);
    XLSX.utils.book_append_sheet(workbook, brandsSheet, "Brands");

    // Sheet 3: Categories
    const categories = await localCategoryService.getAllCategories();
    const categoriesSheetData = [['Category Name'], ...categories.map(category => [category])];
    const categoriesSheet = XLSX.utils.aoa_to_sheet(categoriesSheetData);
    XLSX.utils.book_append_sheet(workbook, categoriesSheet, "Categories");

    // Sheet 4: Locations
    const locations = locationService.getLocations();
    const locationsSheetData = [
      ['Location Name', 'Sub Locations'],
      ...locations.map(location => [location.name, location.subLocations.join(', ')])
    ];
    const locationsSheet = XLSX.utils.aoa_to_sheet(locationsSheetData);
    XLSX.utils.book_append_sheet(workbook, locationsSheet, "Locations");

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.inventory, 
      `inventory_${dateOnly}.xlsx`
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, buffer);
  }

  private async saveActivityLogs(path: any, fs: any, dateOnly: string): Promise<void> {
    const { inventoryLogService } = await import('@/services/inventoryLogService');

    const logs = inventoryLogService.getAllLogs();
    const workbook = XLSX.utils.book_new();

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

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.logs, 
      `activity_logs_${dateOnly}.xlsx`
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, buffer);
  }

  private async saveAuditData(path: any, fs: any, dateOnly: string): Promise<void> {
    const { localChecklistService } = await import('@/services/localStorage/localChecklistService');
    const { localInventoryAuditService } = await import('@/services/localStorage/localInventoryAuditService');

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Audit Sessions
    const sessions = await localChecklistService.getAllSessions();
    const sessionsHeaders = ['Session ID', 'Session Name', 'Status', 'Started At', 'Completed At', 'Created By', 'Total Items', 'Verified Items', 'Discrepancies', 'Notes'];
    
    const sessionsSheetData = [
      sessionsHeaders,
      ...sessions.map(session => [
        session.id,
        session.session_name,
        session.status,
        session.started_at || '',
        session.completed_at || '',
        session.created_by || '',
        session.total_items || 0,
        session.verified_items || 0,
        session.items_with_discrepancies || 0,
        session.notes || ''
      ])
    ];
    
    const sessionsSheet = XLSX.utils.aoa_to_sheet(sessionsSheetData);
    XLSX.utils.book_append_sheet(workbook, sessionsSheet, "Audit Sessions");

    // Sheet 2: Checklist Items for all sessions
    const { inventoryDataService } = await import('@/services/inventoryDataService');
    await inventoryDataService.ensureInitialized();
    const inventoryItems = inventoryDataService.getAllItems();
    
    const allChecklistItems: any[] = [];
    for (const session of sessions) {
      const items = await localChecklistService.getSessionItems(session.id);
      items.forEach(item => {
        // Find the corresponding inventory item
        const invItem = inventoryItems.find(inv => inv.id === item.inventory_item_id);
        
        allChecklistItems.push({
          sessionId: session.id,
          sessionName: session.session_name,
          itemName: invItem?.name || 'Unknown',
          partNumber: invItem?.partNumber || '',
          category: invItem?.category || '',
          location: item.location_name || '',
          subLocation: invItem?.subLocation || '',
          systemQty: item.system_quantity,
          physicalCount: item.physical_count ?? '',
          discrepancy: item.discrepancy_amount,
          discrepancyType: item.discrepancy_type,
          isVerified: item.is_verified ? 'Yes' : 'No',
          verifiedBy: item.verified_by || '',
          verifiedAt: item.verified_at || '',
          notes: item.confirmation_notes || '',
          reason: item.discrepancy_reason || ''
        });
      });
    }

    const checklistHeaders = [
      'Session ID', 'Session Name', 'Item Name', 'Part Number', 'Category', 
      'Location', 'Sub Location', 'System Qty', 'Physical Count', 'Discrepancy', 
      'Type', 'Verified', 'Verified By', 'Verified At', 'Notes', 'Reason'
    ];
    
    const checklistSheetData = [
      checklistHeaders,
      ...allChecklistItems.map(item => [
        item.sessionId,
        item.sessionName,
        item.itemName,
        item.partNumber,
        item.category,
        item.location,
        item.subLocation,
        item.systemQty,
        item.physicalCount,
        item.discrepancy,
        item.discrepancyType,
        item.isVerified,
        item.verifiedBy,
        item.verifiedAt,
        item.notes,
        item.reason
      ])
    ];
    
    const checklistSheet = XLSX.utils.aoa_to_sheet(checklistSheetData);
    XLSX.utils.book_append_sheet(workbook, checklistSheet, "Checklist Items");

    // Sheet 3: Inventory Adjustments
    const adjustments = await localInventoryAuditService.getAdjustmentHistory();
    const adjustmentsHeaders = ['ID', 'Item Name', 'Old Qty', 'New Qty', 'Type', 'Reason', 'Adjusted By', 'Status', 'Created At'];
    
    const adjustmentsSheetData = [
      adjustmentsHeaders,
      ...adjustments.map(adj => [
        adj.id || '',
        adj.item_name,
        adj.old_quantity,
        adj.new_quantity,
        adj.adjustment_type,
        adj.reason,
        adj.adjusted_by,
        adj.approval_status,
        adj.created_at || ''
      ])
    ];
    
    const adjustmentsSheet = XLSX.utils.aoa_to_sheet(adjustmentsSheetData);
    XLSX.utils.book_append_sheet(workbook, adjustmentsSheet, "Adjustments");

    // Sheet 4: Discrepancy Reasons
    const reasons = await localChecklistService.getDiscrepancyReasons();
    const reasonsHeaders = ['ID', 'Reason', 'Category', 'Usage Count', 'Last Used At'];
    
    const reasonsSheetData = [
      reasonsHeaders,
      ...reasons.map(reason => [
        reason.id,
        reason.reason,
        reason.category,
        reason.usage_count,
        reason.last_used_at || ''
      ])
    ];
    
    const reasonsSheet = XLSX.utils.aoa_to_sheet(reasonsSheetData);
    XLSX.utils.book_append_sheet(workbook, reasonsSheet, "Discrepancy Reasons");

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.audit, 
      `audit_data_${dateOnly}.xlsx`
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, buffer);
  }

  private async saveSOPData(path: any, fs: any, dateOnly: string): Promise<void> {
    // Get SOP data from localStorage
    const sopStorageKey = 'sop_data';
    let sops: any[] = [];
    
    try {
      const stored = localStorage.getItem(sopStorageKey);
      if (stored) {
        sops = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading SOP data:', error);
    }

    // If no stored SOPs, try to get default ones
    if (sops.length === 0) {
      sops = [
        {
          id: "1",
          title: "Daily Inventory Check",
          description: "Standard procedure for daily inventory verification",
          content: "1. Check all items in critical locations\n2. Verify quantities match system records\n3. Report discrepancies\n4. Update inventory logs",
          category: "Daily Tasks",
          createdAt: "2024-01-15",
          updatedAt: "2024-01-15"
        }
      ];
    }

    const workbook = XLSX.utils.book_new();

    const sopHeaders = ['ID', 'Title', 'Description', 'Content', 'Category', 'Created At', 'Updated At'];
    
    const sopSheetData = [
      sopHeaders,
      ...sops.map(sop => [
        sop.id,
        sop.title,
        sop.description,
        sop.content,
        sop.category,
        sop.createdAt,
        sop.updatedAt
      ])
    ];
    
    const sopSheet = XLSX.utils.aoa_to_sheet(sopSheetData);
    XLSX.utils.book_append_sheet(workbook, sopSheet, "SOPs");

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.sop, 
      `sop_data_${dateOnly}.xlsx`
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, buffer);
  }

  private async saveSettingsData(path: any, fs: any, dateOnly: string): Promise<void> {
    // Collect all app settings from localStorage
    const settingsToSave = [
      'currency_settings',
      'category_prefixes',
      'user_preferences',
      'app_settings',
      'inventory_autosave_settings'
    ];

    const settingsData: Record<string, any> = {};
    
    for (const key of settingsToSave) {
      try {
        const value = localStorage.getItem(key);
        if (value) {
          settingsData[key] = JSON.parse(value);
        }
      } catch (error) {
        // Store raw value if not JSON
        const value = localStorage.getItem(key);
        if (value) {
          settingsData[key] = value;
        }
      }
    }

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.settings, 
      `settings_${dateOnly}.json`
    );
    
    fs.writeFileSync(filePath, JSON.stringify(settingsData, null, 2));
  }

  private async saveImagesData(pathModule: any, fs: any, dateOnly: string): Promise<void> {
    const { inventoryDataService } = await import('@/services/inventoryDataService');
    
    await inventoryDataService.ensureInitialized();
    const items = inventoryDataService.getAllItems();
    const itemsWithImages = items.filter(item => item.images && item.images.length > 0);
    
    if (itemsWithImages.length === 0) {
      console.log('No images to save');
      return;
    }

    const zip = new JSZip();
    const imageMapping: any[] = [];
    let imageCount = 0;

    for (const item of itemsWithImages) {
      if (item.images && item.images.length > 0) {
        for (let i = 0; i < item.images.length; i++) {
          const imageData = item.images[i];
          
          try {
            // Handle both data URLs and regular URLs
            let imageBuffer: Buffer;
            let fileExtension = 'jpg';
            
            if (imageData.startsWith('data:')) {
              // It's a data URL - extract base64 data and convert to JPG
              const matches = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
              if (matches) {
                const base64Data = matches[2];
                imageBuffer = Buffer.from(base64Data, 'base64');
                // Force save as JPG regardless of original format
              }
            } else {
              // It's a URL - try to fetch it
              try {
                const response = await fetch(imageData);
                if (!response.ok) continue;
                const arrayBuffer = await response.arrayBuffer();
                imageBuffer = Buffer.from(arrayBuffer);
              } catch (fetchError) {
                console.warn(`Failed to fetch image for item ${item.itemId}:`, fetchError);
                continue;
              }
            }
            
            if (imageBuffer!) {
              const filename = `${item.itemId}_${i + 1}.jpg`;
              zip.file(filename, imageBuffer);
              
              imageMapping.push({
                filename,
                itemId: item.itemId,
                itemName: item.name,
                imageIndex: i
              });
              
              imageCount++;
            }
          } catch (error) {
            console.warn(`Failed to process image for item ${item.itemId}:`, error);
          }
        }
      }
    }
    
    if (imageCount === 0) {
      console.log('No valid images found to save');
      return;
    }

    // Add mapping file to zip
    const mappingJson = JSON.stringify(imageMapping, null, 2);
    zip.file('image_mapping.json', mappingJson);
    
    // Generate zip file
    const zipContent = await zip.generateAsync({ type: 'nodebuffer' });
    
    const filePath = pathModule.join(
      this.settings.folderPath, 
      DATA_FOLDERS.images, 
      `images_${dateOnly}.zip`
    );
    
    fs.writeFileSync(filePath, zipContent);
    console.log(`Saved ${imageCount} images to ${filePath}`);
  }

  private async createBackup(path: any, fs: any, timestamp: string): Promise<void> {
    const { inventoryDataService } = await import('@/services/inventoryDataService');
    const { localBrandService } = await import('@/services/localStorage/localBrandService');
    const { localCategoryService } = await import('@/services/localStorage/localCategoryService');
    const { locationService } = await import('@/services/cache/locationService');
    const { inventoryLogService } = await import('@/services/inventoryLogService');

    await inventoryDataService.ensureInitialized();

    // Create comprehensive backup workbook
    const workbook = XLSX.utils.book_new();

    // Inventory
    const inventoryData = inventoryDataService.getAllItems();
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
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(inventorySheetData), "Inventory");

    // Logs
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
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(logsSheetData), "Activity Logs");

    // Brands
    const brands = await localBrandService.getAllBrands();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Brand Name'], ...brands.map(b => [b])]), "Brands");

    // Categories
    const categories = await localCategoryService.getAllCategories();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Category Name'], ...categories.map(c => [c])]), "Categories");

    // Locations
    const locations = locationService.getLocations();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['Location Name', 'Sub Locations'],
      ...locations.map(l => [l.name, l.subLocations.join(', ')])
    ]), "Locations");

    const filePath = path.join(
      this.settings.folderPath, 
      DATA_FOLDERS.backups, 
      `full_backup_${timestamp}.xlsx`
    );
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, buffer);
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
      this.initializeFolderStructure().then(() => {
        this.startAutoSave();
      });
    }
  }

  // Get the folder structure info
  getFolderStructure(): typeof DATA_FOLDERS {
    return DATA_FOLDERS;
  }
}

export const autoSaveService = new AutoSaveService();
