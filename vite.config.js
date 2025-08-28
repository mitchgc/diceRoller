import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5000
  },
  build: {
    outDir: '../dist'
  },
  root: './src',
  publicDir: '../public'
});