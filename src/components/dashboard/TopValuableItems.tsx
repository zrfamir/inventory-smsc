import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { currencyService, type Currency } from "@/services/currencyService";
import { type InventoryItem } from "@/types/inventory";
import { PriceBadge } from "@/components/ui/price-badge";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TopValuableItemsProps {
  items: InventoryItem[];
  limit?: number;
}

export const TopValuableItems = ({ items, limit = 10 }: TopValuableItemsProps) => {
  const [currency, setCurrency] = useState<Currency>(currencyService.getDefaultCurrency());

  const topItems = items
    .map(item => ({
      ...item,
      totalValue: currencyService.calculateValue(
        item.quantity,
        item.priceRM || 0,
        item.priceUSD || 0,
        currency
      )
    }))
    .filter(item => item.totalValue > 0)
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, limit);

  const toggleCurrency = () => {
    setCurrency(prev => prev === 'RM' ? 'USD' : 'RM');
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Top {limit} Most Valuable Items
          </CardTitle>
          <CardDescription className="text-xs">Items with highest total value</CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleCurrency}
          className="text-xs"
        >
          {currency}
        </Button>
      </CardHeader>
      <CardContent>
        {topItems.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No items with pricing data available
          </p>
        ) : (
          <div className="space-y-3">
            {topItems.map((item, index) => (
              <div 
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.itemId} • Qty: {item.quantity}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <PriceBadge
                    priceRM={item.priceRM}
                    priceUSD={item.priceUSD}
                    quantity={item.quantity}
                    currency={currency}
                  />
                  <p className="text-xs text-muted-foreground">
                    {currencyService.formatPrice(
                      currencyService.getPriceInCurrency(item.priceRM || 0, item.priceUSD || 0, currency),
                      currency
                    )} each
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
