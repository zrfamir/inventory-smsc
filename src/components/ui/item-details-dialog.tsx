import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ImageGallery } from '@/components/ui/image-gallery';
import { type InventoryItem } from '@/services/inventoryDataService';
import { PriceBadge } from '@/components/ui/price-badge';
import { currencyService } from '@/services/currencyService';

interface ItemDetailsDialogProps {
  item: InventoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  getLocationDisplayName: (locationId: string) => string;
  getCategoryColor: (category: string) => string;
}

export const ItemDetailsDialog: React.FC<ItemDetailsDialogProps> = ({
  item,
  open,
  onOpenChange,
  getLocationDisplayName,
  getCategoryColor
}) => {
  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto" aria-describedby="item-details-description">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">
            {item.name}
          </DialogTitle>
          <DialogDescription className="sr-only">Item details for {item.name}</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Basic Information */}
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-3 text-foreground">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Item ID</p>
                <p className="font-mono font-medium text-foreground">{item.itemId}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Part Number</p>
                <p className="font-mono text-foreground">{item.partNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Brand</p>
                <p className="text-foreground">{item.brand || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <Badge className={getCategoryColor(item.category || 'Unknown')}>
                  {item.category || 'Unknown'}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Stock Information */}
          <Card className="p-4">
            <h3 className="text-lg font-semibold mb-3 text-foreground">Stock Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Current Quantity</p>
                <p className="text-2xl font-bold text-foreground">{item.quantity || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Low Stock Threshold</p>
                <p className="text-lg font-semibold text-foreground">{item.lowStockThreshold || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium text-foreground">{getLocationDisplayName(item.location || '')}</p>
              </div>
              {item.subLocation && (
                <div>
                  <p className="text-sm text-muted-foreground">Sub-Location</p>
                  <p className="text-foreground">{item.subLocation}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Pricing Information */}
          {(item.priceRM || item.priceUSD) && (
            <Card className="p-4">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Pricing Information</h3>
              <div className="space-y-4">
                <div className="text-xs text-muted-foreground">
                  Exchange Rate: 1 USD = {currencyService.getExchangeRate().toFixed(2)} RM
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Unit Price (RM)</p>
                    <p className="text-lg font-semibold text-foreground">
                      {currencyService.formatPrice(item.priceRM || 0, 'RM')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unit Price (USD)</p>
                    <p className="text-lg font-semibold text-foreground">
                      {currencyService.formatPrice(item.priceUSD || 0, 'USD')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Value (RM)</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-foreground">
                        {currencyService.formatPrice((item.priceRM || 0) * (item.quantity || 0), 'RM')}
                      </p>
                      <PriceBadge 
                        priceRM={item.priceRM || 0}
                        priceUSD={item.priceUSD || 0}
                        quantity={item.quantity || 0}
                        currency="RM"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Value (USD)</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-foreground">
                        {currencyService.formatPrice((item.priceUSD || 0) * (item.quantity || 0), 'USD')}
                      </p>
                      <PriceBadge 
                        priceRM={item.priceRM || 0}
                        priceUSD={item.priceUSD || 0}
                        quantity={item.quantity || 0}
                        currency="USD"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Description */}
          {item.description && (
            <Card className="p-4">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Description</h3>
              <p className="text-foreground whitespace-pre-wrap">{item.description}</p>
            </Card>
          )}

          {/* Images */}
          {item.images && item.images.length > 0 && (
            <Card className="p-4">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Images</h3>
              <ImageGallery images={item.images} />
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};