import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En développement : `npm run dev` (port 5173) avec le backend sur 8085.
// En production : le build est copié dans le backend Spring Boot qui sert l'interface.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:8085' },
  },
  build: {
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2500,
  },
});
