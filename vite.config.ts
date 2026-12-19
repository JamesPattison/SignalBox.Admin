import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The API allows the admin origin http://localhost:5173 (Cors:AdminOrigins), so the port is fixed.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
