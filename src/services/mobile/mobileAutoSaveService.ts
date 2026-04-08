import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';

interface AutoSaveSettings {
  enabled: boolean;
  folderPath: string;
  intervalMinutes: number;
  lastSaveTime: string | null;
  saveDirectory: string;
}

const STORAGE_KEY = 'inventory_autosave_settings_mobile';
const DEFAULT_SETTINGS: AutoSaveSettings = {
  enabled: false,
  folderPath: 'InventoryManagerData',
  intervalMinutes: 5,
  lastSaveTime: null,
  saveDirectory: 'Documents'
};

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

// Map friendly names to Capacitor Directory enums
// On Android, Directory.External maps to the app's external files dir (visible in file managers)
// Directory.Documents and Directory.Cache are app-private and NOT visible to users
const DIRECTORY_MAP: Record<string, Directory> = {
  'Documents': Directory.External,      // Use External so files are visible on Android
  'Downloads': Directory.External,      // Use External for visibility
  'ExternalStorage': Directory.External,
  'Custom': Directory.External,         // Custom paths also use External base
};

class MobileAutoSaveService {
  private settings: AutoSaveSettings = DEFAULT_SETTINGS;
  private saveTimer: number | null = null;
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
      console.error('Error loading mobile auto-save settings:', error);
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      this.notifySubscribers();
    } catch (error) {
      console.error('Error saving mobile auto-save settings:', error);
    }
  }

  getSettings(): AutoSaveSettings {
    return { ...this.settings };
  }

  isCapacitor(): boolean {
    const capacitor = (window as any).Capacitor;

    if (!capacitor) {
      return false;
    }

    if (typeof capacitor.isNativePlatform === 'function') {
      return capacitor.isNativePlatform();
    }

    const platform = typeof capacitor.getPlatform === 'function'
      ? capacitor.getPlatform()
      : capacitor.platform;

    return platform === 'android' || platform === 'ios';
  }

  async initializeFolderStructure(): Promise<void> {
    if (!this.isCapacitor()) return;

    try {
      const directory = this.getCurrentDirectory();
      const basePath = this.settings.folderPath || DATA_FOLDERS.root;
      const folders = [
        basePath,
        `${basePath}/${DATA_FOLDERS.inventory}`,
        `${basePath}/${DATA_FOLDERS.audit}`,
        `${basePath}/${DATA_FOLDERS.sop}`,
        `${basePath}/${DATA_FOLDERS.logs}`,
        `${basePath}/${DATA_FOLDERS.settings}`,
        `${basePath}/${DATA_FOLDERS.backups}`,
        `${basePath}/${DATA_FOLDERS.images}`
      ];

      for (const folder of folders) {
        try {
          await Filesystem.mkdir({
            path: folder,
            directory: directory,
            recursive: true
          });
        } catch (e) {
          // Folder might already exist, that's okay
        }
      }

      if (!this.settings.folderPath || this.settings.folderPath === DATA_FOLDERS.root) {
        this.settings.folderPath = DATA_FOLDERS.root;
      }
      console.log('Mobile folder structure initialized');
    } catch (error) {
      console.error('Error initializing mobile folder structure:', error);
      throw error;
    }
  }

  private getBasePath(): string {
    return this.settings.folderPath || DATA_FOLDERS.root;
  }

  private getCurrentDirectory(): Directory {
    return DIRECTORY_MAP[this.settings.saveDirectory] || Directory.External;
  }

  async setCustomSaveLocation(directoryName: string, customPath?: string): Promise<void> {
    this.settings.saveDirectory = directoryName;
    if (customPath) {
      this.settings.folderPath = customPath;
    } else {
      this.settings.folderPath = DATA_FOLDERS.root;
    }
    this.saveSettings();
    await this.initializeFolderStructure();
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

    if (!this.settings.enabled) {
      return;
    }

    const intervalMs = this.settings.intervalMinutes * 60 * 1000;
    this.saveTimer = window.setInterval(() => {
      if (this.pendingSave) {
        this.performAutoSave();
      }
    }, intervalMs);

    console.log(`Mobile auto-save started with ${this.settings.intervalMinutes} minute interval`);
  }

  private stopAutoSave(): void {
    if (this.saveTimer) {
      clearInterval(this.saveTimer);
      this.saveTimer = null;
    }
    console.log('Mobile auto-save stopped');
  }

  private restartAutoSave(): void {
    this.stopAutoSave();
    this.startAutoSave();
  }

  async performAutoSave(): Promise<{ success: boolean; filePath?: string; error?: string }> {
    if (!this.isCapacitor()) {
      return { success: false, error: 'Not in mobile mode' };
    }

    try {
      await this.initializeFolderStructure();

      const dateOnly = new Date().toISOString().split('T')[0];
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const directory = this.getCurrentDirectory();

      // Save all data types
      await Promise.all([
        this.saveInventoryData(dateOnly, directory),
        this.saveActivityLogs(dateOnly, directory),
        this.saveAuditData(dateOnly, directory),
        this.saveSOPData(dateOnly, directory),
        this.saveSettingsData(dateOnly, directory),
        this.saveImagesData(dateOnly, directory),
        this.createBackup(timestamp, directory)
      ]);

      this.settings.lastSaveTime = new Date().toISOString();
      this.pendingSave = false;
      this.saveSettings();

      console.log('Mobile auto-save completed');
      return { success: true, filePath: `${this.settings.saveDirectory}/${this.getBasePath()}` };
    } catch (error) {
      console.error('Mobile auto-save error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private async saveInventoryData(dateOnly: string, directory: Directory): Promise<void> {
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

    // Sheet 2: Brands
    const brands = await localBrandService.getAllBrands();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Brand Name'], ...brands.map(b => [b])]), "Brands");

    // Sheet 3: Categories
    const categories = await localCategoryService.getAllCategories();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Category Name'], ...categories.map(c => [c])]), "Categories");

    // Sheet 4: Locations
    const locations = locationService.getLocations();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['Location Name', 'Sub Locations'],
      ...locations.map(l => [l.name, l.subLocations.join(', ')])
    ]), "Locations");

    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const base64 = this.arrayBufferToBase64(buffer);

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.inventory}/inventory_${dateOnly}.xlsx`,
      data: base64,
      directory: directory
    });
  }

  private async saveActivityLogs(dateOnly: string, directory: Directory): Promise<void> {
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

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(logsSheetData), "Activity Logs");

    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const base64 = this.arrayBufferToBase64(buffer);

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.logs}/activity_logs_${dateOnly}.xlsx`,
      data: base64,
      directory: directory
    });
  }

  private async saveAuditData(dateOnly: string, directory: Directory): Promise<void> {
    const { localChecklistService } = await import('@/services/localStorage/localChecklistService');
    const { localInventoryAuditService } = await import('@/services/localStorage/localInventoryAuditService');
    const { inventoryDataService } = await import('@/services/inventoryDataService');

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

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(sessionsSheetData), "Audit Sessions");

    // Sheet 2: Checklist Items
    await inventoryDataService.ensureInitialized();
    const inventoryItems = inventoryDataService.getAllItems();

    const allChecklistItems: any[] = [];
    for (const session of sessions) {
      const items = await localChecklistService.getSessionItems(session.id);
      items.forEach(item => {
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

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      checklistHeaders,
      ...allChecklistItems.map(item => [
        item.sessionId, item.sessionName, item.itemName, item.partNumber, item.category,
        item.location, item.subLocation, item.systemQty, item.physicalCount, item.discrepancy,
        item.discrepancyType, item.isVerified, item.verifiedBy, item.verifiedAt, item.notes, item.reason
      ])
    ]), "Checklist Items");

    // Sheet 3: Adjustments
    const adjustments = await localInventoryAuditService.getAdjustmentHistory();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['ID', 'Item Name', 'Old Qty', 'New Qty', 'Type', 'Reason', 'Adjusted By', 'Status', 'Created At'],
      ...adjustments.map(adj => [
        adj.id || '', adj.item_name, adj.old_quantity, adj.new_quantity,
        adj.adjustment_type, adj.reason, adj.adjusted_by, adj.approval_status, adj.created_at || ''
      ])
    ]), "Adjustments");

    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const base64 = this.arrayBufferToBase64(buffer);

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.audit}/audit_data_${dateOnly}.xlsx`,
      data: base64,
      directory: directory
    });
  }

  private async saveSOPData(dateOnly: string, directory: Directory): Promise<void> {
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

    if (sops.length === 0) {
      sops = [{
        id: "1",
        title: "Daily Inventory Check",
        description: "Standard procedure for daily inventory verification",
        content: "1. Check all items\n2. Verify quantities\n3. Report discrepancies",
        category: "Daily Tasks",
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0]
      }];
    }

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['ID', 'Title', 'Description', 'Content', 'Category', 'Created At', 'Updated At'],
      ...sops.map(sop => [sop.id, sop.title, sop.description, sop.content, sop.category, sop.createdAt, sop.updatedAt])
    ]), "SOPs");

    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const base64 = this.arrayBufferToBase64(buffer);

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.sop}/sop_data_${dateOnly}.xlsx`,
      data: base64,
      directory: directory
    });
  }

  private async saveSettingsData(dateOnly: string, directory: Directory): Promise<void> {
    const settingsToSave = [
      'currency_settings',
      'category_prefixes',
      'user_preferences',
      'app_settings',
      'inventory_autosave_settings_mobile'
    ];

    const settingsData: Record<string, any> = {};

    for (const key of settingsToSave) {
      try {
        const value = localStorage.getItem(key);
        if (value) {
          settingsData[key] = JSON.parse(value);
        }
      } catch (error) {
        const value = localStorage.getItem(key);
        if (value) {
          settingsData[key] = value;
        }
      }
    }

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.settings}/settings_${dateOnly}.json`,
      data: JSON.stringify(settingsData, null, 2),
      directory: directory,
      encoding: Encoding.UTF8
    });
  }

  private async saveImagesData(dateOnly: string, directory: Directory): Promise<void> {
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
            let base64Data = '';

            if (imageData.startsWith('data:')) {
              const matches = imageData.match(/^data:image\/\w+;base64,(.+)$/);
              if (matches) {
                base64Data = matches[1];
              }
            } else {
              try {
                const response = await fetch(imageData);
                if (!response.ok) continue;
                const arrayBuffer = await response.arrayBuffer();
                base64Data = this.arrayBufferToBase64(arrayBuffer);
              } catch (fetchError) {
                console.warn(`Failed to fetch image for item ${item.itemId}:`, fetchError);
                continue;
              }
            }

            if (base64Data) {
              const filename = `${item.itemId}_${i + 1}.jpg`;
              zip.file(filename, base64Data, { base64: true });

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

    zip.file('image_mapping.json', JSON.stringify(imageMapping, null, 2));

    const zipContent = await zip.generateAsync({ type: 'base64' });

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.images}/images_${dateOnly}.zip`,
      data: zipContent,
      directory: directory
    });

    console.log(`Saved ${imageCount} images`);
  }

  private async createBackup(timestamp: string, directory: Directory): Promise<void> {
    const { inventoryDataService } = await import('@/services/inventoryDataService');
    const { localBrandService } = await import('@/services/localStorage/localBrandService');
    const { localCategoryService } = await import('@/services/localStorage/localCategoryService');
    const { locationService } = await import('@/services/cache/locationService');
    const { inventoryLogService } = await import('@/services/inventoryLogService');

    await inventoryDataService.ensureInitialized();

    const workbook = XLSX.utils.book_new();

    // Inventory
    const inventoryData = inventoryDataService.getAllItems();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['Item ID', 'Item Name', 'Part Number', 'Category', 'Description', 'Brand', 'Location', 'Sub Location', 'Quantity', 'Low Stock Threshold', 'Price (RM)', 'Price (USD)'],
      ...inventoryData.map(item => [
        item.itemId || '', item.name || '', item.partNumber || '', item.category || '', item.description || '',
        item.brand || '', item.location || '', item.subLocation || '', item.quantity || 0, item.lowStockThreshold || 10,
        item.priceRM || 0, item.priceUSD || 0
      ])
    ]), "Inventory");

    // Logs
    const logs = inventoryLogService.getAllLogs();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([
      ['Date', 'Time', 'Action', 'Item Name', 'Quantity', 'User', 'Location', 'Sub Location', 'Reason'],
      ...logs.map(log => {
        const date = new Date(log.timestamp);
        return [date.toLocaleDateString(), date.toLocaleTimeString(), log.action, log.itemName, log.quantity || '', log.user, log.location, log.subLocation || '', log.reason];
      })
    ]), "Activity Logs");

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

    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const base64 = this.arrayBufferToBase64(buffer);

    await Filesystem.writeFile({
      path: `${this.getBasePath()}/${DATA_FOLDERS.backups}/full_backup_${timestamp}.xlsx`,
      data: base64,
      directory: directory
    });
  }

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

  initialize(): void {
    if (this.settings.enabled) {
      this.initializeFolderStructure().then(() => {
        this.startAutoSave();
      });
    }
  }

  getFolderStructure(): typeof DATA_FOLDERS {
    return DATA_FOLDERS;
  }
}

export const mobileAutoSaveService = new MobileAutoSaveService();
