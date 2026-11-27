import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` outputs ONE self-contained file: dist/index.html.
// Open it straight from your computer (file://) and bookmark it — no dev server needed.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    chunkSizeWarningLimit: 3000,
  },
});