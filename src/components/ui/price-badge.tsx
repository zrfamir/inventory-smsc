import { currencyService, type Currency } from "@/services/currencyService";
import { Badge } from "@/components/ui/badge";

interface PriceBadgeProps {
  priceRM?: number;
  priceUSD?: number;
  quantity?: number;
  currency?: Currency;
  showBoth?: boolean;
  className?: string;
}

export const PriceBadge = ({ 
  priceRM = 0, 
  priceUSD = 0, 
  quantity = 1,
  currency,
  showBoth = false,
  className 
}: PriceBadgeProps) => {
  const curr = currency || currencyService.getDefaultCurrency();
  const totalValue = currencyService.calculateValue(quantity, priceRM, priceUSD, curr);
  const valueCategory = currencyService.getValueCategory(totalValue);

  const variant = valueCategory === 'high' ? 'destructive' : 
                  valueCategory === 'medium' ? 'default' : 
                  'secondary';

  if (showBoth) {
    return (
      <Badge variant={variant} className={className}>
        {currencyService.formatPriceBoth(priceRM * quantity, priceUSD * quantity)}
      </Badge>
    );
  }

  return (
    <Badge variant={variant} className={className}>
      {currencyService.formatPrice(totalValue, curr)}
    </Badge>
  );
};
