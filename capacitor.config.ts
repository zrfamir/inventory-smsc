import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.inventorysmsc.app',
  appName: 'Inventory SMSC',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#020817',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: true,
      splashImmersive: true
    },
    App: {
      url: 'com.inventorysmsc.app',
      androidScheme: 'com.inventorysmsc.app'
    }
  }
};

export default config;
