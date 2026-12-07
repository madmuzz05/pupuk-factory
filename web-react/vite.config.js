import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Port 3000 dikunci di package.json (--strictPort): bila terpakai, Vite berhenti (tidak pindah port diam-diam).
export default defineConfig({
  plugins: [react()],
});
