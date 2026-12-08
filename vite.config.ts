import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built files load from file:// inside the Capacitor WebView.
export default defineConfig({ plugins: [react()], base: './' });
