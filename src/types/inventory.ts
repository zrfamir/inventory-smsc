
export interface InventoryItem {
  id: number;
  itemId: string;
  name: string;
  partNumber: string;
  category: string;
  quantity: number;
  lowStockThreshold: number;
  location: string;
  subLocation?: string;
  description: string;
  brand?: string;
  stockAlertEnabled?: boolean; // Controls whether this item triggers stock alerts
  images?: string[]; // Base64 encoded images
  priceRM?: number; // Price in Malaysian Ringgit
  priceUSD?: number; // Price in US Dollars
}

export interface Location {
  id: string;
  name: string;
  subLocations: string[];
  photo?: string;
  subLocationPhotos?: Record<string, string>;
}
