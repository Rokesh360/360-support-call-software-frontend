import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      port: 3000,
      // In development, /api/* is forwarded to the Laravel backend so the
      // browser stays same-origin and no CORS setup is needed.
      proxy: {
        "/api": {
          target: env.API_URL || "http://127.0.0.1:8000",
          changeOrigin: true,
        },
      },
    },
  };
});
