import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.miloandfriends.game',
  appName: 'Milo and Friends',
  webDir: 'dist',
  backgroundColor: '#dff4ff',
  android: {
    allowMixedContent: false,
    backgroundColor: '#dff4ff',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
