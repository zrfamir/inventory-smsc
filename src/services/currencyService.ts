// Currency conversion and formatting service

export type Currency = 'RM' | 'USD';

export interface PriceData {
  priceRM: number;
  priceUSD: number;
}

class CurrencyService {
  // Default exchange rate: 1 USD = 4.50 RM (can be updated via settings)
  private exchangeRate: number = 4.50;
  private defaultCurrency: Currency = 'RM'; // App standardized to RM

  setExchangeRate(rate: number): void {
    if (rate > 0) {
      this.exchangeRate = rate;
      localStorage.setItem('currency_exchange_rate', rate.toString());
    }
  }

  getExchangeRate(): number {
    const stored = localStorage.getItem('currency_exchange_rate');
    if (stored) {
      this.exchangeRate = parseFloat(stored);
    }
    return this.exchangeRate;
  }

  setDefaultCurrency(currency: Currency): void {
    this.defaultCurrency = currency;
    localStorage.setItem('default_currency', currency);
  }

  getDefaultCurrency(): Currency {
    const stored = localStorage.getItem('default_currency') as Currency;
    if (stored === 'RM' || stored === 'USD') {
      this.defaultCurrency = stored;
    }
    return this.defaultCurrency;
  }

  convertUSDtoRM(usd: number): number {
    return usd * this.getExchangeRate();
  }

  convertRMtoUSD(rm: number): number {
    return rm / this.getExchangeRate();
  }

  formatPrice(amount: number, currency: Currency): string {
    const formatted = amount.toFixed(2);
    return currency === 'RM' ? `RM ${formatted}` : `$${formatted}`;
  }

  formatPriceBoth(priceRM: number, priceUSD: number): string {
    return `RM ${priceRM.toFixed(2)} / $${priceUSD.toFixed(2)}`;
  }

  calculateValue(quantity: number, priceRM: number, priceUSD: number, currency?: Currency): number {
    const curr = currency || this.getDefaultCurrency();
    return curr === 'RM' ? quantity * priceRM : quantity * priceUSD;
  }

  getPriceInCurrency(priceRM: number, priceUSD: number, currency: Currency): number {
    return currency === 'RM' ? priceRM : priceUSD;
  }

  getValueCategory(totalValue: number): 'high' | 'medium' | 'low' {
    if (totalValue >= 1000) return 'high';
    if (totalValue >= 100) return 'medium';
    return 'low';
  }

  getValueColor(category: 'high' | 'medium' | 'low'): string {
    switch (category) {
      case 'high': return 'hsl(var(--destructive))';
      case 'medium': return 'hsl(var(--warning))';
      case 'low': return 'hsl(var(--success))';
    }
  }
}

export const currencyService = new CurrencyService();
