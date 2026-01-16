import { inventoryDataService, type InventoryItem } from "@/services/inventoryDataService";

interface GoogleSheetsSettings {
  enabled: boolean;
  accessToken: string | null;
  spreadsheetId: string | null;
  spreadsheetName: string | null;
  autoSync: boolean;
  lastSyncTime: string | null;
}

const STORAGE_KEY = 'google_sheets_settings';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

class GoogleSheetsService {
  private settings: GoogleSheetsSettings = {
    enabled: false,
    accessToken: null,
    spreadsheetId: null,
    spreadsheetName: null,
    autoSync: false,
    lastSyncTime: null,
  };
  private subscribers: Array<(settings: GoogleSheetsSettings) => void> = [];
  private unsubscribeInventory: (() => void) | null = null;
  private syncInProgress: boolean = false;

  constructor() {
    this.loadSettings();
  }

  private loadSettings(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.settings = { ...this.settings, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Error loading Google Sheets settings:', error);
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      this.notifySubscribers();
    } catch (error) {
      console.error('Error saving Google Sheets settings:', error);
    }
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback({ ...this.settings }));
  }

  subscribe(callback: (settings: GoogleSheetsSettings) => void): () => void {
    this.subscribers.push(callback);
    callback({ ...this.settings });
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  getSettings(): GoogleSheetsSettings {
    return { ...this.settings };
  }

  isAuthenticated(): boolean {
    return !!this.settings.accessToken && this.settings.enabled;
  }

  isLinked(): boolean {
    return !!this.settings.spreadsheetId;
  }

  setAccessToken(token: string): void {
    this.settings.accessToken = token;
    this.settings.enabled = true;
    this.saveSettings();
  }

  async disconnect(): Promise<void> {
    this.settings = {
      enabled: false,
      accessToken: null,
      spreadsheetId: null,
      spreadsheetName: null,
      autoSync: false,
      lastSyncTime: null,
    };
    this.stopAutoSync();
    this.saveSettings();
  }

  setAutoSync(enabled: boolean): void {
    this.settings.autoSync = enabled;
    this.saveSettings();
    
    if (enabled) {
      this.startAutoSync();
    } else {
      this.stopAutoSync();
    }
  }

  private startAutoSync(): void {
    if (this.unsubscribeInventory) return; // Already subscribed
    
    this.unsubscribeInventory = inventoryDataService.subscribe(async (items) => {
      if (this.settings.autoSync && this.isLinked() && !this.syncInProgress) {
        console.log('Auto-syncing to Google Sheets...');
        await this.syncToSheet();
      }
    });
  }

  private stopAutoSync(): void {
    if (this.unsubscribeInventory) {
      this.unsubscribeInventory();
      this.unsubscribeInventory = null;
    }
  }

  async createNewSpreadsheet(name: string): Promise<{ success: boolean; error?: string }> {
    if (!this.settings.accessToken) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const response = await fetch(SHEETS_API_BASE, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.settings.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          properties: {
            title: name,
          },
          sheets: [
            {
              properties: {
                title: 'Inventory',
                gridProperties: {
                  frozenRowCount: 1,
                },
              },
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to create spreadsheet');
      }

      const data = await response.json();
      this.settings.spreadsheetId = data.spreadsheetId;
      this.settings.spreadsheetName = name;
      this.saveSettings();

      // Initialize with headers
      await this.initializeHeaders();

      return { success: true };
    } catch (error) {
      console.error('Error creating spreadsheet:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  async linkExistingSpreadsheet(spreadsheetId: string): Promise<{ success: boolean; error?: string; name?: string }> {
    if (!this.settings.accessToken) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      // Verify the spreadsheet exists and get its name
      const response = await fetch(`${SHEETS_API_BASE}/${spreadsheetId}?fields=properties.title`, {
        headers: {
          'Authorization': `Bearer ${this.settings.accessToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to access spreadsheet');
      }

      const data = await response.json();
      this.settings.spreadsheetId = spreadsheetId;
      this.settings.spreadsheetName = data.properties.title;
      this.saveSettings();

      return { success: true, name: data.properties.title };
    } catch (error) {
      console.error('Error linking spreadsheet:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  private async initializeHeaders(): Promise<void> {
    const headers = [
      ['ID', 'Item ID', 'Name', 'Part Number', 'Category', 'Brand', 'Quantity', 
       'Low Stock Threshold', 'Location', 'Sub-Location', 'Description', 
       'Stock Alert Enabled', 'Price (RM)', 'Price (USD)']
    ];

    await this.updateRange('Inventory!A1:N1', headers);
    
    // Format headers (bold)
    await this.formatHeaders();
  }

  private async formatHeaders(): Promise<void> {
    if (!this.settings.accessToken || !this.settings.spreadsheetId) return;

    try {
      await fetch(`${SHEETS_API_BASE}/${this.settings.spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.settings.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              repeatCell: {
                range: {
                  sheetId: 0,
                  startRowIndex: 0,
                  endRowIndex: 1,
                },
                cell: {
                  userEnteredFormat: {
                    backgroundColor: { red: 0.2, green: 0.4, blue: 0.6 },
                    textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                  },
                },
                fields: 'userEnteredFormat(backgroundColor,textFormat)',
              },
            },
            {
              autoResizeDimensions: {
                dimensions: {
                  sheetId: 0,
                  dimension: 'COLUMNS',
                  startIndex: 0,
                  endIndex: 14,
                },
              },
            },
          ],
        }),
      });
    } catch (error) {
      console.error('Error formatting headers:', error);
    }
  }

  private async updateRange(range: string, values: any[][]): Promise<boolean> {
    if (!this.settings.accessToken || !this.settings.spreadsheetId) return false;

    try {
      const response = await fetch(
        `${SHEETS_API_BASE}/${this.settings.spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ values }),
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Error updating range:', error);
      return false;
    }
  }

  async syncToSheet(): Promise<{ success: boolean; error?: string; itemCount?: number }> {
    if (!this.settings.accessToken || !this.settings.spreadsheetId) {
      return { success: false, error: 'Not connected to Google Sheets' };
    }

    if (this.syncInProgress) {
      return { success: false, error: 'Sync already in progress' };
    }

    this.syncInProgress = true;

    try {
      // Get current inventory data
      const items = inventoryDataService.getAllItems();
      
      // Clear existing data (except headers)
      await this.clearDataRows();

      // Convert items to rows
      const rows = items.map(item => [
        item.id,
        item.itemId,
        item.name,
        item.partNumber || '',
        item.category,
        item.brand || '',
        item.quantity,
        item.lowStockThreshold || 5,
        item.location,
        item.subLocation || '',
        item.description || '',
        item.stockAlertEnabled !== false ? 'Yes' : 'No',
        item.priceRM || '',
        item.priceUSD || '',
      ]);

      if (rows.length > 0) {
        const success = await this.updateRange(`Inventory!A2:N${rows.length + 1}`, rows);
        if (!success) {
          throw new Error('Failed to update data');
        }
      }

      this.settings.lastSyncTime = new Date().toISOString();
      this.saveSettings();

      return { success: true, itemCount: items.length };
    } catch (error) {
      console.error('Error syncing to sheet:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    } finally {
      this.syncInProgress = false;
    }
  }

  private async clearDataRows(): Promise<void> {
    if (!this.settings.accessToken || !this.settings.spreadsheetId) return;

    try {
      // Get current sheet dimensions
      const response = await fetch(
        `${SHEETS_API_BASE}/${this.settings.spreadsheetId}/values/Inventory!A:A`,
        {
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const rowCount = data.values?.length || 1;

        if (rowCount > 1) {
          // Clear from row 2 onwards
          await fetch(
            `${SHEETS_API_BASE}/${this.settings.spreadsheetId}/values/Inventory!A2:N${rowCount}:clear`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${this.settings.accessToken}`,
              },
            }
          );
        }
      }
    } catch (error) {
      console.error('Error clearing data rows:', error);
    }
  }

  async syncFromSheet(): Promise<{ success: boolean; error?: string; itemCount?: number }> {
    if (!this.settings.accessToken || !this.settings.spreadsheetId) {
      return { success: false, error: 'Not connected to Google Sheets' };
    }

    try {
      const response = await fetch(
        `${SHEETS_API_BASE}/${this.settings.spreadsheetId}/values/Inventory!A2:N`,
        {
          headers: {
            'Authorization': `Bearer ${this.settings.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to read spreadsheet');
      }

      const data = await response.json();
      const rows = data.values || [];

      // Convert rows back to inventory items and update
      let updatedCount = 0;
      for (const row of rows) {
        if (row.length < 3) continue; // Skip incomplete rows

        const itemData: Partial<InventoryItem> = {
          id: parseInt(row[0]) || 0,
          itemId: row[1] || '',
          name: row[2] || '',
          partNumber: row[3] || '',
          category: row[4] || '',
          brand: row[5] || '',
          quantity: parseInt(row[6]) || 0,
          lowStockThreshold: parseInt(row[7]) || 5,
          location: row[8] || '',
          subLocation: row[9] || '',
          description: row[10] || '',
          stockAlertEnabled: row[11]?.toLowerCase() !== 'no',
          priceRM: row[12] ? parseFloat(row[12]) : undefined,
          priceUSD: row[13] ? parseFloat(row[13]) : undefined,
        };

        // Try to update existing item or create new one
        const existingItem = inventoryDataService.getItemByItemId(itemData.itemId || '');
        if (existingItem) {
          await inventoryDataService.updateItem({ ...existingItem, ...itemData } as InventoryItem);
          updatedCount++;
        }
      }

      this.settings.lastSyncTime = new Date().toISOString();
      this.saveSettings();

      return { success: true, itemCount: updatedCount };
    } catch (error) {
      console.error('Error syncing from sheet:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  getSpreadsheetUrl(): string | null {
    if (!this.settings.spreadsheetId) return null;
    return `https://docs.google.com/spreadsheets/d/${this.settings.spreadsheetId}`;
  }
}

export const googleSheetsService = new GoogleSheetsService();
