import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.50d3402b47604631a827c30e5436ca45',
  appName: 'inventory-smsc',
  webDir: 'dist',
  server: {
    url: 'https://50d3402b-4760-4631-a827-c30e5436ca45.lovableproject.com?forceHideBadge=true',
    cleartext: true
  }
};

export default config;
