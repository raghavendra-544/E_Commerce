import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import process from 'node:process';  // ✅ Explicitly import process

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_PORT) || 5173, // Ensure port is a number
      strictPort: true,
      host: true,
    },
    build: {
      outDir: "dist",
    }
  };
});
