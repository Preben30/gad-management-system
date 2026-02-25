import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { VitePWA, VitePWAOptions } from "vite-plugin-pwa";

const manifestForPlugin: Partial<VitePWAOptions> = {
  registerType: "prompt",
  manifest: {
    name: "Juancafe Inventory and Ordering Management System",
    short_name: "Juancafe Inventory",
    start_url: ".",
    display: "standalone",
    background_color: "#fff",
    description: "Juancafe Inventory and Ordering Management System.",
    icons: [
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/juancafe.ico",
        sizes: "64x64 48x48 32x32 24x24 16x16",
        type: "image/x-icon",
      },
    ],
  },
   workbox: {
    // Increase max cache size to 5MB
    maximumFileSizeToCacheInBytes: 5 * 1024 * 1024
  }
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),VitePWA(manifestForPlugin)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  preview: {
    port: Number(process.env.PORT) || 3000,
    host: true,
    allowedHosts: [
      "juancafe.onejaf.com",
      "inventory.juancafe.net",
      "staging.inventory.juancafe.net",
    ],
  },
});
