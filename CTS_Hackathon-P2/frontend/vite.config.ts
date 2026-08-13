import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for P2 — Integrated S&OP (Port 3000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
});
