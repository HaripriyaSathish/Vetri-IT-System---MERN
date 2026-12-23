import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// "npm run build" makes two builds: the browser app (dist) and the server renderer (dist-ssr)
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild
    // one file: split chunks would import the entry again and load a second copy of React
    ? { copyPublicDir: false, rollupOptions: { output: { inlineDynamicImports: true } } }
    : { manifest: true }, // lets the server link each page's own CSS (server/src/middleware/ssr.js)
  // everything is bundled into dist-ssr, so the server needs no React packages of its own
  ...(isSsrBuild && { ssr: { noExternal: true }, define: { 'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production') } }),
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:5000', '/media': 'http://localhost:5000' },
  },
}));
