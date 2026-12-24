import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, requests to /api are sent to the backend on port 5000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5050",
    },
  },
});
