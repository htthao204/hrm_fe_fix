import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import environment from "vite-plugin-environment";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    environment(["REACT_APP_API_URL"]), // THÊM DÒNG NÀY
  ],
});
