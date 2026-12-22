import path from "path"
import tailwindcss from "@tailwindcss/vite"

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import seo from './seo.plugin.ts'

// https://vite.dev/config/
export default defineConfig({
   plugins: [react(), tailwindcss(), seo()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
