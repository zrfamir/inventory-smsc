import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign } from "lucide-react";
import { currencyService, type Currency } from "@/services/currencyService";
import { type InventoryItem } from "@/types/inventory";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TotalValueCardProps {
  items: InventoryItem[];
}

export const TotalValueCard = ({ items }: TotalValueCardProps) => {
  const [currency, setCurrency] = useState<Currency>(currencyService.getDefaultCurrency());

  const calculateTotalValue = (curr: Currency) => {
    return items.reduce((total, item) => {
      const itemValue = currencyService.calculateValue(
        item.quantity,
        item.priceRM || 0,
        item.priceUSD || 0,
        curr
      );
      return total + itemValue;
    }, 0);
  };

  const totalValue = calculateTotalValue(currency);
  const valueCategory = currencyService.getValueCategory(totalValue);

  const toggleCurrency = () => {
    setCurrency(prev => prev === 'RM' ? 'USD' : 'RM');
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-medium text-foreground">Total Inventory Value</CardTitle>
          <CardDescription className="text-xs">Combined value of all items</CardDescription>
        </div>
        <DollarSign className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl font-bold text-foreground">
              {currencyService.formatPrice(totalValue, currency)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {items.length} items tracked
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleCurrency}
            className="text-xs"
          >
            {currency === 'RM' ? 'Show USD' : 'Show RM'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
