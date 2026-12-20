import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The admin calls the API on its own origin: the dev server proxies the API's routes to it, keeping the host
// (changeOrigin false) so the __Host- session cookie is set for localhost and sign-in redirects come back here.
// X-Forwarded-Proto says https: browsers treat http://localhost as secure, and the API needs it for antiforgery.
const api = { target: 'http://localhost:5080', changeOrigin: false, headers: { 'X-Forwarded-Proto': 'https' } };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { '/admin': api, '/auth': api, '/staff': api } },
  preview: { port: 5173, strictPort: true, proxy: { '/admin': api, '/auth': api, '/staff': api } },
});
