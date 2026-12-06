import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('lucide-react') || id.includes('canvas-confetti')) return 'vendor-ui';
            if (id.includes('react')) return 'vendor-react';
          }
          if (/[\\/]src[\\/]data[\\/]missions/.test(id)) {
            return 'game-missions';
          }
        },
      },
    },
  },
});
