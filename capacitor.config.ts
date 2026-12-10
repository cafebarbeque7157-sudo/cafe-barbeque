import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.cafebarbeque.admin",
  appName: "CAFE BARBEQUE ADMIN",
  webDir: "www",
  server: {
    url: "https://cafe-barbeque-cafebarbeque.vercel.app/admin",
    cleartext: false,
    allowNavigation: ["cafe-barbeque-cafebarbeque.vercel.app"]
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
