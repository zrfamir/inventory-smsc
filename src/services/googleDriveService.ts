import { localInventoryService } from './localStorage/localInventoryService';
import { localBrandService } from './localStorage/localBrandService';
import { localCategoryService } from './localStorage/localCategoryService';
import { localLogService } from './localStorage/localLogService';
import { locationService } from './cache/locationService';

interface GoogleDriveSettings {
  enabled: boolean;
  autoBackup: boolean;
  intervalMinutes: number;
  lastBackupTime: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  tokenExpiry: string | null;
  folderId: string | null;
  folderName: string | null;
}

interface BackupResult {
  success: boolean;
  fileId?: string;
  fileName?: string;
  error?: string;
}

const SETTINGS_KEY = 'google_drive_backup_settings';
const GOOGLE_CLIENT_ID = ''; // User will need to set this up
const GOOGLE_SCOPES = 'https://www.googleapis.com/auth/drive.file';

class GoogleDriveService {
  private settings: GoogleDriveSettings;
  private autoBackupTimer: NodeJS.Timeout | null = null;
  private subscribers: Array<(settings: GoogleDriveSettings) => void> = [];

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): GoogleDriveSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading Google Drive settings:', error);
    }
    return {
      enabled: false,
      autoBackup: false,
      intervalMinutes: 60,
      lastBackupTime: null,
      accessToken: null,
      refreshToken: null,
      tokenExpiry: null,
      folderId: null,
      folderName: null,
    };
  }

  private saveSettings(): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    this.notifySubscribers();
  }

  getSettings(): GoogleDriveSettings {
    return { ...this.settings };
  }

  isAuthenticated(): boolean {
    if (!this.settings.accessToken) return false;
    if (!this.settings.tokenExpiry) return false;
    return new Date(this.settings.tokenExpiry) > new Date();
  }

  // OAuth flow - opens popup for Google sign-in
  async authenticate(): Promise<boolean> {
    try {
      // Check if we have stored tokens
      if (this.isAuthenticated()) {
        return true;
      }

      // For web-based auth, we'll use a simplified approach
      // The user will need to paste their OAuth token
      return false;
    } catch (error) {
      console.error('Google Drive authentication error:', error);
      return false;
    }
  }

  // Set access token manually (for user input)
  setAccessToken(token: string, expiresIn: number = 3600): void {
    this.settings.accessToken = token;
    this.settings.tokenExpiry = new Date(Date.now() + expiresIn * 1000).toISOString();
    this.saveSettings();
  }

  async logout(): Promise<void> {
    this.settings.accessToken = null;
    this.settings.refreshToken = null;
    this.settings.tokenExpiry = null;
    this.settings.folderId = null;
    this.settings.folderName = null;
    this.settings.enabled = false;
    this.settings.autoBackup = false;
    this.saveSettings();
    this.stopAutoBackup();
  }

  setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
    this.saveSettings();
    
    if (enabled && this.settings.autoBackup) {
      this.startAutoBackup();
    } else {
      this.stopAutoBackup();
    }
  }

  setAutoBackup(enabled: boolean): void {
    this.settings.autoBackup = enabled;
    this.saveSettings();
    
    if (enabled && this.settings.enabled) {
      this.startAutoBackup();
    } else {
      this.stopAutoBackup();
    }
  }

  setInterval(minutes: number): void {
    this.settings.intervalMinutes = Math.max(5, Math.min(1440, minutes)); // 5 min to 24 hours
    this.saveSettings();
    
    if (this.settings.autoBackup && this.settings.enabled) {
      this.stopAutoBackup();
      this.startAutoBackup();
    }
  }

  private startAutoBackup(): void {
    if (this.autoBackupTimer) {
      clearInterval(this.autoBackupTimer);
    }
    
    const intervalMs = this.settings.intervalMinutes * 60 * 1000;
    this.autoBackupTimer = setInterval(() => {
      this.performBackup();
    }, intervalMs);
    
    console.log(`Google Drive auto-backup started (every ${this.settings.intervalMinutes} minutes)`);
  }

  private stopAutoBackup(): void {
    if (this.autoBackupTimer) {
      clearInterval(this.autoBackupTimer);
      this.autoBackupTimer = null;
      console.log('Google Drive auto-backup stopped');
    }
  }

  private async getOrCreateBackupFolder(): Promise<string | null> {
    if (this.settings.folderId) {
      return this.settings.folderId;
    }

    if (!this.settings.accessToken) {
      return null;
    }

    try {
      // Search for existing folder
      const searchResponse = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=name='InventoryManagerBackups' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        {
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
        }
      );

      if (!searchResponse.ok) {
        throw new Error('Failed to search for folder');
      }

      const searchData = await searchResponse.json();
      
      if (searchData.files && searchData.files.length > 0) {
        this.settings.folderId = searchData.files[0].id;
        this.settings.folderName = 'InventoryManagerBackups';
        this.saveSettings();
        return this.settings.folderId;
      }

      // Create new folder
      const createResponse = await fetch(
        'https://www.googleapis.com/drive/v3/files',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: 'InventoryManagerBackups',
            mimeType: 'application/vnd.google-apps.folder',
          }),
        }
      );

      if (!createResponse.ok) {
        throw new Error('Failed to create folder');
      }

      const folderData = await createResponse.json();
      this.settings.folderId = folderData.id;
      this.settings.folderName = 'InventoryManagerBackups';
      this.saveSettings();
      return this.settings.folderId;
    } catch (error) {
      console.error('Error creating/finding backup folder:', error);
      return null;
    }
  }

  async performBackup(): Promise<BackupResult> {
    if (!this.settings.accessToken) {
      return { success: false, error: 'Not authenticated with Google Drive' };
    }

    if (!this.isAuthenticated()) {
      return { success: false, error: 'Access token expired. Please re-authenticate.' };
    }

    try {
      const folderId = await this.getOrCreateBackupFolder();
      if (!folderId) {
        return { success: false, error: 'Could not create backup folder' };
      }

      // Gather all data
      const backupData = {
        timestamp: new Date().toISOString(),
        version: '1.0',
        inventory: await localInventoryService.getAllItems(),
        brands: await localBrandService.getAllBrands(),
        categories: await localCategoryService.getAllCategories(),
        locations: locationService.getLocations(),
        activityLogs: await localLogService.getAllLogs(),
        settings: {
          categoryPrefixes: localStorage.getItem('category_prefixes'),
          userProfile: localStorage.getItem('user_profile'),
        },
      };

      const fileName = `inventory_backup_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`;
      const fileContent = JSON.stringify(backupData, null, 2);
      const blob = new Blob([fileContent], { type: 'application/json' });

      // Create file metadata
      const metadata = {
        name: fileName,
        parents: [folderId],
        mimeType: 'application/json',
      };

      // Upload using multipart upload
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', blob);

      const uploadResponse = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
          body: form,
        }
      );

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error?.message || 'Upload failed');
      }

      const fileData = await uploadResponse.json();
      
      this.settings.lastBackupTime = new Date().toISOString();
      this.saveSettings();

      return {
        success: true,
        fileId: fileData.id,
        fileName: fileName,
      };
    } catch (error) {
      console.error('Google Drive backup error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async listBackups(): Promise<Array<{ id: string; name: string; createdTime: string }>> {
    if (!this.settings.accessToken || !this.settings.folderId) {
      return [];
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${this.settings.folderId}' in parents and trashed=false&orderBy=createdTime desc&fields=files(id,name,createdTime)`,
        {
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to list backups');
      }

      const data = await response.json();
      return data.files || [];
    } catch (error) {
      console.error('Error listing backups:', error);
      return [];
    }
  }

  async restoreFromBackup(fileId: string): Promise<{ success: boolean; error?: string }> {
    if (!this.settings.accessToken) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
        {
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to download backup');
      }

      const backupData = await response.json();

      // Restore data
      if (backupData.inventory) {
        localStorage.setItem('inventory_items', JSON.stringify(backupData.inventory));
      }
      if (backupData.brands) {
        localStorage.setItem('brands', JSON.stringify(backupData.brands));
      }
      if (backupData.categories) {
        localStorage.setItem('categories', JSON.stringify(backupData.categories));
      }
      if (backupData.locations) {
        localStorage.setItem('locations', JSON.stringify(backupData.locations));
      }
      if (backupData.activityLogs) {
        localStorage.setItem('activity_logs', JSON.stringify(backupData.activityLogs));
      }
      if (backupData.settings) {
        if (backupData.settings.categoryPrefixes) {
          localStorage.setItem('category_prefixes', backupData.settings.categoryPrefixes);
        }
        if (backupData.settings.userProfile) {
          localStorage.setItem('user_profile', backupData.settings.userProfile);
        }
      }

      return { success: true };
    } catch (error) {
      console.error('Error restoring backup:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  subscribe(callback: (settings: GoogleDriveSettings) => void): () => void {
    this.subscribers.push(callback);
    callback(this.settings);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback({ ...this.settings }));
  }

  initialize(): void {
    if (this.settings.enabled && this.settings.autoBackup && this.isAuthenticated()) {
      this.startAutoBackup();
    }
  }
}

export const googleDriveService = new GoogleDriveService();
