import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // three.js est isolé dans le chunk LaptopScene, chargé à la demande
  build: { chunkSizeWarningLimit: 1200 },
})
