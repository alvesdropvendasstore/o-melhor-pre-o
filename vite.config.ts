import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Keep Vite reachable from Lovable's embedded preview environment.
// The preview runs behind a hosted proxy, so accept its forwarded host.
export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: false,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
    strictPort: false,
    allowedHosts: true,
  },
});
