
export interface ExcelRowData {
  itemId?: string;
  itemName: string;
  category: string;
  quantity: number;
  location: string;
  subLocation?: string;
  partNumber?: string;
  description?: string;
  lowStockThreshold?: number;
  brand?: string;
  priceRM?: number;
  priceUSD?: number;
}
