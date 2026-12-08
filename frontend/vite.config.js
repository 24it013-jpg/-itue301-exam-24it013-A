import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Basic Vite setup for a React app.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Listen on all interfaces and allow the editor's preview host,
    // otherwise Vite returns 403 "Blocked request" and the preview stays blank.
    host: true,
    allowedHosts: true
  }
});
