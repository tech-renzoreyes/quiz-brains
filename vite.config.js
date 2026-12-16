import path from 'path';
import { fileURLToPath } from 'url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendPort = process.env.BACKEND_PORT || 3001;

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    allowedHosts: true,
    proxy: {
      '/socket.io': {
        target: `http://127.0.0.1:${backendPort}`,
        ws: true
      },
      '/api': {
        target: `http://127.0.0.1:${backendPort}`
      }
    }
  },
  plugins: [
    react()
  ]
});
