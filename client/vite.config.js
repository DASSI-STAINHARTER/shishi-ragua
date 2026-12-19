import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // בפיתוח מקומי בלבד. בענן nginx עושה את אותו ניתוב
  server: { proxy: { '/api': 'http://127.0.0.1:4000' } }
});
