import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { currencyService } from "@/services/currencyService";

interface PriceInputProps {
  priceRM: number;
  priceUSD: number;
  onPriceChange: (priceRM: number, priceUSD: number) => void;
  label?: string;
  required?: boolean;
}

export const PriceInput = ({ 
  priceRM, 
  priceUSD, 
  onPriceChange,
  label = "Price",
  required = false
}: PriceInputProps) => {
  const handleRMChange = (value: string) => {
    const rm = parseFloat(value) || 0;
    const usd = currencyService.convertRMtoUSD(rm);
    onPriceChange(rm, usd);
  };

  const handleUSDChange = (value: string) => {
    const usd = parseFloat(value) || 0;
    const rm = currencyService.convertUSDtoRM(usd);
    onPriceChange(rm, usd);
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="price-rm" className="text-foreground">
          {label} (RM) {required && '*'}
        </Label>
        <Input
          id="price-rm"
          type="number"
          step="0.01"
          min="0"
          value={priceRM || ''}
          onChange={(e) => handleRMChange(e.target.value)}
          placeholder="0.00"
          className="bg-background border-border"
          required={required}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price-usd" className="text-foreground">
          {label} (USD) {required && '*'}
        </Label>
        <Input
          id="price-usd"
          type="number"
          step="0.01"
          min="0"
          value={priceUSD || ''}
          onChange={(e) => handleUSDChange(e.target.value)}
          placeholder="0.00"
          className="bg-background border-border"
          required={required}
        />
      </div>
    </div>
  );
};
