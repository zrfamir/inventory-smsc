
export interface StockLocation {
  locationId: string;
  locationName: string;
  quantity: number;
  lowStockThreshold: number;
  lastChecked?: string;
  physicalCount?: number;
  isVerified: boolean;
  confirmationNotes?: string;
  confirmedBy?: string;
}

export interface InventoryItem {
  id: number;
  name: string;
  partNumber: string;
  category: string;
  description: string;
  stockLocations: StockLocation[];
}
