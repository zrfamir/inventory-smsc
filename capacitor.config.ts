import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.inventorysmsc.app',
  appName: 'Inventory SMSC',
  webDir: 'dist',
  server: {
    url: 'https://50d3402b-4760-4631-a827-c30e5436ca45.lovableproject.com?forceHideBadge=true',
    cleartext: true
  }
};

export default config;
