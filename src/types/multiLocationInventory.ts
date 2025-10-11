export interface ItemTemplate {
  id: string;
  itemId: string;
  name: string;
  partNumber?: string;
  category: string;
  brand?: string;
  description?: string;
  stockAlertEnabled: boolean;
  images?: string[]; // Base64 encoded images
  priceRM?: number; // Price in Malaysian Ringgit
  priceUSD?: number; // Price in US Dollars
  createdAt: string;
  updatedAt: string;
}

export interface ItemLocation {
  id: string;
  itemTemplateId: string;
  location: string;
  subLocation?: string;
  quantity: number;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface MultiLocationItem {
  template: ItemTemplate;
  locations: ItemLocation[];
  totalQuantity: number;
}

export interface CreateItemLocationData {
  itemTemplateId: string;
  location: string;
  subLocation?: string;
  quantity: number;
  lowStockThreshold?: number;
}

export interface CreateItemTemplateData {
  itemId: string;
  name: string;
  partNumber?: string;
  category: string;
  brand?: string;
  description?: string;
  stockAlertEnabled?: boolean;
  images?: string[]; // Base64 encoded images
}