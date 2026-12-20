import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The admin calls the API on its own origin: the dev server proxies the API's routes to it, keeping the host
// (changeOrigin false) so the __Host- session cookie is set for localhost and sign-in redirects come back here.
// X-Forwarded-Proto says https: browsers treat http://localhost as secure, and the API needs it for antiforgery.
const api = { target: 'http://localhost:5080', changeOrigin: false, headers: { 'X-Forwarded-Proto': 'https' } };

// Prefixes end in a slash: /staff is also the admin's own Staff page, and a reload of it must reach the app.
const proxy = { '/admin/': api, '/auth/': api, '/staff/': api };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy },
  preview: { port: 5173, strictPort: true, proxy },
});
