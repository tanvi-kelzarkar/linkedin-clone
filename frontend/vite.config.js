// frontend/vite.config.js (UPDATED FOR HOOK ERROR FIX)

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path'; // We need to import 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // ----------------------------------------------------------------
  // CRITICAL FIX: Explicitly map React dependencies to prevent hooks error
  resolve: {
    alias: {
      // Map react and react-dom to the local node_modules path
      'react': path.resolve('./node_modules/react'),
      'react-dom': path.resolve('./node_modules/react-dom')
    },
  },
  // ----------------------------------------------------------------
});