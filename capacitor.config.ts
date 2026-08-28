import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.aurum.iq",
  appName: "AURUM IQ",
  webDir: "dist",
  backgroundColor: "#0b0e13",
  server: {
    androidScheme: "https",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0b0e13",
    },
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: "#0b0e13",
      spinnerColor: "#e6b450",
    },
  },
};

export default config;
