import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { currencyService } from "@/services/currencyService";
import { useToast } from "@/hooks/use-toast";
import { DollarSign, TrendingUp } from "lucide-react";

export const CurrencySettings = () => {
  const { toast } = useToast();
  const [exchangeRate, setExchangeRate] = useState(currencyService.getExchangeRate());

  useEffect(() => {
    setExchangeRate(currencyService.getExchangeRate());
  }, []);

  const handleSaveExchangeRate = () => {
    if (exchangeRate <= 0) {
      toast({
        title: "Invalid Exchange Rate",
        description: "Exchange rate must be greater than 0.",
        variant: "destructive",
      });
      return;
    }
    
    currencyService.setExchangeRate(exchangeRate);
    toast({
      title: "Exchange Rate Updated",
      description: `Exchange rate set to 1 USD = ${exchangeRate.toFixed(2)} RM`,
    });
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <DollarSign className="h-5 w-5 text-primary" />
          Currency Settings
        </CardTitle>
        <CardDescription>Configure currency preferences and exchange rates</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="exchange-rate" className="text-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Exchange Rate (1 USD = ? RM)
          </Label>
          <div className="flex gap-2">
            <Input
              id="exchange-rate"
              type="number"
              step="0.01"
              min="0.01"
              value={exchangeRate}
              onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
              placeholder="4.50"
              className="bg-background border-border"
            />
            <Button onClick={handleSaveExchangeRate} className="shrink-0">
              Update
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Current: 1 USD = {exchangeRate.toFixed(2)} RM. This rate is used to convert USD to RM when entering prices.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
