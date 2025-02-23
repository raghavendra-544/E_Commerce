import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: import.meta.env.PORT || 5173, // Use Render's provided PORT
    strictPort: true, 
    host: true, // Allows external access
  },
  build: {
    outDir: "dist", // Ensure correct output folder
  }
})
