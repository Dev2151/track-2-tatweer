import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The front end is its own project. It calls the API at /api, and in
// development Vite sends that path to the server on port 8787.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 3001,
    proxy: {
      "/api": {
        target: process.env.API_TARGET ?? "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
});
