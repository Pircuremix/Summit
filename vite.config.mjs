import { defineConfig } from 'vite';
export default defineConfig({
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    lib: { entry: 'packages/ui/platform.tsx', formats: ['es'], fileName: () => 'platform.js' },
    target: 'es2022',
  },
});
