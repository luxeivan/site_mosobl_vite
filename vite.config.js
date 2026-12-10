import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
  },
  resolve: {
    // ol — один экземпляр модулей, иначе ломается instanceof внутри Map/View
    dedupe: ["ol"],
  },
  optimizeDeps: {
    // OpenLayers не предсобираем: иначе Vite создаёт копии модулей и ol ломается
    exclude: ["ol"],
  },
})
