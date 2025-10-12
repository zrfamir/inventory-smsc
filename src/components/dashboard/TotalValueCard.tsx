import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign } from "lucide-react";
import { currencyService } from "@/services/currencyService";
import { type InventoryItem } from "@/types/inventory";

interface TotalValueCardProps {
  items: InventoryItem[];
}

export const TotalValueCard = ({ items }: TotalValueCardProps) => {
  const totalValue = items.reduce((total, item) => {
    const itemValue = (item.quantity || 0) * (item.priceRM || 0);
    return total + itemValue;
  }, 0);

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
        <div className="text-2xl font-bold text-foreground">
          {currencyService.formatPrice(totalValue, 'RM')}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {items.length} items tracked
        </p>
      </CardContent>
    </Card>
  );
};
